import { Injectable, Inject } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class LeaderboardService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  async getLeaderboard(period: string, userId?: string, page = 1, limit = 50) {
    const cacheKey = `leaderboard:${period}:${page}:${limit}`;
    const cached = await this.cacheManager.get<object>(cacheKey);
    if (cached) return cached;

    let dateFilter: Date | undefined;
    const now = new Date();

    if (period === 'weekly') {
      dateFilter = new Date(now);
      dateFilter.setDate(dateFilter.getDate() - 7);
    } else if (period === 'monthly') {
      dateFilter = new Date(now);
      dateFilter.setMonth(dateFilter.getMonth() - 1);
    }

    let userIds: string[] | undefined;
    if (period === 'friends' && userId) {
      const follows = await this.prisma.follow.findMany({
        where: { followerId: userId },
        select: { followingId: true },
      });
      userIds = [userId, ...follows.map((f) => f.followingId)];
    }

    const profiles = await this.prisma.profile.findMany({
      where: {
        ...(userIds ? { userId: { in: userIds } } : {}),
        bestWpm: { gt: 0 },
      },
      orderBy: [{ bestWpm: 'desc' }, { averageAccuracy: 'desc' }],
      take: limit,
      skip: (page - 1) * limit,
      include: {
        user: { select: { id: true, displayName: true, avatarUrl: true, isBanned: true } },
      },
    });

    const entries = profiles
      .filter((p) => !p.user.isBanned)
      .map((p, index) => ({
        rank: (page - 1) * limit + index + 1,
        userId: p.userId,
        displayName: p.user.displayName,
        avatarUrl: p.user.avatarUrl,
        level: p.level,
        wpm: Math.round(p.bestWpm * 100) / 100,
        accuracy: Math.round(p.averageAccuracy * 100) / 100,
        country: p.country,
      }));

    const result = { data: entries, period, page, limit };
    await this.cacheManager.set(cacheKey, result, 5 * 60 * 1000);
    return result;
  }
}
