import { Task } from '../domain/task.aggregate';

/**
 * TaskRepository - Repository Interface
 *
 * Abstract persistence concerns from domain logic.
 * Repository pattern provides collection-like interface for aggregates.
 */
export abstract class TaskRepository {
  abstract save(task: Task): Promise<void>;
  abstract findById(id: string): Promise<Task | null>;
  abstract findAll(): Promise<Task[]>;
}
