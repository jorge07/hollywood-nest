import { Injectable } from '@nestjs/common';
import { Task } from '../domain/task.aggregate';
import { TaskRepository } from './task.repository';

/**
 * InMemoryTaskRepository - In-memory implementation
 *
 * Simple in-memory repository for demonstration purposes.
 * In production, this would be replaced with a real persistence implementation
 * (TypeORM, Prisma, etc.)
 */
@Injectable()
export class InMemoryTaskRepository extends TaskRepository {
  private tasks: Map<string, Task> = new Map();

  async save(task: Task): Promise<void> {
    const snapshot = task.toSnapshot();
    this.tasks.set(snapshot.id, task);
  }

  async findById(id: string): Promise<Task | null> {
    return this.tasks.get(id) || null;
  }

  async findAll(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }

  // Test helper - not part of repository interface
  async clear(): Promise<void> {
    this.tasks.clear();
  }
}
