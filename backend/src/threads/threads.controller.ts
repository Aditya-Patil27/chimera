import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ThreadsService } from './threads.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('api/threads')
@UseGuards(JwtAuthGuard)
export class ThreadsController {
  constructor(private threadsService: ThreadsService) {}

  @Get()
  async getThreads(
    @Req() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
  ) {
    const userId = req.user.sub;
    return this.threadsService.getThreads(userId, limit || 50, offset || 0);
  }

  @Get(':id')
  async getThread(@Param('id') id: string) {
    return this.threadsService.getThread(id);
  }

  @Get(':id/summary')
  async getSummary(
    @Param('id') id: string,
    @Query('type') type?: 'scribe' | 'council',
  ) {
    return this.threadsService.getSummary(id, type || 'scribe');
  }

  @Post(':id/summarize')
  async generateScribeSummary(@Param('id') id: string) {
    return this.threadsService.generateScribeSummary(id);
  }

  @Post(':id/deep-analyze')
  async generateCouncilSummary(@Param('id') id: string) {
    return this.threadsService.generateCouncilSummary(id);
  }

  @Patch(':id/mark-read')
  async markAsRead(@Param('id') id: string) {
    return this.threadsService.markAsRead(id);
  }

  @Post(':id/archive')
  async archiveThread(@Param('id') id: string) {
    return this.threadsService.archiveThread(id);
  }
}
