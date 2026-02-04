import { Domain } from 'hollywood-js';

/**
 * TaskCompleted - Domain Event
 *
 * Immutable fact: A task was marked as completed.
 */
export class TaskCompleted implements Domain.DomainEvent {
  public readonly aggregateId: string;
  public readonly occurredAt: Date;

  constructor(
    public readonly taskId: string,
    public readonly completedAt: Date = new Date(),
  ) {
    this.aggregateId = taskId;
    this.occurredAt = completedAt;
  }

  toPrimitives(): Record<string, unknown> {
    return {
      taskId: this.taskId,
      completedAt: this.completedAt.toISOString(),
    };
  }

  static fromPrimitives(data: Record<string, unknown>): TaskCompleted {
    return new TaskCompleted(
      data.taskId as string,
      new Date(data.completedAt as string),
    );
  }
}
