import { Module, forwardRef } from '@nestjs/common';
import { TypingController } from './typing.controller';
import { TypingService } from './typing.service';
import { AchievementsModule } from '../achievements/achievements.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { ChallengesModule } from '../challenges/challenges.module';

@Module({
  imports: [
    forwardRef(() => AchievementsModule),
    NotificationsModule,
    forwardRef(() => ChallengesModule),
  ],
  controllers: [TypingController],
  providers: [TypingService],
  exports: [TypingService],
})
export class TypingModule {}
