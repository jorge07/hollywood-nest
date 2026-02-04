import { Injectable, Type } from '@nestjs/common';
import { DiscoveryService } from '@nestjs/core';
import { InstanceWrapper } from '@nestjs/core/injector/instance-wrapper';
import {
  COMMAND_HANDLER_METADATA,
  QUERY_HANDLER_METADATA,
  EVENT_HANDLER_METADATA,
  SAGA_METADATA,
} from '../constants';
import type {
  CommandHandlerMetadata,
  QueryHandlerMetadata,
  EventHandlerMetadata,
  SagaMetadata,
} from '../interfaces';
import type { Application, EventSourcing } from 'hollywood-js';

type ICommandHandler = Application.ICommandHandler;
type IQueryHandler = Application.IQueryHandler;
type EventSubscriber = EventSourcing.EventSubscriber;

export interface DiscoveredHandler<TInstance, TMetadata> {
  instance: TInstance;
  metatype: Type;
  metadata: TMetadata;
}

/**
 * Service responsible for discovering decorated handlers in the NestJS application.
 *
 * Uses NestJS DiscoveryService to find all providers decorated with
 * @CommandHandler, @QueryHandler, @EventHandler, or @Saga decorators.
 */
@Injectable()
export class HandlerDiscoveryService {
  constructor(private readonly discoveryService: DiscoveryService) {}

  /**
   * Discovers all command handlers decorated with @CommandHandler
   */
  discoverCommandHandlers(): DiscoveredHandler<ICommandHandler, CommandHandlerMetadata>[] {
    return this.discoverByMetadataKey<ICommandHandler, CommandHandlerMetadata>(
      COMMAND_HANDLER_METADATA,
    );
  }

  /**
   * Discovers all query handlers decorated with @QueryHandler
   */
  discoverQueryHandlers(): DiscoveredHandler<IQueryHandler, QueryHandlerMetadata>[] {
    return this.discoverByMetadataKey<IQueryHandler, QueryHandlerMetadata>(
      QUERY_HANDLER_METADATA,
    );
  }

  /**
   * Discovers all event handlers decorated with @EventHandler
   */
  discoverEventHandlers(): DiscoveredHandler<EventSubscriber, EventHandlerMetadata>[] {
    return this.discoverByMetadataKey<EventSubscriber, EventHandlerMetadata>(
      EVENT_HANDLER_METADATA,
    );
  }

  /**
   * Discovers all sagas decorated with @Saga
   */
  discoverSagas(): DiscoveredHandler<unknown, SagaMetadata>[] {
    return this.discoverByMetadataKey<unknown, SagaMetadata>(SAGA_METADATA);
  }

  /**
   * Generic discovery method that finds providers with specific metadata key
   */
  private discoverByMetadataKey<TInstance, TMetadata>(
    metadataKey: symbol,
  ): DiscoveredHandler<TInstance, TMetadata>[] {
    const providers = this.discoveryService.getProviders();

    return providers
      .filter((wrapper: InstanceWrapper) => {
        if (!wrapper.metatype || !wrapper.instance) {
          return false;
        }
        const metadata = Reflect.getMetadata(metadataKey, wrapper.metatype);
        return metadata !== undefined;
      })
      .map((wrapper: InstanceWrapper) => ({
        instance: wrapper.instance as TInstance,
        metatype: wrapper.metatype as Type,
        metadata: Reflect.getMetadata(metadataKey, wrapper.metatype) as TMetadata,
      }));
  }

  /**
   * Validates that a class has the expected decorator
   * Throws an error if the decorator is missing
   */
  validateHandlerDecorator(
    handlerClass: Type,
    expectedMetadataKey: symbol,
    decoratorName: string,
  ): void {
    const metadata = Reflect.getMetadata(expectedMetadataKey, handlerClass);
    if (!metadata) {
      throw new Error(
        `Handler class "${handlerClass.name}" is missing the @${decoratorName} decorator. ` +
        `Make sure to decorate your handler with @${decoratorName}(YourMessageClass).`,
      );
    }
  }
}
