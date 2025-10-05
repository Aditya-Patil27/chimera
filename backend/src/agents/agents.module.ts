import { Module } from '@nestjs/common';
import { AgentsController } from './agents.controller';
import { AgentsService } from './agents.service';
import { AIServiceClient } from './ai-service.client';

@Module({
  controllers: [AgentsController],
  providers: [AgentsService, AIServiceClient],
  exports: [AgentsService, AIServiceClient],
})
export class AgentsModule {}