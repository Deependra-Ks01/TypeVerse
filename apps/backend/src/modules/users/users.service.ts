import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { IsEnum } from 'class-validator';
import { ThemeName } from '@prisma/client';

export class UpdateSettingsDto {
  @IsEnum(ThemeName) theme?: ThemeName;
  soundEnabled?: boolean;
  showWpmLive?: boolean;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async updateSettings(userId: string, dto: UpdateSettingsDto) {
    return this.prisma.settings.upsert({
      where: { userId },
      create: { userId, ...dto },
      update: dto,
    });
  }

  async getSettings(userId: string) {
    return this.prisma.settings.findUnique({ where: { userId } });
  }
}
