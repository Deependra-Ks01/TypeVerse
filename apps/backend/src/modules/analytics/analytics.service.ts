import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { XP_FOR_LEVEL } from '@typeverse/shared';

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboard(userId: string) {
    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    const stats = await this.prisma.typingStats.findUnique({ where: { userId } });
    const recentSession = await this.prisma.typingSession.findFirst({
      where: { userId },
      orderBy: { completedAt: 'desc' },
    });

    const dailyStats = (stats?.dailyStats as { date: string; wpm: number; accuracy: number; count: number }[]) || [];

    return {
      currentWpm: recentSession?.wpm || 0,
      bestWpm: profile?.bestWpm || 0,
      averageWpm: Math.round((profile?.averageWpm || 0) * 100) / 100,
      accuracy: Math.round((profile?.averageAccuracy || 0) * 100) / 100,
      totalTests: profile?.totalTests || 0,
      currentStreak: profile?.currentStreak || 0,
      xp: profile?.xp || 0,
      level: profile?.level || 1,
      coins: profile?.coinBalance || 0,
      xpProgress: {
        current: profile?.level || 1,
        xp: profile?.xp || 0,
        xpForCurrentLevel: XP_FOR_LEVEL(profile?.level || 1),
        xpForNextLevel: XP_FOR_LEVEL((profile?.level || 1) + 1),
      },
      wpmHistory: dailyStats.map((d) => ({ date: d.date, wpm: Math.round(d.wpm * 100) / 100 })),
      accuracyHistory: dailyStats.map((d) => ({ date: d.date, accuracy: Math.round(d.accuracy * 100) / 100 })),
      activityHeatmap: dailyStats.map((d) => ({ date: d.date, count: d.count })),
    };
  }

  async getInsights(userId: string) {
    const sessions = await this.prisma.typingSession.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 10,
      select: { insights: true },
    });

    const allInsights = sessions.flatMap((s) => s.insights as { id: string; category: string; message: string; severity: string }[]);
    const unique = allInsights.filter(
      (item, index, self) => index === self.findIndex((t) => t.message === item.message),
    );
    return unique.slice(0, 10);
  }

  async getHeatmap(userId: string) {
    const stats = await this.prisma.typingStats.findUnique({ where: { userId } });
    const keyHeatmap = (stats?.keyHeatmap as Record<string, { count: number; errors: number }>) || {};

    const total = Object.values(keyHeatmap).reduce((sum, k) => sum + k.count, 0);

    return Object.entries(keyHeatmap).map(([key, data]) => ({
      key,
      count: data.count,
      errors: data.errors,
      usagePercent: total > 0 ? Math.round((data.count / total) * 10000) / 100 : 0,
      errorRate: data.count > 0 ? Math.round((data.errors / data.count) * 10000) / 100 : 0,
    }));
  }
}
