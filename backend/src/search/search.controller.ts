import { Controller, Post, Body, UseGuards, Req } from '@nestjs/common';
import { IsString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { AiService } from '../ai/ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

class SemanticSearchDto {
  @IsString()
  query: string;

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(20)
  maxResults?: number;
}

@Controller('api/search')
@UseGuards(JwtAuthGuard)
export class SearchController {
  constructor(private aiService: AiService) {}

  @Post('semantic')
  async semanticSearch(@Req() req: any, @Body() body: SemanticSearchDto) {
    const userId = req.user.sub;
    return this.aiService.semanticSearch(userId, body.query, body.maxResults || 5);
  }
}
