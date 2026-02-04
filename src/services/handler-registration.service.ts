import { Injectable, Inject, OnModuleInit, Logger, Type } from '@nestjs/common';
import { Application, EventSourcing } from 'hollywood-js';
import { HandlerDiscoveryService } from './handler-discovery.service';
import {
  HOLLYWOOD_OPTIONS,
  EVENT_HANDLER_METADATA,
} from '../constants';
import type { HollywoodModuleOptions, EventHandlerMetadata } from '../interfaces';

type ICommandHandler = Application.ICommandHandler;
type IQueryHandler = Application.IQueryHandler;
type EventBus = EventSourcing.EventBus;
type EventSubscriber = EventSourcing.EventSubscriber;

/**
 * Internal token for the App instance
 */
export const HOLLYWOOD_APP_INTERNAL = Symbol('HOLLYWOOD_APP_INTERNAL');

/**
 * Internal token for the EventBus instance
 */
export const HOLLYWOOD_EVENT_BUS = Symbol('HOLLYWOOD_EVENT_BUS');

/**
 * Service responsible for registering discovered handlers with Hollywood.
 *
 * This service bridges NestJS's dependency injection with Hollywood's CQRS infrastructure.
 * Handlers are instantiated by NestJS (allowing injection of NestJS services) and then
 * registered with Hollywood's buses.
 *
 * Handler discovery is done via NestJS DiscoveryService, which finds all providers
 * decorated with @CommandHandler, @QueryHandler, @EventHandler decorators.
 */
@Injectable()
export class HandlerRegistrationService implements OnModuleInit {
  private readonly logger = new Logger(HandlerRegistrationService.name);

  private app: Application.App | null = null;
  private eventBus: EventBus | null = null;
  private readonly commandHandlers = new Map<{ name: string }, ICommandHandler>();
  private readonly queryHandlers = new Map<{ name: string }, IQueryHandler>();

  constructor(
    private readonly discovery: HandlerDiscoveryService,
    @Inject(HOLLYWOOD_OPTIONS) private readonly options: HollywoodModuleOptions,
  ) {}

  async onModuleInit(): Promise<void> {
    this.discoverAndRegisterCommandHandlers();
    this.discoverAndRegisterQueryHandlers();
    this.buildApp();
    this.buildEventBus();
    this.discoverAndRegisterEventHandlers();

    this.logger.log('Hollywood handlers registered successfully');
  }

  /**
   * Get the Hollywood App instance.
   * Available after module initialization.
   */
  getApp(): Application.App {
    if (!this.app) {
      throw new Error(
        'Hollywood App is not initialized yet. ' +
        'Make sure to call this method after OnModuleInit.',
      );
    }
    return this.app;
  }

  /**
   * Get the EventBus instance.
   * Available after module initialization.
   */
  getEventBus(): EventBus {
    if (!this.eventBus) {
      throw new Error(
        'Hollywood EventBus is not initialized yet. ' +
        'Make sure to call this method after OnModuleInit.',
      );
    }
    return this.eventBus;
  }

  /**
   * Manually register a command handler instance.
   * This is called by forFeature() after handlers are instantiated.
   */
  registerCommandHandlerInstance(instance: ICommandHandler): void {
    const commandKey = this.getCommandKey(instance);
    this.commandHandlers.set(commandKey, instance);
    this.logger.debug(`Registered command handler: ${instance.constructor.name}`);

    // Rebuild app if already initialized
    if (this.app) {
      this.buildApp();
    }
  }

  /**
   * Manually register a query handler instance.
   * This is called by forFeature() after handlers are instantiated.
   */
  registerQueryHandlerInstance(instance: IQueryHandler): void {
    const queryKey = this.getCommandKey(instance);
    this.queryHandlers.set(queryKey, instance);
    this.logger.debug(`Registered query handler: ${instance.constructor.name}`);

    // Rebuild app if already initialized
    if (this.app) {
      this.buildApp();
    }
  }

  /**
   * Manually register an event handler instance.
   * This is called by forFeature() after handlers are instantiated.
   */
  registerEventHandlerInstance(instance: EventSubscriber, handlerClass: Type): void {
    if (!this.eventBus) {
      this.buildEventBus();
    }

    const metadata = Reflect.getMetadata(
      EVENT_HANDLER_METADATA,
      handlerClass,
    ) as EventHandlerMetadata;

    if (!metadata) {
      throw new Error(
        `Handler "${handlerClass.name}" is missing @EventHandler decorator metadata.`,
      );
    }

    if (metadata.listener) {
      this.eventBus!.addListener(instance);
      this.logger.debug(`Registered event listener: ${handlerClass.name}`);
    } else {
      metadata.events.forEach((eventClass) => {
        this.eventBus!.attach(eventClass, instance);
      });
      this.logger.debug(
        `Registered event handler: ${handlerClass.name} for events: ${metadata.eventNames.join(', ')}`,
      );
    }
  }

  private discoverAndRegisterCommandHandlers(): void {
    const handlers = this.discovery.discoverCommandHandlers();

    handlers.forEach(({ instance, metatype, metadata }) => {
      const commandKey = this.getCommandKey(instance);
      this.commandHandlers.set(commandKey, instance);
      this.logger.debug(`Discovered command handler: ${metatype.name} for ${metadata.command.name}`);
    });
  }

  private discoverAndRegisterQueryHandlers(): void {
    const handlers = this.discovery.discoverQueryHandlers();

    handlers.forEach(({ instance, metatype, metadata }) => {
      const queryKey = this.getCommandKey(instance);
      this.queryHandlers.set(queryKey, instance);
      this.logger.debug(`Discovered query handler: ${metatype.name} for ${metadata.query.name}`);
    });
  }

  private discoverAndRegisterEventHandlers(): void {
    const handlers = this.discovery.discoverEventHandlers();

    handlers.forEach(({ instance, metatype, metadata }) => {
      if (metadata.listener) {
        this.eventBus!.addListener(instance);
        this.logger.debug(`Discovered event listener: ${metatype.name}`);
      } else {
        metadata.events.forEach((eventClass) => {
          this.eventBus!.attach(eventClass, instance);
        });
        this.logger.debug(
          `Discovered event handler: ${metatype.name} for events: ${metadata.eventNames.join(', ')}`,
        );
      }
    });
  }

  private buildApp(): void {
    this.app = new Application.App(
      this.commandHandlers,
      this.queryHandlers,
      [], // Command middlewares - can be extended later
      [], // Query middlewares - can be extended later
    );
  }

  private buildEventBus(): void {
    if (!this.eventBus) {
      this.eventBus = new EventSourcing.EventBus();
    }
  }

  /**
   * Extract the command/query key from a handler instance.
   * Hollywood handlers have a .command property set by the @autowiring decorator
   * or our @CommandHandler/@QueryHandler decorators.
   */
  private getCommandKey(handler: ICommandHandler | IQueryHandler): { name: string } {
    const annotatedHandler = handler as { command?: { name: string } };

    if (!annotatedHandler.command?.name) {
      throw new Error(
        `Handler "${handler.constructor.name}" is missing the .command property. ` +
        `Make sure the handler is decorated with @CommandHandler or @QueryHandler.`,
      );
    }

    return annotatedHandler.command;
  }
}
