import { Controller, Post, Delete, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { SocialService } from './social.service';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Social')
@Controller('social')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class SocialController {
  constructor(private readonly socialService: SocialService) {}

  @Post('follow/:id')
  follow(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.socialService.follow(userId, id);
  }

  @Delete('unfollow/:id')
  unfollow(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.socialService.unfollow(userId, id);
  }

  @Get('followers')
  followers(@CurrentUser('id') userId: string) {
    return this.socialService.getFollowers(userId);
  }

  @Get('following')
  following(@CurrentUser('id') userId: string) {
    return this.socialService.getFollowing(userId);
  }

  @Get('compare/:id')
  compare(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.socialService.compareStats(userId, id);
  }
}
