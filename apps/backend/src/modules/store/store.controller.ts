import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { StoreService } from './store.service';
import { FirebaseAuthGuard } from '../../common/guards/firebase-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('Store')
@Controller('store')
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get()
  getItems() {
    return this.storeService.getItems();
  }

  @Get('my')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  getMyItems(@CurrentUser('id') userId: string) {
    return this.storeService.getItems(userId);
  }

  @Post('purchase/:id')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth()
  purchase(@CurrentUser('id') userId: string, @Param('id') id: string) {
    return this.storeService.purchaseItem(userId, id);
  }
}
