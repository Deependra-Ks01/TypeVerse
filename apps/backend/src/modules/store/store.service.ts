import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class StoreService {
  constructor(private readonly prisma: PrismaService) {}

  async getItems(userId?: string) {
    const items = await this.prisma.storeItem.findMany({
      where: { isActive: true },
      orderBy: { category: 'asc' },
    });

    let ownedIds = new Set<string>();
    if (userId) {
      const owned = await this.prisma.userStoreItem.findMany({
        where: { userId },
        select: { storeItemId: true },
      });
      ownedIds = new Set(owned.map((o) => o.storeItemId));
    }

    return items.map((item) => ({
      ...item,
      isOwned: ownedIds.has(item.id),
    }));
  }

  async purchaseItem(userId: string, itemId: string) {
    const item = await this.prisma.storeItem.findUnique({ where: { id: itemId } });
    if (!item || !item.isActive) throw new BadRequestException('Item not available');

    const profile = await this.prisma.profile.findUnique({ where: { userId } });
    if (!profile || profile.coinBalance < item.price) {
      throw new BadRequestException('Insufficient coins');
    }

    const existing = await this.prisma.userStoreItem.findUnique({
      where: { userId_storeItemId: { userId, storeItemId: itemId } },
    });
    if (existing) throw new BadRequestException('Already owned');

    await this.prisma.$transaction([
      this.prisma.profile.update({
        where: { userId },
        data: { coinBalance: { decrement: item.price } },
      }),
      this.prisma.userStoreItem.create({ data: { userId, storeItemId: itemId } }),
      this.prisma.coinTransaction.create({
        data: { userId, amount: -item.price, reason: `Purchased ${item.name}`, type: 'spend' },
      }),
    ]);

    return { success: true, item };
  }
}
