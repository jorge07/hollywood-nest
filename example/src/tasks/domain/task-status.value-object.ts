/**
 * TaskStatus - Value Object representing task status
 *
 * Limited set of valid states for a task.
 */
export enum TaskStatusValue {
  PENDING = 'PENDING',
  COMPLETED = 'COMPLETED',
}

export class TaskStatus {
  private constructor(private readonly value: TaskStatusValue) {}

  static pending(): TaskStatus {
    return new TaskStatus(TaskStatusValue.PENDING);
  }

  static completed(): TaskStatus {
    return new TaskStatus(TaskStatusValue.COMPLETED);
  }

  isPending(): boolean {
    return this.value === TaskStatusValue.PENDING;
  }

  isCompleted(): boolean {
    return this.value === TaskStatusValue.COMPLETED;
  }

  toString(): string {
    return this.value;
  }

  equals(other: TaskStatus): boolean {
    if (!other) return false;
    return this.value === other.value;
  }
}
