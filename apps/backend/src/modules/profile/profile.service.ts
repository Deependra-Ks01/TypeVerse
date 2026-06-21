import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IsString, IsOptional, IsBoolean, MaxLength, MinLength } from 'class-validator';

export class UpdateProfileDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(50) displayName?: string;
  @IsOptional() @IsString() @MaxLength(500) bio?: string;
  @IsOptional() @IsString() @MaxLength(100) country?: string;
  @IsOptional() @IsString() favoriteMode?: string;
  @IsOptional() @IsBoolean() isPublic?: boolean;
  @IsOptional() socialLinks?: Record<string, string>;
}

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(profileId: string, requesterId?: string) {
    const user = await this.prisma.user.findFirst({
      where: { OR: [{ id: profileId }, { firebaseUid: profileId }] },
      include: {
        profile: true,
        settings: true,
        achievements: { include: { badge: true }, take: 20 },
      },
    });

    if (!user) throw new NotFoundException('Profile not found');
    if (!user.isPublic && user.id !== requesterId) {
      throw new ForbiddenException('This profile is private');
    }

    const sessions = await this.prisma.typingSession.findMany({
      where: { userId: user.id },
      orderBy: { completedAt: 'desc' },
      take: 10,
      select: { id: true, mode: true, wpm: true, accuracy: true, completedAt: true },
    });

    return {
      id: user.id,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      bio: user.profile?.bio,
      country: user.profile?.country,
      level: user.profile?.level || 1,
      xp: user.profile?.xp || 0,
      coins: user.profile?.coinBalance || 0,
      currentStreak: user.profile?.currentStreak || 0,
      bestStreak: user.profile?.bestStreak || 0,
      totalTests: user.profile?.totalTests || 0,
      bestWpm: user.profile?.bestWpm || 0,
      averageWpm: user.profile?.averageWpm || 0,
      averageAccuracy: user.profile?.averageAccuracy || 0,
      favoriteMode: user.profile?.favoriteMode,
      socialLinks: user.profile?.socialLinks,
      isPublic: user.isPublic,
      badges: user.achievements.map((ua) => ({
        slug: ua.badge.slug,
        name: ua.badge.name,
        icon: ua.badge.icon,
        unlockedAt: ua.unlockedAt.toISOString(),
      })),
      recentSessions: sessions,
      createdAt: user.createdAt.toISOString(),
    };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    if (dto.displayName) {
      await this.prisma.user.update({
        where: { id: userId },
        data: { displayName: dto.displayName, isPublic: dto.isPublic },
      });
    } else if (dto.isPublic !== undefined) {
      await this.prisma.user.update({ where: { id: userId }, data: { isPublic: dto.isPublic } });
    }

    return this.prisma.profile.update({
      where: { userId },
      data: {
        bio: dto.bio,
        country: dto.country,
        favoriteMode: dto.favoriteMode as never,
        socialLinks: dto.socialLinks as object,
      },
    });
  }
}
