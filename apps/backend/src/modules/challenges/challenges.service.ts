import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class ChallengesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getDailyChallenges(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let challenges = await this.prisma.challenge.findMany({
      where: { date: { gte: today, lt: tomorrow }, isActive: true },
    });

    if (challenges.length === 0) {
      challenges = await this.generateDailyChallenges(today);
    }

    const progress = await this.prisma.challengeProgress.findMany({
      where: { userId, challengeId: { in: challenges.map((c) => c.id) } },
    });

    const progressMap = new Map(progress.map((p) => [p.challengeId, p]));

    return challenges.map((c) => ({
      ...c,
      progress: progressMap.get(c.id)?.progress || 0,
      completed: progressMap.get(c.id)?.completed || false,
    }));
  }

  private async generateDailyChallenges(date: Date) {
    const templates = [
      { title: 'Test Runner', description: 'Complete 5 typing tests', type: 'tests' as const, target: 5, rewardXp: 50, rewardCoins: 25 },
      { title: 'Precision Pro', description: 'Maintain 98% accuracy in a test', type: 'accuracy' as const, target: 98, rewardXp: 75, rewardCoins: 30 },
      { title: 'Word Warrior', description: 'Type 1000 words total', type: 'words' as const, target: 1000, rewardXp: 100, rewardCoins: 50 },
      { title: 'Personal Best', description: 'Beat your best WPM score', type: 'score' as const, target: 1, rewardXp: 150, rewardCoins: 75 },
    ];

    return Promise.all(
      templates.map((t) =>
        this.prisma.challenge.create({
          data: { ...t, date, isActive: true },
        }),
      ),
    );
  }

  async updateProgress(
    userId: string,
    data: { wpm: number; accuracy: number; wordsTyped: number },
  ) {
    const challenges = await this.getDailyChallenges(userId);
    const profile = await this.prisma.profile.findUnique({ where: { userId } });

    for (const challenge of challenges) {
      if (challenge.completed) continue;

      let progress = 0;
      switch (challenge.type) {
        case 'tests':
          progress = (challenge.progress || 0) + 1;
          break;
        case 'accuracy':
          progress = data.accuracy >= challenge.target ? challenge.target : challenge.progress || 0;
          break;
        case 'words':
          progress = (challenge.progress || 0) + data.wordsTyped;
          break;
        case 'score':
          progress = data.wpm > (profile?.bestWpm || 0) ? 1 : challenge.progress || 0;
          break;
      }

      const completed = progress >= challenge.target;

      await this.prisma.challengeProgress.upsert({
        where: { userId_challengeId: { userId, challengeId: challenge.id } },
        create: { userId, challengeId: challenge.id, progress, completed, completedAt: completed ? new Date() : null },
        update: { progress, completed, completedAt: completed ? new Date() : undefined },
      });

      if (completed && !challenge.completed) {
        await this.prisma.profile.update({
          where: { userId },
          data: {
            xp: { increment: challenge.rewardXp },
            coinBalance: { increment: challenge.rewardCoins },
          },
        });

        await this.notificationsService.create(userId, {
          type: 'challenge_available',
          title: 'Challenge Complete!',
          message: `You completed "${challenge.title}" and earned ${challenge.rewardXp} XP!`,
          metadata: { challengeId: challenge.id },
        });
      }
    }
  }

  async completeChallenge(userId: string, challengeId: string) {
    const progress = await this.prisma.challengeProgress.findUnique({
      where: { userId_challengeId: { userId, challengeId } },
      include: { challenge: true },
    });

    if (!progress?.completed) {
      return { success: false, message: 'Challenge not yet completed' };
    }

    return { success: true, challenge: progress.challenge };
  }
}
