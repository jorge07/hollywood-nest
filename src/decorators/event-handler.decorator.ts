import { Injectable } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { EVENT_HANDLER_METADATA, SERVICES_ALIAS } from '../constants';
import type { EventHandlerMetadata } from '../interfaces';
import type { Domain } from 'hollywood-js';

type DomainEvent = Domain.DomainEvent;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type DomainEventConstructor = new (...args: any[]) => DomainEvent;

/**
 * Options for the @EventHandler decorator
 */
export interface EventHandlerOptions {
  /**
   * The event bus service identifier to attach to.
   * @default 'hollywood.infrastructure.eventBus.default'
   */
  bus?: string;

  /**
   * If true, the handler will receive ALL events (acts as a listener).
   * If false (default), the handler only receives the specified events.
   */
  listener?: boolean;
}

/**
 * Decorator that marks a class as an event handler/subscriber for Hollywood.js.
 *
 * The decorated class should extend EventSubscriber from Hollywood.js.
 * This decorator automatically makes the class injectable in NestJS DI
 * and registers the handler with Hollywood's event bus.
 *
 * @param events - Array of domain event classes this handler processes
 * @param options - Optional configuration for the event handler
 *
 * @example
 * ```typescript
 * @EventHandler([UserCreated, UserUpdated])
 * export class UserProjector extends EventSubscriber {
 *   constructor(private readonly readModel: UserReadModel) {
 *     super();
 *     this.registerHandler(UserCreated, this.onUserCreated.bind(this));
 *     this.registerHandler(UserUpdated, this.onUserUpdated.bind(this));
 *   }
 *
 *   private async onUserCreated(event: UserCreated): Promise<void> {
 *     await this.readModel.create(event.userId, event.email);
 *   }
 *
 *   private async onUserUpdated(event: UserUpdated): Promise<void> {
 *     await this.readModel.update(event.userId, event.changes);
 *   }
 * }
 * ```
 *
 * @example
 * // Global event listener that receives all events
 * @EventHandler([], { listener: true })
 * export class EventLogger extends EventSubscriber {
 *   async on(message: DomainMessage): Promise<void> {
 *     console.log('Event:', message.eventType, message.event);
 *   }
 * }
 */
export function EventHandler(
  events: DomainEventConstructor[],
  options?: EventHandlerOptions
): ClassDecorator {
  return (target: object) => {
    // Make injectable in NestJS DI
    Injectable()(target as new (...args: unknown[]) => unknown);

    // Store metadata for NestJS discovery
    const metadata: EventHandlerMetadata = {
      events: events as unknown as (new (...args: unknown[]) => unknown)[],
      eventNames: events.map((e) => e.name),
      bus: options?.bus ?? SERVICES_ALIAS.DEFAULT_EVENT_BUS,
      listener: options?.listener ?? false,
      id: randomUUID(),
    };
    Reflect.defineMetadata(EVENT_HANDLER_METADATA, metadata, target);
  };
}
