import { Domain } from 'hollywood-js';

/**
 * TaskCreated - Domain Event
 *
 * Immutable fact: A task was created in the system.
 * Contains all data subscribers need without callbacks to source.
 */
export class TaskCreated implements Domain.DomainEvent {
  public readonly aggregateId: string;
  public readonly occurredAt: Date;

  constructor(
    public readonly taskId: string,
    public readonly title: string,
    public readonly description: string,
    public readonly occurredOn: Date = new Date(),
  ) {
    this.aggregateId = taskId;
    this.occurredAt = occurredOn;
  }

  toPrimitives(): Record<string, unknown> {
    return {
      taskId: this.taskId,
      title: this.title,
      description: this.description,
      occurredOn: this.occurredOn.toISOString(),
    };
  }

  static fromPrimitives(data: Record<string, unknown>): TaskCreated {
    return new TaskCreated(
      data.taskId as string,
      data.title as string,
      data.description as string,
      new Date(data.occurredOn as string),
    );
  }
}
