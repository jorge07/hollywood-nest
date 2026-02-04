import { Injectable, Inject, Optional } from '@nestjs/common';
import { Application, EventSourcing } from 'hollywood-js';
import { HandlerRegistrationService } from './services/handler-registration.service';

type ICommand = Application.ICommand;
type IQuery = Application.IQuery;
type IAppResponse = { data: unknown };
type IAppError = { error: boolean; message: string };
type EventBus = EventSourcing.EventBus;

/**
 * HollywoodService - The main facade for interacting with Hollywood.js in NestJS.
 *
 * This service provides a clean, NestJS-friendly interface to Hollywood's CQRS infrastructure.
 * It should be injected directly into your controllers and services.
 *
 * @example
 * ```typescript
 * @Controller('tasks')
 * export class TasksController {
 *   constructor(private readonly hollywood: HollywoodService) {}
 *
 *   @Post()
 *   async createTask(@Body() dto: CreateTaskDTO) {
 *     await this.hollywood.dispatch(new CreateTaskCommand(dto.title));
 *     return { message: 'Task created' };
 *   }
 *
 *   @Get(':id')
 *   async getTask(@Param('id') id: string) {
 *     const result = await this.hollywood.query(new GetTaskByIdQuery(id));
 *     return result.data;
 *   }
 * }
 * ```
 */
@Injectable()
export class HollywoodService {
  constructor(
    @Optional()
    private readonly registrationService?: HandlerRegistrationService,
  ) {}

  /**
   * Dispatch a command to its registered handler.
   *
   * Commands represent intentions to perform write operations.
   * They do not return data - if the command succeeds, nothing is returned.
   * If the command fails, an error is thrown.
   *
   * @param command - The command to dispatch
   * @throws Error if the command handler fails or no handler is registered
   *
   * @example
   * ```typescript
   * await this.hollywood.dispatch(new CreateUserCommand(userId, email));
   * ```
   */
  async dispatch(command: ICommand): Promise<void> {
    const app = this.getApp();
    await app.handle(command);
  }

  /**
   * Execute a query and return its result.
   *
   * Queries represent requests for data. They return an IAppResponse
   * containing the data, or an error object if the query fails.
   *
   * @param query - The query to execute
   * @returns Promise resolving to IAppResponse with data or error
   *
   * @example
   * ```typescript
   * const result = await this.hollywood.query(new GetUserByIdQuery(userId));
   * if ('error' in result && result.error) {
   *   throw new NotFoundException(result.message);
   * }
   * return result.data;
   * ```
   *
   * @example
   * // With type parameter for better typing
   * const result = await this.hollywood.query<UserDTO>(new GetUserByIdQuery(userId));
   * ```
   */
  async query<T = unknown>(query: IQuery): Promise<IAppResponse & { data: T } | IAppError | null> {
    const app = this.getApp();
    const response = await app.ask(query);
    return response as (IAppResponse & { data: T }) | IAppError | null;
  }

  /**
   * Get the EventBus for publishing domain events.
   *
   * This is an advanced API - most event handling should be done through
   * @EventHandler decorated classes. Use this method only when you need
   * direct access to the event bus (e.g., for publishing events manually).
   *
   * @returns The Hollywood EventBus instance
   *
   * @example
   * ```typescript
   * const eventBus = this.hollywood.eventBus;
   * await eventBus.publish(domainMessage);
   * ```
   */
  get eventBus(): EventBus {
    return this.getEventBus();
  }

  private getApp(): Application.App {
    if (!this.registrationService) {
      throw new Error(
        'HollywoodService is not properly configured. ' +
        'Make sure HollywoodModule.forRoot() is imported in your root module.',
      );
    }
    return this.registrationService.getApp();
  }

  private getEventBus(): EventBus {
    if (!this.registrationService) {
      throw new Error(
        'HollywoodService is not properly configured. ' +
        'Make sure HollywoodModule.forRoot() is imported in your root module.',
      );
    }
    return this.registrationService.getEventBus();
  }
}
