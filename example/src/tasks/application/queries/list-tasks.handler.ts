import { Application } from 'hollywood-js';
import { QueryHandler } from '../../../../../dist/decorators';
import { ListTasksQuery } from './list-tasks.query';
import { TaskRepository } from '../../infrastructure/task.repository';

interface TaskDTO {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  completedAt?: string;
}

interface AppResponse {
  data: TaskDTO[];
  meta: unknown[];
}

/**
 * ListTasksHandler - Query Handler
 *
 * Handles the ListTasks query by fetching all tasks from the repository.
 */
@QueryHandler(ListTasksQuery)
export class ListTasksHandler implements Application.IQueryHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(_query: ListTasksQuery): Promise<AppResponse> {
    const tasks = await this.taskRepository.findAll();

    const taskDTOs: TaskDTO[] = tasks.map((task) => {
      const snapshot = task.toSnapshot();
      return {
        id: snapshot.id,
        title: snapshot.title,
        description: snapshot.description,
        status: snapshot.status,
        createdAt: snapshot.createdAt.toISOString(),
        completedAt: snapshot.completedAt?.toISOString(),
      };
    });

    return {
      data: taskDTOs,
      meta: [],
    };
  }
}
