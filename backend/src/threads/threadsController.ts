import { Controller, Get, Param, NotFoundException } from '@nestjs/common';
import { ThreadsService } from './threadsService';

@Controller('api/threads')
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const thread = await this.threadsService.findOne(id);
    if (!thread) {
      throw new NotFoundException('Thread not found');
    }
    return thread;
  }
}