import { Controller, Get, Param, Query, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { LeaderboardService } from './leaderboard.service';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Leaderboard')
@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get(':period')
  @ApiOperation({ summary: 'Get leaderboard by period (global, weekly, monthly, friends)' })
  async getLeaderboard(
    @Param('period') period: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
    @Req() req: { user?: { id: string } },
  ) {
    return this.leaderboardService.getLeaderboard(
      period,
      req.user?.id,
      Number(page),
      Number(limit),
    );
  }

  @Get(':period/auth')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  async getFriendsLeaderboard(
    @Param('period') period: string,
    @CurrentUser('id') userId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 50,
  ) {
    return this.leaderboardService.getLeaderboard(period, userId, Number(page), Number(limit));
  }
}
