/**
 * TaskTitle - Value Object representing task title
 *
 * Protects invariants:
 * - Title must not be empty
 * - Title must not exceed 200 characters
 */
export class TaskTitle {
  private static readonly MAX_LENGTH = 200;

  private constructor(private readonly value: string) {
    this.validate(value);
  }

  static fromString(value: string): TaskTitle {
    return new TaskTitle(value);
  }

  private validate(value: string): void {
    if (!value || value.trim().length === 0) {
      throw new Error('Task title cannot be empty');
    }

    if (value.length > TaskTitle.MAX_LENGTH) {
      throw new Error(`Task title cannot exceed ${TaskTitle.MAX_LENGTH} characters`);
    }
  }

  toString(): string {
    return this.value;
  }

  equals(other: TaskTitle): boolean {
    if (!other) return false;
    return this.value === other.value;
  }
}
