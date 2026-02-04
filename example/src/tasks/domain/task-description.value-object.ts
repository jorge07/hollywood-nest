/**
 * TaskDescription - Value Object representing task description
 *
 * Protects invariants:
 * - Description is optional (can be empty)
 * - Description must not exceed 1000 characters if provided
 */
export class TaskDescription {
  private static readonly MAX_LENGTH = 1000;

  private constructor(private readonly value: string) {
    this.validate(value);
  }

  static fromString(value: string): TaskDescription {
    return new TaskDescription(value || '');
  }

  static empty(): TaskDescription {
    return new TaskDescription('');
  }

  private validate(value: string): void {
    if (value && value.length > TaskDescription.MAX_LENGTH) {
      throw new Error(`Task description cannot exceed ${TaskDescription.MAX_LENGTH} characters`);
    }
  }

  toString(): string {
    return this.value;
  }

  isEmpty(): boolean {
    return this.value.length === 0;
  }

  equals(other: TaskDescription): boolean {
    if (!other) return false;
    return this.value === other.value;
  }
}
