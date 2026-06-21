import {
  IsString,
  IsEnum,
  IsNumber,
  IsArray,
  IsOptional,
  IsBoolean,
  ValidateNested,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class KeyEventDto {
  @ApiProperty()
  @IsString()
  key: string;

  @ApiProperty()
  @IsNumber()
  timestamp: number;

  @ApiProperty()
  @IsBoolean()
  correct: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  expected?: string;
}

export class SubmitTypingDto {
  @ApiProperty({ enum: ['time', 'words', 'quote', 'custom', 'programming'] })
  @IsEnum(['time', 'words', 'quote', 'custom', 'programming'])
  mode: 'time' | 'words' | 'quote' | 'custom' | 'programming';

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  duration?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  wordCount?: number;

  @ApiProperty()
  @IsString()
  text: string;

  @ApiProperty()
  @IsString()
  typedText: string;

  @ApiProperty({ type: [KeyEventDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => KeyEventDto)
  keyEvents: KeyEventDto[];

  @ApiProperty()
  @IsNumber()
  startedAt: number;

  @ApiProperty()
  @IsNumber()
  completedAt: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  programmingLanguage?: string;
}

export class PaginationDto {
  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 20 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  limit?: number = 20;
}
