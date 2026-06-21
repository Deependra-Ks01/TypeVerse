import { Controller, Get, Patch, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ProfileService, UpdateProfileDto } from './profile.service';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Profile')
@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get('me')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  getMyProfile(@CurrentUser('id') userId: string) {
    return this.profileService.getProfile(userId, userId);
  }

  @Get(':id')
  getProfile(@Param('id') id: string, @Req() req: { user?: { id: string } }) {
    const profileId = id === 'me' ? req.user?.id : id;
    if (!profileId) return { error: 'Unauthorized' };
    return this.profileService.getProfile(profileId, req.user?.id);
  }

  @Patch('me')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  updateProfile(@CurrentUser('id') userId: string, @Body() dto: UpdateProfileDto) {
    return this.profileService.updateProfile(userId, dto);
  }
}
