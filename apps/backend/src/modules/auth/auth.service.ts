import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SyncUserDto } from './dto/sync-user.dto';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async syncUser(
    firebaseUid: string,
    email: string,
    dto: SyncUserDto,
  ) {
    const existing = await this.prisma.user.findUnique({
      where: { firebaseUid },
      include: { profile: true, settings: true },
    });

    if (existing) {
      return this.prisma.user.update({
        where: { firebaseUid },
        data: {
          displayName: dto.displayName,
          avatarUrl: dto.avatarUrl,
        },
        include: { profile: true, settings: true },
      });
    }

    return this.prisma.user.create({
      data: {
        firebaseUid,
        email,
        displayName: dto.displayName,
        avatarUrl: dto.avatarUrl,
        profile: { create: {} },
        settings: { create: {} },
      },
      include: { profile: true, settings: true },
    });
  }

  async getMe(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: { profile: true, settings: true },
    });
  }
}
