import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { EmailSyncProcessor } from './processors/email-sync.processor';
import { CouncilSummaryProcessor } from './processors/council-summary.processor';
import { GmailModule } from '../gmail/gmail.module';
import { ThreadsModule } from '../threads/threads.module';

@Module({
  imports: [
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get<string>('redis.host'),
          port: configService.get<number>('redis.port'),
        },
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
          removeOnComplete: 100,
          removeOnFail: 50,
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue(
      { name: 'email-sync' },
      { name: 'council-summary' },
    ),
    GmailModule,
    ThreadsModule,
  ],
  providers: [EmailSyncProcessor, CouncilSummaryProcessor],
  exports: [BullModule],
})
export class JobsModule {}
