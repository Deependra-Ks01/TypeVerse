import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class SnippetsService {
  constructor(private readonly prisma: PrismaService) {}

  async getRandomSnippet(language: string) {
    const count = await this.prisma.programmingSnippet.count({
      where: { language, isActive: true },
    });
    const skip = Math.floor(Math.random() * count);
    const snippets = await this.prisma.programmingSnippet.findMany({
      where: { language, isActive: true },
      skip,
      take: 1,
    });
    return snippets[0];
  }

  async getSnippetsByLanguage(language: string) {
    return this.prisma.programmingSnippet.findMany({
      where: { language, isActive: true },
    });
  }
}
