import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService, AdminQuoteDto, AdminChallengeDto } from './admin.service';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('Admin')
@Controller('admin')
@UseGuards(FirebaseAuthGuard, RolesGuard)
@Roles('ADMIN')
@ApiBearerAuth()
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  getStats() {
    return this.adminService.getStats();
  }

  @Get('users')
  getUsers(@Query('page') page = 1, @Query('limit') limit = 20) {
    return this.adminService.getUsers(Number(page), Number(limit));
  }

  @Patch('users/:id/ban')
  banUser(@Param('id') id: string, @Body('banned') banned: boolean) {
    return this.adminService.banUser(id, banned);
  }

  @Post('quotes')
  createQuote(@Body() dto: AdminQuoteDto) {
    return this.adminService.createQuote(dto);
  }

  @Post('challenges')
  createChallenge(@Body() dto: AdminChallengeDto) {
    return this.adminService.createChallenge(dto);
  }
}
