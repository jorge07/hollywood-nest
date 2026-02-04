import {
  Module,
  DynamicModule,
  Global,
  Provider,
  Type,
  OnModuleInit,
  Inject,
} from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { HOLLYWOOD_OPTIONS } from './constants';
import { HollywoodService } from './hollywood.service';
import { HandlerDiscoveryService } from './services/handler-discovery.service';
import { HandlerRegistrationService } from './services/handler-registration.service';
import type {
  HollywoodModuleOptions,
  HollywoodModuleAsyncOptions,
  HollywoodFeatureOptions,
  HollywoodOptionsFactory,
} from './interfaces';

/**
 * HollywoodModule - NestJS integration module for Hollywood.js.
 *
 * This module provides the bridge between NestJS and Hollywood's CQRS/Event Sourcing
 * infrastructure. It handles handler discovery, registration, and provides the
 * HollywoodService for command and query dispatching.
 *
 * @example
 * ```typescript
 * // Root module - initialize Hollywood
 * @Module({
 *   imports: [
 *     HollywoodModule.forRoot({
 *       env: process.env.NODE_ENV,
 *       global: true,
 *     }),
 *   ],
 * })
 * export class AppModule {}
 *
 * // Feature module - register handlers
 * @Module({
 *   imports: [
 *     HollywoodModule.forFeature({
 *       commands: [CreateTaskHandler, CompleteTaskHandler],
 *       queries: [GetTaskByIdHandler, ListTasksHandler],
 *       events: [TaskEventLogger],
 *     }),
 *   ],
 *   controllers: [TasksController],
 * })
 * export class TasksModule {}
 * ```
 */
@Module({})
export class HollywoodModule {
  /**
   * Configure the Hollywood module for the root application module.
   *
   * This should be called once in your AppModule to initialize Hollywood.
   * By default, the module is global, making HollywoodService available
   * throughout your application without additional imports.
   *
   * @param options - Configuration options for Hollywood
   * @returns DynamicModule configuration
   *
   * @example
   * ```typescript
   * HollywoodModule.forRoot({
   *   env: 'production',
   *   parameters: new Map([
   *     ['db.url', process.env.DATABASE_URL],
   *   ]),
   * })
   * ```
   */
  static forRoot(options: HollywoodModuleOptions = {}): DynamicModule {
    const isGlobal = options.global !== false;

    const providers: Provider[] = [
      {
        provide: HOLLYWOOD_OPTIONS,
        useValue: {
          env: options.env ?? process.env.NODE_ENV ?? 'development',
          parameters: options.parameters ?? new Map(),
          testParameters: options.testParameters ?? new Map(),
          moduleContext: options.moduleContext,
          global: isGlobal,
        } satisfies HollywoodModuleOptions,
      },
      HandlerDiscoveryService,
      HandlerRegistrationService,
      HollywoodService,
    ];

    const module: DynamicModule = {
      module: HollywoodModule,
      imports: [DiscoveryModule],
      providers,
      exports: [HollywoodService, HandlerRegistrationService],
    };

    if (isGlobal) {
      return {
        ...module,
        global: true,
      };
    }

    return module;
  }

  /**
   * Configure the Hollywood module asynchronously.
   *
   * Use this when you need to load configuration from external sources
   * like ConfigService, environment variables, or async operations.
   *
   * @param options - Async configuration options
   * @returns DynamicModule configuration
   *
   * @example
   * ```typescript
   * HollywoodModule.forRootAsync({
   *   imports: [ConfigModule],
   *   useFactory: async (config: ConfigService) => ({
   *     env: config.get('NODE_ENV'),
   *     parameters: new Map([
   *       ['db.url', config.get('DATABASE_URL')],
   *     ]),
   *   }),
   *   inject: [ConfigService],
   * })
   * ```
   */
  static forRootAsync(options: HollywoodModuleAsyncOptions): DynamicModule {
    const isGlobal = options.global !== false;

    const asyncProviders = this.createAsyncProviders(options);

    const providers: Provider[] = [
      ...asyncProviders,
      HandlerDiscoveryService,
      HandlerRegistrationService,
      HollywoodService,
      ...(options.extraProviders ?? []),
    ];

    const module: DynamicModule = {
      module: HollywoodModule,
      imports: [DiscoveryModule, ...(options.imports ?? [])],
      providers,
      exports: [HollywoodService, HandlerRegistrationService],
    };

    if (isGlobal) {
      return {
        ...module,
        global: true,
      };
    }

    return module;
  }

