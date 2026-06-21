import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ReplayService } from './replay.service';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Replay')
@Controller('replay')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class ReplayController {
  constructor(private readonly replayService: ReplayService) {}

  @Get(':id')
  getReplay(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.replayService.getReplay(userId, id);
  }
}
