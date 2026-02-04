import type { ModuleMetadata, Type, Provider, InjectionToken } from '@nestjs/common';
import type { Framework } from 'hollywood-js';

/**
 * Options for HollywoodModule.forRoot()
 */
export interface HollywoodModuleOptions {
  /**
   * Environment name (e.g., 'development', 'production', 'test')
   * @default process.env.NODE_ENV || 'development'
   */
  env?: string;

  /**
   * Parameters map for Hollywood kernel
   */
  parameters?: Map<string, unknown>;

  /**
   * Test parameters that override regular parameters when env is 'test'
   */
  testParameters?: Map<string, unknown>;

  /**
   * Hollywood ModuleContext for service registration
   * If not provided, a minimal context will be created
   */
  moduleContext?: Framework.ModuleContext;

  /**
   * Whether to make the module global (available everywhere without importing)
   * @default true
   */
  global?: boolean;
}

/**
 * Factory interface for async options
 */
export interface HollywoodOptionsFactory {
  createHollywoodOptions(): Promise<HollywoodModuleOptions> | HollywoodModuleOptions;
}

/**
 * Options for HollywoodModule.forRootAsync()
 */
export interface HollywoodModuleAsyncOptions extends Pick<ModuleMetadata, 'imports'> {
  /**
   * Whether to make the module global
   * @default true
   */
  global?: boolean;

  /**
   * Factory function to create options
   */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  useFactory?: (...args: any[]) => Promise<HollywoodModuleOptions> | HollywoodModuleOptions;

  /**
   * Dependencies to inject into useFactory
   */
  inject?: InjectionToken[];

  /**
   * Class that implements HollywoodOptionsFactory
   */
  useClass?: Type<HollywoodOptionsFactory>;

  /**
   * Existing provider to use for options
   */
  useExisting?: Type<HollywoodOptionsFactory>;

  /**
   * Extra providers to register
   */
  extraProviders?: Provider[];
}

/**
 * Options for HollywoodModule.forFeature()
 */
export interface HollywoodFeatureOptions {
  /**
   * Command handler classes to register
   */
  commands?: Type[];

  /**
   * Query handler classes to register
   */
  queries?: Type[];

  /**
   * Event handler/subscriber classes to register
   */
  events?: Type[];

  /**
   * Saga classes to register
   */
  sagas?: Type[];

  /**
   * Additional providers for this feature module
   */
  providers?: Provider[];
}

/**
 * Metadata stored by @CommandHandler decorator
 */
export interface CommandHandlerMetadata {
  command: Type;
  id: string;
}

/**
 * Metadata stored by @QueryHandler decorator
 */
export interface QueryHandlerMetadata {
  query: Type;
  id: string;
}

/**
 * Metadata stored by @EventHandler decorator
 */
export interface EventHandlerMetadata {
  events: Type[];
  eventNames: string[];
  bus: string;
  listener: boolean;
  id: string;
}

/**
 * Metadata stored by @Saga decorator
 */
export interface SagaMetadata {
  id: string;
}
