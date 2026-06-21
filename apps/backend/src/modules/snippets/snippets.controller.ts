import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { SnippetsService } from './snippets.service';

@ApiTags('Snippets')
@Controller('snippets')
export class SnippetsController {
  constructor(private readonly snippetsService: SnippetsService) {}

  @Get(':language/random')
  getRandom(@Param('language') language: string) {
    return this.snippetsService.getRandomSnippet(language);
  }

  @Get(':language')
  getByLanguage(@Param('language') language: string) {
    return this.snippetsService.getSnippetsByLanguage(language);
  }
}
