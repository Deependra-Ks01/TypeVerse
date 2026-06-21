import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BADGES } from '@typeverse/shared';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AchievementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async getUserAchievements(userId: string) {
    const badges = await this.prisma.badge.findMany();
    const userAchievements = await this.prisma.userAchievement.findMany({
      where: { userId },
      include: { badge: true },
    });

    const unlockedMap = new Map(userAchievements.map((ua) => [ua.badge.slug, ua.unlockedAt]));

    return badges.map((badge) => ({
      id: badge.id,
      slug: badge.slug,
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      unlockedAt: unlockedMap.get(badge.slug)?.toISOString(),
    }));
  }

  async checkAndAward(
    userId: string,
    stats: { wpm: number; accuracy: number; totalTests: number },
  ) {
    const hour = new Date().getHours();
    const checks: { slug: keyof typeof BADGES; condition: boolean }[] = [
      { slug: 'beginner', condition: stats.totalTests >= 1 },
      { slug: 'fast_fingers', condition: stats.wpm >= 60 },
      { slug: 'accuracy_master', condition: stats.accuracy >= 98 },
      { slug: 'night_owl', condition: hour >= 0 && hour < 5 },
      { slug: 'wpm_100_club', condition: stats.wpm >= 100 },
      { slug: 'marathon_typer', condition: stats.totalTests >= 100 },
    ];

    for (const check of checks) {
      if (check.condition) {
        await this.awardBadge(userId, check.slug);
      }
    }
  }

  private async awardBadge(userId: string, slug: keyof typeof BADGES) {
    const badge = await this.prisma.badge.findUnique({ where: { slug } });
    if (!badge) return;

    const existing = await this.prisma.userAchievement.findUnique({
      where: { userId_badgeId: { userId, badgeId: badge.id } },
    });
    if (existing) return;

    await this.prisma.userAchievement.create({
      data: { userId, badgeId: badge.id },
    });

    await this.notificationsService.create(userId, {
      type: 'badge_earned',
      title: 'Badge Unlocked!',
      message: `You earned the "${BADGES[slug].name}" badge!`,
      metadata: { badgeSlug: slug },
    });
  }
}
