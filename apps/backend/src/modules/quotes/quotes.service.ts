import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class QuotesService {
  constructor(private readonly prisma: PrismaService) {}

  async getRandomQuote() {
    const count = await this.prisma.quote.count({ where: { isActive: true } });
    const skip = Math.floor(Math.random() * count);
    const quotes = await this.prisma.quote.findMany({
      where: { isActive: true },
      skip,
      take: 1,
    });
    return quotes[0] || { text: 'Practice makes perfect.', author: 'Unknown' };
  }

  async getAllQuotes() {
    return this.prisma.quote.findMany({ where: { isActive: true } });
  }
}
