import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { SyncController } from './sync.controller';

@Module({
  imports: [
    BullModule.registerQueue({ name: 'email-sync' }),
  ],
  controllers: [SyncController],
})
export class SyncModule {}
