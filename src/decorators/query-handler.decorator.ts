import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { QUERY_HANDLER_METADATA } from '../constants';
import type { QueryHandlerMetadata } from '../interfaces';
import type { Application } from 'hollywood-js';

type IQuery = Application.IQuery;

/**
 * Decorator that marks a class as a query handler for Hollywood.js.
 *
 * The decorated class must implement IQueryHandler interface from Hollywood.js.
 * This decorator automatically makes the class injectable in NestJS DI
 * and sets up the required metadata for Hollywood's query bus.
 *
 * @param query - The query class this handler processes
 *
 * @example
 * ```typescript
 * @QueryHandler(GetUserByIdQuery)
 * export class GetUserByIdHandler implements IQueryHandler {
 *   constructor(private readonly userReadModel: UserReadModel) {}
 *
 *   async handle(query: GetUserByIdQuery): Promise<IAppResponse> {
 *     const user = await this.userReadModel.findById(query.id);
 *     return { data: user };
 *   }
 * }
 * ```
 */
export function QueryHandler<T extends IQuery>(
  query: new (...args: unknown[]) => T
): ClassDecorator {
  return (target: object) => {
    // Make injectable in NestJS DI
    Injectable()(target as new (...args: unknown[]) => unknown);

    // Store metadata for NestJS discovery
    const metadata: QueryHandlerMetadata = {
      query: query as unknown as new (...args: unknown[]) => unknown,
      id: randomUUID(),
    };
    Reflect.defineMetadata(QUERY_HANDLER_METADATA, metadata, target);

    // Set up Hollywood's expected .command property on the prototype
    // Hollywood uses the same .command.name pattern for both commands and queries
    Object.defineProperty((target as { prototype: object }).prototype, 'command', {
      value: { name: query.name },
      writable: false,
      configurable: false,
      enumerable: true,
    });
  };
}
