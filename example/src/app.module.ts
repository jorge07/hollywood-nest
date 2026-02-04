import { Module } from '@nestjs/common';
import { HollywoodModule } from '../../../dist';
import { TasksModule } from './tasks/tasks.module';

/**
 * AppModule - Root Application Module
 *
 * Demonstrates HollywoodModule.forRoot() usage.
 *
 * UX Discovery: What configuration is needed at root level?
 * - Hollywood kernel initialization
 * - Event bus configuration
 * - Global middleware
 * - Environment-specific parameters
 *
 * Proposed API:
 * HollywoodModule.forRoot({
 *   env: process.env.NODE_ENV,
 *   parameters: new Map([...]),
 *   global: true, // Make Hollywood services globally available
 * })
 *
 * Alternative for async configuration:
 * HollywoodModule.forRootAsync({
 *   useFactory: async (configService: ConfigService) => ({
 *     env: configService.get('NODE_ENV'),
 *     parameters: new Map([
 *       ['event_store.connection', configService.get('EVENT_STORE_URL')],
 *     ]),
 *   }),
 *   inject: [ConfigService],
 * })
 */
@Module({
  imports: [
    // Initialize Hollywood framework
    HollywoodModule.forRoot({
      env: process.env.NODE_ENV || 'development',
      global: true, // Make HollywoodService available everywhere
    }),

    // Feature modules
    TasksModule,
  ],
})
export class AppModule {}
