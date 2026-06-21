import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class SocialService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async follow(followerId: string, followingId: string) {
    if (followerId === followingId) throw new BadRequestException('Cannot follow yourself');

    const target = await this.prisma.user.findUnique({ where: { id: followingId } });
    if (!target) throw new NotFoundException('User not found');

    await this.prisma.follow.upsert({
      where: { followerId_followingId: { followerId, followingId } },
      create: { followerId, followingId },
      update: {},
    });

    await this.notificationsService.create(followingId, {
      type: 'friend_request',
      title: 'New Follower',
      message: 'Someone started following you!',
      metadata: { followerId },
    });

    return { success: true };
  }

  async unfollow(followerId: string, followingId: string) {
    await this.prisma.follow.deleteMany({ where: { followerId, followingId } });
    return { success: true };
  }

  async getFollowers(userId: string) {
    const follows = await this.prisma.follow.findMany({
      where: { followingId: userId },
      include: { follower: { include: { profile: true } } },
    });
    return follows.map((f) => ({
      id: f.follower.id,
      displayName: f.follower.displayName,
      avatarUrl: f.follower.avatarUrl,
      level: f.follower.profile?.level || 1,
    }));
  }

  async getFollowing(userId: string) {
    const follows = await this.prisma.follow.findMany({
      where: { followerId: userId },
      include: { following: { include: { profile: true } } },
    });
    return follows.map((f) => ({
      id: f.following.id,
      displayName: f.following.displayName,
      avatarUrl: f.following.avatarUrl,
      level: f.following.profile?.level || 1,
    }));
  }

  async compareStats(userId: string, targetId: string) {
    const [user, target] = await Promise.all([
      this.prisma.profile.findUnique({ where: { userId }, include: { user: true } }),
      this.prisma.profile.findUnique({ where: { userId: targetId }, include: { user: true } }),
    ]);

    if (!user || !target) throw new NotFoundException('User not found');

    return {
      you: {
        displayName: user.user.displayName,
        bestWpm: user.bestWpm,
        averageWpm: user.averageWpm,
        accuracy: user.averageAccuracy,
        level: user.level,
        totalTests: user.totalTests,
      },
      them: {
        displayName: target.user.displayName,
        bestWpm: target.bestWpm,
        averageWpm: target.averageWpm,
        accuracy: target.averageAccuracy,
        level: target.level,
        totalTests: target.totalTests,
      },
    };
  }
}
