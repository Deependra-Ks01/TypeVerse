import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IsString, IsOptional, IsNumber, Min, IsEnum } from 'class-validator';

export class AdminQuoteDto {
  @IsString() text: string;
  @IsOptional() @IsString() author?: string;
  @IsOptional() @IsString() category?: string;
}

export class AdminChallengeDto {
  @IsString() title: string;
  @IsString() description: string;
  @IsEnum(['tests', 'accuracy', 'words', 'score']) type: 'tests' | 'accuracy' | 'words' | 'score';
  @IsNumber() @Min(1) target: number;
  @IsNumber() @Min(0) rewardXp: number;
  @IsNumber() @Min(0) rewardCoins: number;
}

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    const [totalUsers, totalTests, testsToday, newUsersThisWeek, profiles] = await Promise.all([
      this.prisma.user.count(),
      this.prisma.typingSession.count(),
      this.prisma.typingSession.count({ where: { createdAt: { gte: today } } }),
      this.prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
      this.prisma.profile.findMany({ select: { averageWpm: true, lastActiveAt: true } }),
    ]);

    const activeToday = profiles.filter((p) => p.lastActiveAt >= today).length;
    const avgWpm =
      profiles.length > 0
        ? profiles.reduce((s, p) => s + p.averageWpm, 0) / profiles.length
        : 0;

    return {
      totalUsers,
      activeUsersToday: activeToday,
      totalTests,
      testsToday,
      averageWpm: Math.round(avgWpm * 100) / 100,
      retentionRate: totalUsers > 0 ? Math.round((activeToday / totalUsers) * 10000) / 100 : 0,
      newUsersThisWeek,
    };
  }

  async getUsers(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: { profile: true },
      }),
      this.prisma.user.count(),
    ]);
    return { data: users, total, page, limit };
  }

  async banUser(userId: string, banned: boolean) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { isBanned: banned },
    });
  }

  async createQuote(dto: AdminQuoteDto) {
    return this.prisma.quote.create({ data: dto });
  }

  async createChallenge(dto: AdminChallengeDto) {
    return this.prisma.challenge.create({
      data: { ...dto, date: new Date(), isActive: true },
    });
  }
}
