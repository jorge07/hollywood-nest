import { Domain } from 'hollywood-js';
import { TaskId } from './task-id.value-object';
import { TaskTitle } from './task-title.value-object';
import { TaskDescription } from './task-description.value-object';
import { TaskStatus } from './task-status.value-object';
import { TaskCreated } from './events/task-created.event';
import { TaskCompleted } from './events/task-completed.event';

/**
 * Task - Aggregate Root
 *
 * Protects invariants:
 * - A task must have a valid title
 * - A completed task cannot be marked complete again
 * - Task identity is immutable
 *
 * The aggregate is the smallest boundary that protects business invariants.
 * All modifications go through the aggregate root methods.
 *
 * Note: This is a simplified aggregate that doesn't use event sourcing.
 * For production use with event sourcing, extend EventSourcedAggregateRoot
 * and use raise() with proper event handlers.
 */
export class Task {
  private constructor(
    private readonly id: TaskId,
    private title: TaskTitle,
    private description: TaskDescription,
    private status: TaskStatus,
    private readonly createdAt: Date,
    private completedAt?: Date,
    private domainEvents: Array<{ type: string; event: Domain.DomainEvent }> = [],
  ) {}

  /**
   * Factory method - Create a new task
   * Records TaskCreated domain event
   */
  static create(title: string, description: string): Task {
    const id = TaskId.generate();
    const taskTitle = TaskTitle.fromString(title);
    const taskDescription = TaskDescription.fromString(description);
    const status = TaskStatus.pending();
    const createdAt = new Date();

    const task = new Task(id, taskTitle, taskDescription, status, createdAt);

    // Record domain event
    task.record(
      new TaskCreated(id.toString(), title, description, createdAt),
    );

    return task;
  }

  /**
   * Reconstitution method - Rebuild from persistence
   * Used by repository when loading existing tasks
   */
  static reconstitute(
    id: string,
    title: string,
    description: string,
    status: string,
    createdAt: Date,
    completedAt?: Date,
  ): Task {
    const taskId = TaskId.fromString(id);
    const taskTitle = TaskTitle.fromString(title);
    const taskDescription = TaskDescription.fromString(description);
    const taskStatus = status === 'COMPLETED' ? TaskStatus.completed() : TaskStatus.pending();

    return new Task(taskId, taskTitle, taskDescription, taskStatus, createdAt, completedAt);
  }

  /**
   * Complete the task
   * Protects invariant: Cannot complete an already completed task
   * Records TaskCompleted domain event
   */
  complete(): void {
    if (this.status.isCompleted()) {
      throw new Error('Task is already completed');
    }

    this.status = TaskStatus.completed();
    this.completedAt = new Date();

    // Record domain event
    this.record(new TaskCompleted(this.id.toString(), this.completedAt));
  }

  /**
   * Record a domain event for later publication
   */
  private record(event: Domain.DomainEvent): void {
    this.domainEvents.push({ type: event.constructor.name, event });
  }

  /**
   * Pull and clear all recorded domain events
   */
  pullDomainEvents(): Array<{ type: string; event: Domain.DomainEvent }> {
    const events = [...this.domainEvents];
    this.domainEvents = [];
    return events;
  }

  // Getters for read access
  getId(): TaskId {
    return this.id;
  }

  getTitle(): TaskTitle {
    return this.title;
  }

  getDescription(): TaskDescription {
    return this.description;
  }

  getStatus(): TaskStatus {
    return this.status;
  }

  getCreatedAt(): Date {
    return this.createdAt;
  }

  getCompletedAt(): Date | undefined {
    return this.completedAt;
  }

  isCompleted(): boolean {
    return this.status.isCompleted();
  }

  /**
   * Convert to plain object for persistence/serialization
   */
  toSnapshot(): {
    id: string;
    title: string;
    description: string;
    status: string;
    createdAt: Date;
    completedAt?: Date;
  } {
    return {
      id: this.id.toString(),
      title: this.title.toString(),
      description: this.description.toString(),
      status: this.status.toString(),
      createdAt: this.createdAt,
      completedAt: this.completedAt,
    };
  }
}
