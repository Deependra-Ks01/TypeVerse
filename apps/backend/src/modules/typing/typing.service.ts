import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SubmitTypingDto } from './dto/submit-typing.dto';
import {
  analyzeTypingSession,
  buildReplayFrames,
  calculateXpEarned,
} from '../../common/utils/typing-analysis.util';
import {
  LEVEL_FROM_XP,
  XP_FOR_LEVEL,
} from '@typeverse/shared';
import { AchievementsService } from '../achievements/achievements.service';
import { NotificationsService } from '../notifications/notifications.service';
import { ChallengesService } from '../challenges/challenges.service';

@Injectable()
export class TypingService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly achievementsService: AchievementsService,
    private readonly notificationsService: NotificationsService,
    private readonly challengesService: ChallengesService,
  ) {}

  async submitSession(userId: string, dto: SubmitTypingDto) {
    const analysis = analyzeTypingSession({
      text: dto.text,
      typedText: dto.typedText,
      keyEvents: dto.keyEvents,
      startedAt: dto.startedAt,
      completedAt: dto.completedAt,
    });

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const existingStreak = await this.prisma.dailyStreak.findUnique({
      where: { userId_date: { userId, date: today } },
    });

    const isStreakDay = !!existingStreak;
    const { xp, coins } = calculateXpEarned(analysis.wpm, analysis.accuracy, isStreakDay);

    const session = await this.prisma.$transaction(
      async (tx) => {
        const created = await tx.typingSession.create({
          data: {
            userId,
            mode: dto.mode,
            duration: dto.duration,
            wordCount: dto.wordCount,
            programmingLanguage: dto.programmingLanguage,
            text: dto.text,
            typedText: dto.typedText,
            wpm: analysis.wpm,
            rawWpm: analysis.rawWpm,
            accuracy: analysis.accuracy,
            cpm: analysis.cpm,
            errorRate: analysis.errorRate,
            consistencyScore: analysis.consistencyScore,
            reactionTime: analysis.reactionTime,
            backspaceCount: analysis.backspaceCount,
            idleTimeMs: analysis.idleTimeMs,
            averageKeyInterval: analysis.averageKeyInterval,
            wordCompletionSpeed: analysis.wordCompletionSpeed,
            keyAnalytics: analysis.keyAnalytics as object,
            insights: analysis.insights as object,
            xpEarned: xp,
            coinsEarned: coins,
            startedAt: new Date(dto.startedAt),
            completedAt: new Date(dto.completedAt),
          },
        });

        const frames = buildReplayFrames(
          dto.keyEvents,
          dto.text,
          dto.startedAt,
          dto.completedAt,
        );

        await tx.replayData.create({
          data: {
            sessionId: created.id,
            frames: frames as object,
            keyEvents: dto.keyEvents as object,
          },
        });

        const profile = await tx.profile.findUnique({ where: { userId } });
        if (!profile) throw new NotFoundException('Profile not found');

        const newTotalTests = profile.totalTests + 1;
        const newAverageWpm =
          (profile.averageWpm * profile.totalTests + analysis.wpm) / newTotalTests;
        const newAverageAccuracy =
          (profile.averageAccuracy * profile.totalTests + analysis.accuracy) / newTotalTests;
        const newXp = profile.xp + xp;
        const newLevel = LEVEL_FROM_XP(newXp);
        const oldLevel = profile.level;

        await tx.profile.update({
          where: { userId },
          data: {
            totalTests: newTotalTests,
            bestWpm: Math.max(profile.bestWpm, analysis.wpm),
            averageWpm: newAverageWpm,
            averageAccuracy: newAverageAccuracy,
            xp: newXp,
            level: newLevel,
            coinBalance: profile.coinBalance + coins,
            lastActiveAt: new Date(),
          },
        });

        await tx.xpLog.create({
          data: { userId, amount: xp, reason: 'Typing test completed', source: 'typing' },
        });

        await tx.coinTransaction.create({
          data: { userId, amount: coins, reason: 'Typing test reward', type: 'earn' },
        });

        await this.updateStreak(tx, userId, today, existingStreak);
        await this.updateTypingStats(tx, userId, analysis);

        return { created, oldLevel, newLevel, xp, coins };
      },
      { maxWait: 10000, timeout: 20000 },
    );

    if (session.newLevel > session.oldLevel) {
      await this.notificationsService.create(userId, {
        type: 'level_up',
        title: 'Level Up!',
        message: `Congratulations! You reached level ${session.newLevel}.`,
        metadata: { level: session.newLevel },
      });
    }

    await this.achievementsService.checkAndAward(userId, {
      wpm: analysis.wpm,
      accuracy: analysis.accuracy,
      totalTests: (await this.prisma.profile.findUnique({ where: { userId } }))?.totalTests || 0,
    });

    await this.challengesService.updateProgress(userId, {
      wpm: analysis.wpm,
      accuracy: analysis.accuracy,
      wordsTyped: dto.typedText.split(/\s+/).filter(Boolean).length,
    });

    return {
      id: session.created.id,
      mode: session.created.mode,
      metrics: {
        wpm: analysis.wpm,
        rawWpm: analysis.rawWpm,
        accuracy: analysis.accuracy,
        cpm: analysis.cpm,
        errorRate: analysis.errorRate,
        consistencyScore: analysis.consistencyScore,
        reactionTime: analysis.reactionTime,
        backspaceCount: analysis.backspaceCount,
        idleTimeMs: analysis.idleTimeMs,
        averageKeyInterval: analysis.averageKeyInterval,
        wordCompletionSpeed: analysis.wordCompletionSpeed,
      },
      keyAnalytics: analysis.keyAnalytics,
      insights: analysis.insights,
      xpEarned: session.xp,
      coinsEarned: session.coins,
      level: session.newLevel,
      xpProgress: {
        current: session.newLevel,
        xp: (await this.prisma.profile.findUnique({ where: { userId } }))!.xp,
        xpForCurrentLevel: XP_FOR_LEVEL(session.newLevel),
        xpForNextLevel: XP_FOR_LEVEL(session.newLevel + 1),
      },
      completedAt: session.created.completedAt.toISOString(),
    };
  }

  private async updateStreak(
    tx: Parameters<Parameters<typeof this.prisma.$transaction>[0]>[0],
    userId: string,
    today: Date,
    existingStreak: { testsCompleted: number } | null,
  ) {
    if (existingStreak) {
      await tx.dailyStreak.update({
        where: { userId_date: { userId, date: today } },
        data: { testsCompleted: existingStreak.testsCompleted + 1 },
      });
    } else {
      await tx.dailyStreak.create({
        data: { userId, date: today, testsCompleted: 1 },
      });

      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayStreak = await tx.dailyStreak.findUnique({
        where: { userId_date: { userId, date: yesterday } },
      });

      const profile = await tx.profile.findUnique({ where: { userId } });
      if (!profile) return;

      const newStreak = yesterdayStreak ? profile.currentStreak + 1 : 1;
      await tx.profile.update({
        where: { userId },
        data: {
          currentStreak: newStreak,
          bestStreak: Math.max(profile.bestStreak, newStreak),
        },
      });
    }
  }

  private async updateTypingStats(
    tx: Parameters<Parameters<typeof this.prisma.$transaction>[0]>[0],
    userId: string,
    analysis: ReturnType<typeof analyzeTypingSession>,
  ) {
    const dateKey = new Date().toISOString().split('T')[0];
    const stats = await tx.typingStats.findUnique({ where: { userId } });

    const dailyStats = (stats?.dailyStats as { date: string; wpm: number; accuracy: number; count: number }[]) || [];
    const existingDay = dailyStats.find((d) => d.date === dateKey);
    if (existingDay) {
      existingDay.wpm = (existingDay.wpm * existingDay.count + analysis.wpm) / (existingDay.count + 1);
      existingDay.accuracy = (existingDay.accuracy * existingDay.count + analysis.accuracy) / (existingDay.count + 1);
      existingDay.count++;
    } else {
      dailyStats.push({ date: dateKey, wpm: analysis.wpm, accuracy: analysis.accuracy, count: 1 });
    }

    const keyHeatmap = (stats?.keyHeatmap as Record<string, { count: number; errors: number }>) || {};
    for (const ka of analysis.keyAnalytics) {
      const existing = keyHeatmap[ka.key] || { count: 0, errors: 0 };
      keyHeatmap[ka.key] = {
        count: existing.count + ka.count,
        errors: existing.errors + ka.errors,
      };
    }

    if (stats) {
      await tx.typingStats.update({
        where: { userId },
        data: { dailyStats: dailyStats.slice(-90) as object, keyHeatmap: keyHeatmap as object },
      });
    } else {
      await tx.typingStats.create({
        data: {
          userId,
          dailyStats: dailyStats as object,
          keyHeatmap: keyHeatmap as object,
        },
      });
    }
  }

  async getSessions(userId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [sessions, total] = await Promise.all([
      this.prisma.typingSession.findMany({
        where: { userId },
        orderBy: { completedAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          mode: true,
          duration: true,
          wordCount: true,
          wpm: true,
          accuracy: true,
          xpEarned: true,
          coinsEarned: true,
          completedAt: true,
        },
      }),
      this.prisma.typingSession.count({ where: { userId } }),
    ]);

    return {
      data: sessions,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSession(userId: string, sessionId: string) {
    const session = await this.prisma.typingSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!session) throw new NotFoundException('Session not found');
    return session;
  }
}
