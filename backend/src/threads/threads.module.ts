import { Module } from '@nestjs/common';
import { ThreadsController } from './threadsController';
import { ThreadsService } from './threadsService';
import { AgentsModule } from '../agents/agents.module';

@Module({
  imports: [AgentsModule],
  controllers: [ThreadsController],
  providers: [ThreadsService],
  exports: [ThreadsService],
})
export class ThreadsModule {}