import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReplayService {
  constructor(private readonly prisma: PrismaService) {}

  async getReplay(userId: string, sessionId: string) {
    const session = await this.prisma.typingSession.findFirst({
      where: { id: sessionId, userId },
      include: { replayData: true },
    });

    if (!session?.replayData) throw new NotFoundException('Replay not found');

    return {
      sessionId: session.id,
      text: session.text,
      typedText: session.typedText,
      mode: session.mode,
      metrics: {
        wpm: session.wpm,
        accuracy: session.accuracy,
        consistencyScore: session.consistencyScore,
      },
      frames: session.replayData.frames,
      keyEvents: session.replayData.keyEvents,
      startedAt: session.startedAt.toISOString(),
      completedAt: session.completedAt.toISOString(),
    };
  }
}
