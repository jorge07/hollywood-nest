import { Application } from 'hollywood-js';
import { CommandHandler } from '../../../../../dist/decorators';
import { CreateTaskCommand } from './create-task.command';
import { Task } from '../../domain/task.aggregate';
import { TaskRepository } from '../../infrastructure/task.repository';

/**
 * CreateTaskHandler - Command Handler
 *
 * Handles the CreateTask command by:
 * 1. Creating a new Task aggregate
 * 2. Persisting it via the repository
 *
 * The handler coordinates application logic but delegates
 * domain logic to the aggregate.
 */
@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler implements Application.ICommandHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(command: CreateTaskCommand): Promise<void> {
    // Create aggregate - domain logic happens here
    const task = Task.create(command.title, command.description);

    // Persist via repository
    await this.taskRepository.save(task);

    // Domain events will be published automatically by the framework
  }
}
