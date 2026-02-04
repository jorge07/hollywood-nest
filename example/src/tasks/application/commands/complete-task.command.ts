import { Application } from 'hollywood-js';

/**
 * CompleteTask - Command
 *
 * Represents the intent to mark a task as completed.
 */
export class CompleteTaskCommand implements Application.ICommand {
  constructor(public readonly taskId: string) {}
}