  /**
   * Register handlers for a feature module.
   *
   * Use this in your feature modules to register command handlers,
   * query handlers, event handlers, and sagas.
   *
   * @param options - Feature module options with handlers to register
   * @returns DynamicModule configuration
   *
   * @example
   * ```typescript
   * HollywoodModule.forFeature({
   *   commands: [CreateTaskHandler, CompleteTaskHandler],
   *   queries: [GetTaskByIdHandler, ListTasksHandler],
   *   events: [TaskProjector, TaskEventLogger],
   *   sagas: [OrderFulfillmentSaga],
   *   providers: [
   *     { provide: TaskRepository, useClass: PostgresTaskRepository },
   *   ],
   * })
   * ```
   */
  static forFeature(options: HollywoodFeatureOptions = {}): DynamicModule {
    // Collect all handler classes
    const handlers: Type[] = [
      ...(options.commands ?? []),
      ...(options.queries ?? []),
      ...(options.events ?? []),
      ...(options.sagas ?? []),
    ];

    // Add all handlers and custom providers
    // Handlers will be discovered via DiscoveryService during onModuleInit
    const providers: Provider[] = [
      ...handlers,
      ...(options.providers ?? []),
    ];

    return {
      module: HollywoodModule,
      providers,
      exports: handlers,
    };
  }

  private static createAsyncProviders(
    options: HollywoodModuleAsyncOptions,
  ): Provider[] {
    if (options.useFactory) {
      return [
        {
          provide: HOLLYWOOD_OPTIONS,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          useFactory: async (...args: any[]) => {
            const config = await options.useFactory!(...args);
            return {
              env: config.env ?? process.env.NODE_ENV ?? 'development',
              parameters: config.parameters ?? new Map(),
              testParameters: config.testParameters ?? new Map(),
              moduleContext: config.moduleContext,
              global: options.global !== false,
            } satisfies HollywoodModuleOptions;
          },
          inject: options.inject ?? [],
        },
      ];
    }

    if (options.useClass) {
      return [
        {
          provide: options.useClass,
          useClass: options.useClass,
        },
        {
          provide: HOLLYWOOD_OPTIONS,
          useFactory: async (factory: HollywoodOptionsFactory) => {
            const config = await factory.createHollywoodOptions();
            return {
              env: config.env ?? process.env.NODE_ENV ?? 'development',
              parameters: config.parameters ?? new Map(),
              testParameters: config.testParameters ?? new Map(),
              moduleContext: config.moduleContext,
              global: options.global !== false,
            } satisfies HollywoodModuleOptions;
          },
          inject: [options.useClass],
        },
      ];
    }

    if (options.useExisting) {
      return [
        {
          provide: HOLLYWOOD_OPTIONS,
          useFactory: async (factory: HollywoodOptionsFactory) => {
            const config = await factory.createHollywoodOptions();
            return {
              env: config.env ?? process.env.NODE_ENV ?? 'development',
              parameters: config.parameters ?? new Map(),
              testParameters: config.testParameters ?? new Map(),
              moduleContext: config.moduleContext,
              global: options.global !== false,
            } satisfies HollywoodModuleOptions;
          },
          inject: [options.useExisting],
        },
      ];
    }

    throw new Error(
      'Invalid HollywoodModuleAsyncOptions: must provide useFactory, useClass, or useExisting',
    );
  }
}
