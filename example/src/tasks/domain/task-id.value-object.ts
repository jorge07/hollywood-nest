import { randomUUID } from 'crypto';

/**
 * TaskId - Value Object representing task identity
 *
 * Encapsulates task identification with validation.
 * Immutable by design - identity cannot change.
 */
export class TaskId {
  private constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('TaskId cannot be empty');
    }
  }

  static generate(): TaskId {
    return new TaskId(randomUUID());
  }

  static fromString(value: string): TaskId {
    return new TaskId(value);
  }

  toString(): string {
    return this.value;
  }

  equals(other: TaskId): boolean {
    if (!other) return false;
    return this.value === other.value;
  }
}
