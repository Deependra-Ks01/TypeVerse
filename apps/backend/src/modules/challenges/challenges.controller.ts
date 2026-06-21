import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ChallengesService } from './challenges.service';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Challenges')
@Controller('challenges')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class ChallengesController {
  constructor(private readonly challengesService: ChallengesService) {}

  @Get('daily')
  getDaily(@CurrentUser('id') userId: string) {
    return this.challengesService.getDailyChallenges(userId);
  }

  @Post(':id/complete')
  complete(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.challengesService.completeChallenge(userId, id);
  }
}
