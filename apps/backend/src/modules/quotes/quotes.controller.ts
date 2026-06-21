import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { QuotesService } from './quotes.service';

@ApiTags('Quotes')
@Controller('quotes')
export class QuotesController {
  constructor(private readonly quotesService: QuotesService) {}

  @Get('random')
  getRandom() {
    return this.quotesService.getRandomQuote();
  }

  @Get()
  getAll() {
    return this.quotesService.getAllQuotes();
  }
}
