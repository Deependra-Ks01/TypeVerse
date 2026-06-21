import { Controller, Post, Get, Param, Query, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { TypingService } from './typing.service';
import { SubmitTypingDto, PaginationDto } from './dto/submit-typing.dto';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Typing')
@Controller('typing')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth()
export class TypingController {
  constructor(private readonly typingService: TypingService) {}

  @Post('submit')
  @ApiOperation({ summary: 'Submit a completed typing test' })
  async submit(@CurrentUser('id') userId: string, @Body() dto: SubmitTypingDto) {
    return this.typingService.submitSession(userId, dto);
  }

  @Get('sessions')
  @ApiOperation({ summary: 'Get typing session history' })
  async sessions(
    @CurrentUser('id') userId: string,
    @Query() query: PaginationDto,
  ) {
    return this.typingService.getSessions(userId, query.page, query.limit);
  }

  @Get('sessions/:id')
  @ApiOperation({ summary: 'Get a specific typing session' })
  async session(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.typingService.getSession(userId, id);
  }
}
