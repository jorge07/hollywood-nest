import { Application } from 'hollywood-js';

/**
 * CreateTask - Command
 *
 * Represents the intent to create a new task.
 * Commands are immutable DTOs carrying data required for the operation.
 */
export class CreateTaskCommand implements Application.ICommand {
  constructor(
    public readonly title: string,
    public readonly description: string,
  ) {}
}
