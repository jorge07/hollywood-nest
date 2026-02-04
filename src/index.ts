// Main module
export { HollywoodModule } from './hollywood.module';

// Service
export { HollywoodService } from './hollywood.service';

// Decorators
export {
  CommandHandler,
  QueryHandler,
  EventHandler,
  Saga,
  type EventHandlerOptions,
} from './decorators';

// Interfaces
export type {
  HollywoodModuleOptions,
  HollywoodModuleAsyncOptions,
  HollywoodFeatureOptions,
  HollywoodOptionsFactory,
  CommandHandlerMetadata,
  QueryHandlerMetadata,
  EventHandlerMetadata,
  SagaMetadata,
} from './interfaces';

// Constants (for advanced users)
export {
  HOLLYWOOD_OPTIONS,
  HOLLYWOOD_KERNEL,
  HOLLYWOOD_APP,
  HOLLYWOOD_CONTAINER,
  COMMAND_HANDLER_METADATA,
  QUERY_HANDLER_METADATA,
  EVENT_HANDLER_METADATA,
  SAGA_METADATA,
  SERVICES_ALIAS,
} from './constants';

// Services (for advanced users)
export {
  HandlerDiscoveryService,
  HandlerRegistrationService,
  type DiscoveredHandler,
} from './services';

// Re-export commonly used Hollywood types for convenience
export { Application, Domain, EventSourcing, Framework } from 'hollywood-js';
