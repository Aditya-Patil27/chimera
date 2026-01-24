import { Controller, Get, Post, Patch, Param, Query, UseGuards, Req, Logger } from '@nestjs/common';
import { GmailService } from './gmail.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('gmail')
@UseGuards(JwtAuthGuard)
export class GmailController {
  private readonly logger = new Logger(GmailController.name);

  constructor(private gmailService: GmailService) {}

  @Get('threads')
  async getThreadList(
    @Req() req: any,
    @Query('maxResults') maxResults?: number,
    @Query('pageToken') pageToken?: string,
  ) {
    const userId = req.user.sub;
    return this.gmailService.fetchThreadList(userId, maxResults || 50, pageToken);
  }

  @Get('threads/:threadId')
  async getThread(@Req() req: any, @Param('threadId') threadId: string) {
    const userId = req.user.sub;
    return this.gmailService.fetchThread(userId, threadId);
  }

  @Patch('threads/:threadId/read')
  async markAsRead(@Req() req: any, @Param('threadId') threadId: string) {
    const userId = req.user.sub;
    await this.gmailService.markAsRead(userId, threadId);
    return { success: true };
  }

  @Post('threads/:threadId/archive')
  async archiveThread(@Req() req: any, @Param('threadId') threadId: string) {
    const userId = req.user.sub;
    await this.gmailService.archiveThread(userId, threadId);
    return { success: true };
  }

  @Post('sync')
  async syncInbox(
    @Req() req: any,
    @Query('maxResults') maxResults?: number,
  ) {
    const userId = req.user.sub;
    const count = await this.gmailService.syncInbox(userId, maxResults || 50);
    return { syncedCount: count };
  }
}
