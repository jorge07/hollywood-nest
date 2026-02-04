import { Module } from '@nestjs/common';
import { HollywoodModule } from '../../../dist';
import { TasksController } from './api/tasks.controller';

// Command handlers
import { CreateTaskHandler } from './application/commands/create-task.handler';
import { CompleteTaskHandler } from './application/commands/complete-task.handler';

// Query handlers
import { GetTaskByIdHandler } from './application/queries/get-task-by-id.handler';
import { ListTasksHandler } from './application/queries/list-tasks.handler';

// Event handlers
import { TaskEventLogger } from './application/event-handlers/task-event-logger';

// Infrastructure
import { TaskRepository } from './infrastructure/task.repository';
import { InMemoryTaskRepository } from './infrastructure/in-memory-task.repository';

/**
 * TasksModule - Feature Module
 *
 * Demonstrates HollywoodModule.forFeature() usage.
 *
 * UX Discovery: What should forFeature() accept?
 * - Should handlers be auto-discovered via decorators?
 * - Should we explicitly list them?
 * - How should we provide custom dependencies like repositories?
 *
 * Proposed API:
 * HollywoodModule.forFeature({
 *   commands: [CreateTaskHandler, CompleteTaskHandler],
 *   queries: [GetTaskByIdHandler, ListTasksHandler],
 *   events: [TaskEventLogger],
 *   providers: [custom providers like repositories]
 * })
 */
@Module({
  imports: [
    // Register handlers with Hollywood
    HollywoodModule.forFeature({
      commands: [CreateTaskHandler, CompleteTaskHandler],
      queries: [GetTaskByIdHandler, ListTasksHandler],
      events: [TaskEventLogger],
    }),
  ],
  controllers: [TasksController],
  // Provide repository in the module's providers array so it can be exported
  providers: [
    {
      provide: TaskRepository,
      useClass: InMemoryTaskRepository,
    },
  ],
  // Export repository so it can be used in tests
  exports: [TaskRepository],
})
export class TasksModule {}
