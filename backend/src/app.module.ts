import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AgentsModule } from './agents/agents.module';
import { ThreadsModule } from './threads/threads.module';
import { SupabaseService } from './common/supabase.service';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    TypeOrmModule.forRoot(
      process.env.DB_TYPE === 'sqlite' 
        ? {
            type: 'sqlite',
            database: process.env.DB_PATH || 'chimera.db',
            autoLoadEntities: true,
            synchronize: process.env.NODE_ENV !== 'production',
          }
        : {
            type: 'postgres',
            url: process.env.DATABASE_URL,
            host: process.env.DB_HOST || 'localhost',
            port: parseInt(process.env.DB_PORT || '5432'),
            username: process.env.DB_USERNAME || 'postgres',
            password: process.env.DB_PASSWORD || 'password',
            database: process.env.DB_DATABASE || 'chimera',
            autoLoadEntities: true,
            synchronize: process.env.NODE_ENV !== 'production',
            ssl: {
              rejectUnauthorized: false,
            },
            extra: {
              ssl: {
                rejectUnauthorized: false,
              },
            },
          }
    ),
    AgentsModule,
    ThreadsModule,
  ],
  providers: [SupabaseService],
  exports: [SupabaseService],
})
export class AppModule {}