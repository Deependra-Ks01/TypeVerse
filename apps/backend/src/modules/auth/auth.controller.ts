import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { SyncUserDto } from './dto/sync-user.dto';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { FirebaseService } from '../../firebase/firebase.service';
import { Headers, UnauthorizedException } from '@nestjs/common';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly firebaseService: FirebaseService,
  ) {}

  @Post('sync')
  @ApiOperation({ summary: 'Sync Firebase user with database' })
  async sync(
    @Headers('authorization') authHeader: string,
    @Body() dto: SyncUserDto,
  ) {
    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Missing authorization token');
    }
    const token = authHeader.split('Bearer ')[1];
    const decoded = await this.firebaseService.verifyToken(token);

    const user = await this.authService.syncUser(
      decoded.uid,
      decoded.email || '',
      dto,
    );

    return user;
  }

  @Get('me')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated user' })
  async me(@CurrentUser('id') userId: string) {
    return this.authService.getMe(userId);
  }
}
