import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { CacheModule } from '@nestjs/cache-manager';
import { redisStore } from 'cache-manager-redis-yet';
import { PrismaModule } from './prisma/prisma.module';
import { FirebaseModule } from './firebase/firebase.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { TypingModule } from './modules/typing/typing.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { ChallengesModule } from './modules/challenges/challenges.module';
import { AchievementsModule } from './modules/achievements/achievements.module';
import { LeaderboardModule } from './modules/leaderboard/leaderboard.module';
import { ProfileModule } from './modules/profile/profile.module';
import { AdminModule } from './modules/admin/admin.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { ReplayModule } from './modules/replay/replay.module';
import { SocialModule } from './modules/social/social.module';
import { StoreModule } from './modules/store/store.module';
import { QuotesModule } from './modules/quotes/quotes.module';
import { SnippetsModule } from './modules/snippets/snippets.module';
import { TransformInterceptor } from './common/interceptors/transform.interceptor';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] }),
    ThrottlerModule.forRoot([
      {
        ttl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10) * 1000,
        limit: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
      },
    ]),
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: async () => {
        const redisUrl = process.env.REDIS_URL;
        if (redisUrl) {
          try {
            return {
              store: await redisStore({ url: redisUrl }),
              ttl: 60 * 1000,
            };
          } catch {
            return { ttl: 60 * 1000 };
          }
        }
        return { ttl: 60 * 1000 };
      },
    }),
    PrismaModule,
    FirebaseModule,
    AuthModule,
    UsersModule,
    TypingModule,
    AnalyticsModule,
    ChallengesModule,
    AchievementsModule,
    LeaderboardModule,
    ProfileModule,
    AdminModule,
    NotificationsModule,
    ReplayModule,
    SocialModule,
    StoreModule,
    QuotesModule,
    SnippetsModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_INTERCEPTOR, useClass: TransformInterceptor },
  ],
})
export class AppModule {}
