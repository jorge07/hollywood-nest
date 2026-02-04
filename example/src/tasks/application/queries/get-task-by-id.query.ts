import { Application } from 'hollywood-js';

/**
 * GetTaskById - Query
 *
 * Represents a request to fetch a single task by its ID.
 * Queries are read-only and return data without side effects.
 */
export class GetTaskByIdQuery implements Application.IQuery {
  constructor(public readonly taskId: string) {}
}
