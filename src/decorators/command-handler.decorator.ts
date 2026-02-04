import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { COMMAND_HANDLER_METADATA } from '../constants';
import type { CommandHandlerMetadata } from '../interfaces';
import type { Application } from 'hollywood-js';

type ICommand = Application.ICommand;

/**
 * Decorator that marks a class as a command handler for Hollywood.js.
 *
 * The decorated class must implement ICommandHandler interface from Hollywood.js.
 * This decorator automatically makes the class injectable in NestJS DI
 * and sets up the required metadata for Hollywood's command bus.
 *
 * @param command - The command class this handler processes
 *
 * @example
 * ```typescript
 * @CommandHandler(CreateUserCommand)
 * export class CreateUserHandler implements ICommandHandler {
 *   constructor(private readonly userRepo: UserRepository) {}
 *
 *   async handle(command: CreateUserCommand): Promise<void> {
 *     const user = User.create(command.id, command.email);
 *     await this.userRepo.save(user);
 *   }
 * }
 * ```
 */
export function CommandHandler<T extends ICommand>(
  command: new (...args: unknown[]) => T
): ClassDecorator {
  return (target: object) => {
    // Make injectable in NestJS DI
    Injectable()(target as new (...args: unknown[]) => unknown);

    // Store metadata for NestJS discovery
    const metadata: CommandHandlerMetadata = {
      command: command as unknown as new (...args: unknown[]) => unknown,
      id: randomUUID(),
    };
    Reflect.defineMetadata(COMMAND_HANDLER_METADATA, metadata, target);

    // Set up Hollywood's expected .command property on the prototype
    // Hollywood's AppBuilder/CommandHandlerResolver expects handler.command.name
    Object.defineProperty((target as { prototype: object }).prototype, 'command', {
      value: { name: command.name },
      writable: false,
      configurable: false,
      enumerable: true,
    });
  };
}
