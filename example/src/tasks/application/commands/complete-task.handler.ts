import { Application } from 'hollywood-js';
import { CommandHandler } from '../../../../../dist/decorators';
import { CompleteTaskCommand } from './complete-task.command';
import { TaskRepository } from '../../infrastructure/task.repository';

/**
 * CompleteTaskHandler - Command Handler
 *
 * Handles the CompleteTask command by:
 * 1. Loading the task aggregate from repository
 * 2. Invoking the complete() method on the aggregate
 * 3. Persisting the updated aggregate
 */
@CommandHandler(CompleteTaskCommand)
export class CompleteTaskHandler implements Application.ICommandHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(command: CompleteTaskCommand): Promise<void> {
    // Load aggregate
    const task = await this.taskRepository.findById(command.taskId);

    if (!task) {
      throw new Error(`Task with id ${command.taskId} not found`);
    }

    // Execute domain logic
    task.complete();

    // Persist changes
    await this.taskRepository.save(task);

    // Domain events will be published automatically by the framework
  }
}
