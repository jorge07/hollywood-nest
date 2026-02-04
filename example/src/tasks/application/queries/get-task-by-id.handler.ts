import { Application } from 'hollywood-js';
import { QueryHandler } from '../../../../../dist/decorators';
import { GetTaskByIdQuery } from './get-task-by-id.query';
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
  data: TaskDTO;
  meta: unknown[];
}

interface AppError {
  message: string;
  code: number;
}

/**
 * GetTaskByIdHandler - Query Handler
 *
 * Handles the GetTaskById query by fetching the task from the repository
 * and returning it as a DTO.
 *
 * Query handlers should return data in a format suitable for the client,
 * not domain objects directly.
 */
@QueryHandler(GetTaskByIdQuery)
export class GetTaskByIdHandler implements Application.IQueryHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(query: GetTaskByIdQuery): Promise<AppResponse | AppError> {
    const task = await this.taskRepository.findById(query.taskId);

    if (!task) {
      return {
        message: `Task with id ${query.taskId} not found`,
        code: 404,
      };
    }

    const snapshot = task.toSnapshot();
    const taskDTO: TaskDTO = {
      id: snapshot.id,
      title: snapshot.title,
      description: snapshot.description,
      status: snapshot.status,
      createdAt: snapshot.createdAt.toISOString(),
      completedAt: snapshot.completedAt?.toISOString(),
    };

    return {
      data: taskDTO,
      meta: [],
    };
  }
}
