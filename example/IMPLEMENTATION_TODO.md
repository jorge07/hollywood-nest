# Implementation TODO

This document tracks what needs to be implemented to make this example runnable.

## Status: Example Complete, Core Library TODO

The example is fully implemented and demonstrates the desired API. Now the core library needs to be implemented to support it.

## Required Implementations (in order)

### 1. HollywoodService (High Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/hollywood.service.ts`

**Requirements:**
- [x] Define interface (documented in API_REQUIREMENTS.md)
- [ ] Implement `dispatch(command: ICommand): Promise<void>`
  - Delegate to Hollywood's CommandBus
  - Handle errors and propagate them
  - No return value
- [ ] Implement `query<T>(query: IQuery): Promise<IAppResponse<T>>`
  - Delegate to Hollywood's QueryBus
  - Return result directly
  - Type-safe with generics
- [ ] Make `@Injectable()` for NestJS DI
- [ ] Constructor should accept Hollywood App instance
- [ ] Add JSDoc comments

**Dependencies:**
- Hollywood's `CommandBus`
- Hollywood's `QueryBus`
- Hollywood's `App` instance

**Tests:**
- Unit test: dispatch delegates to CommandBus
- Unit test: query delegates to QueryBus
- Unit test: errors propagate correctly
- Integration test: works with real handlers

---

### 2. Handler Discovery Service (High Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/services/handler-discovery.service.ts`

**Requirements:**
- [ ] Method: `discoverCommandHandlers(handlers: Type[])`
  - Read `COMMAND_HANDLER_METADATA` from each class
  - Extract command class and handler ID
  - Validate metadata exists
  - Return structured list
- [ ] Method: `discoverQueryHandlers(handlers: Type[])`
  - Read `QUERY_HANDLER_METADATA` from each class
  - Extract query class and handler ID
  - Validate metadata exists
  - Return structured list
- [ ] Method: `discoverEventHandlers(handlers: Type[])`
  - Read `EVENT_HANDLER_METADATA` from each class
  - Extract event classes, bus name, listener flag
  - Validate metadata exists
  - Return structured list
- [ ] Method: `discoverSagas(sagas: Type[])`
  - Read `SAGA_METADATA` from each class
  - Extract saga ID
  - Validate metadata exists
  - Return structured list
- [ ] Error handling: Throw clear errors if decorator missing

**Dependencies:**
- Reflect metadata API
- Constants (metadata keys)
- Interfaces (metadata types)

**Tests:**
- Unit test: discovers command handler metadata
- Unit test: discovers query handler metadata
- Unit test: discovers event handler metadata
- Unit test: throws error if decorator missing
- Unit test: handles empty arrays

---

### 3. Handler Registration Service (High Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/services/handler-registration.service.ts`

**Requirements:**
- [ ] Method: `registerCommandHandlers(handlers, app, moduleRef)`
  - For each handler:
    - Get instance from NestJS DI (ModuleRef)
    - Register with Hollywood's CommandBus
    - Map command name to handler instance
- [ ] Method: `registerQueryHandlers(handlers, app, moduleRef)`
  - For each handler:
    - Get instance from NestJS DI
    - Register with Hollywood's QueryBus
    - Map query name to handler instance
- [ ] Method: `registerEventHandlers(handlers, app, moduleRef)`
  - For each handler:
    - Get instance from NestJS DI
    - Subscribe to EventBus
    - Pass event names from metadata
    - Support listener mode (all events)
- [ ] Method: `registerSagas(sagas, app, moduleRef)`
  - For each saga:
    - Get instance from NestJS DI
    - Register with Hollywood's SagaManager
- [ ] Bridge NestJS DI to Hollywood DI
  - Use ModuleRef to resolve instances
  - Handle scoped vs singleton providers

**Dependencies:**
- Hollywood's `App` instance
- NestJS's `ModuleRef`
- Handler Discovery Service
- Hollywood's CommandBus, QueryBus, EventBus

**Tests:**
- Unit test: registers command handler with bus
- Unit test: registers query handler with bus
- Unit test: subscribes event handler to bus
- Integration test: registered handlers are callable
- Integration test: NestJS dependencies are injected

---

### 4. HollywoodModule - forRoot() (High Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/hollywood.module.ts`

**Requirements:**
- [ ] Static method: `forRoot(options?: HollywoodModuleOptions): DynamicModule`
  - Create Hollywood Kernel
  - Initialize Hollywood App
  - Create module providers:
    - `HOLLYWOOD_OPTIONS` → options
    - `HOLLYWOOD_KERNEL` → kernel instance
    - `HOLLYWOOD_APP` → app instance
    - `HollywoodService` → service instance
  - Make module global if `options.global` is true (default)
  - Handle env-specific parameters (test vs prod)
  - Return DynamicModule structure
- [ ] Handle default options:
  - `env: process.env.NODE_ENV || 'development'`
  - `global: true`
  - `parameters: new Map()` if not provided

**Dependencies:**
- Hollywood's `Kernel`, `App`
- Interfaces: `HollywoodModuleOptions`
- Constants: injection tokens
- HollywoodService

**Tests:**
- Unit test: creates kernel with correct env
- Unit test: creates app instance
- Unit test: provides HollywoodService
- Unit test: respects global flag
- Integration test: module compiles in test app

---

### 5. HollywoodModule - forRootAsync() (Medium Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/hollywood.module.ts`

**Requirements:**
- [ ] Static method: `forRootAsync(options: HollywoodModuleAsyncOptions): DynamicModule`
  - Support `useFactory` with `inject` dependencies
  - Support `useClass` (factory class)
  - Support `useExisting` (existing provider)
  - Import specified modules
  - Async initialization of Hollywood Kernel/App
  - Return DynamicModule structure
- [ ] Create async provider for options
- [ ] Create async providers for kernel and app

**Dependencies:**
- Same as forRoot()
- ConfigService support (for useFactory examples)

**Tests:**
- Unit test: useFactory receives injected dependencies
- Unit test: async options are resolved before kernel creation
- Integration test: works with ConfigService
- Integration test: module compiles in test app

---

### 6. HollywoodModule - forFeature() (High Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/hollywood.module.ts`

**Requirements:**
- [ ] Static method: `forFeature(options: HollywoodFeatureOptions): DynamicModule`
  - Register command handlers as providers
  - Register query handlers as providers
  - Register event handlers as providers
  - Register sagas as providers
  - Include custom providers from options
  - Use Handler Discovery Service to extract metadata
  - Use Handler Registration Service to register with Hollywood
  - Return DynamicModule structure
- [ ] Use `onModuleInit` lifecycle hook
  - Discover handlers after module init
  - Register with Hollywood buses
  - Access ModuleRef for DI resolution
- [ ] Export registered handlers (for testing)

**Dependencies:**
- Handler Discovery Service
- Handler Registration Service
- ModuleRef
- Hollywood App instance (from forRoot)

**Tests:**
- Unit test: registers handlers as providers
- Unit test: includes custom providers
- Unit test: calls discovery and registration services
- Integration test: handlers are discoverable
- Integration test: handlers receive dependencies

---

### 7. Public API Index (Low Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/index.ts`

**Requirements:**
- [ ] Export `HollywoodModule`
- [ ] Export `HollywoodService`
- [ ] Export decorators:
  - `CommandHandler`
  - `QueryHandler`
  - `EventHandler`
  - `Saga`
- [ ] Export interfaces:
  - `HollywoodModuleOptions`
  - `HollywoodModuleAsyncOptions`
  - `HollywoodFeatureOptions`
  - Metadata interfaces
- [ ] Export constants:
  - Injection tokens
  - `SERVICES_ALIAS`
- [ ] Re-export useful Hollywood types:
  - `Application.ICommand`
  - `Application.ICommandHandler`
  - `Application.IQuery`
  - `Application.IQueryHandler`
  - `Application.IAppResponse`
  - `Domain.DomainEvent`
  - `Domain.AggregateRoot`
  - `Domain.EventSubscriber`

**Tests:**
- Unit test: all exports are accessible
- Integration test: example app can import everything needed

---

### 8. Module Integration Tests (Medium Priority)

**File:** `/Users/jorgearco/work/jorge07/hollywood-nestjs/src/__tests__/hollywood.module.integration.spec.ts`

**Requirements:**
- [ ] Test: forRoot() initializes Hollywood framework
- [ ] Test: forFeature() registers handlers
- [ ] Test: Command dispatch works end-to-end
- [ ] Test: Query execution works end-to-end
- [ ] Test: Events are published and received
- [ ] Test: Dependencies are injected correctly
- [ ] Test: Multiple feature modules work together
- [ ] Test: Global vs non-global module behavior

---

### 9. Example Integration (Final Step)

**Requirements:**
- [ ] Update example imports to use published API
- [ ] Add example to main library's package.json
- [ ] Verify example runs: `npm run start:dev`
- [ ] Verify all endpoints work:
  - POST /tasks
  - GET /tasks
  - GET /tasks/:id
  - PUT /tasks/:id/complete
- [ ] Verify events are logged
- [ ] Run example tests: `npm test`

---

## Implementation Order

Suggested order for maximum velocity:

1. **Phase 1: Core Services**
   - HollywoodService (needed by everything)
   - Handler Discovery Service (needed by registration)
   - Handler Registration Service (needed by module)

2. **Phase 2: Module Setup**
   - HollywoodModule.forRoot() (synchronous setup)
   - HollywoodModule.forFeature() (handler registration)

3. **Phase 3: Testing**
   - Integration tests for basic flow
   - Run example and verify

4. **Phase 4: Advanced Features**
   - HollywoodModule.forRootAsync() (async config)
   - Additional integration tests
   - Documentation updates

5. **Phase 5: Polish**
   - Public API index
   - Full test coverage
   - Example polish and documentation

## Testing Strategy

For each component:

1. **Unit Tests** (isolated)
   - Mock all dependencies
   - Test each method independently
   - Verify error handling

2. **Integration Tests** (semi-integrated)
   - Use Test.createTestingModule()
   - Test with real NestJS DI
   - Verify handler registration works

3. **E2E Tests** (fully integrated)
   - Use example app
   - Test HTTP endpoints
   - Verify full request/response cycle

## Success Criteria

The implementation is complete when:

- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] Example app starts without errors
- [ ] All example API endpoints work correctly
- [ ] Events are published and logged
- [ ] Example tests pass
- [ ] No TypeScript compilation errors
- [ ] Documentation is accurate
- [ ] API matches designs in API_REQUIREMENTS.md

## Notes

### Hollywood Integration Points

The library needs to interact with Hollywood at these points:

1. **Kernel Creation**
   ```typescript
   const kernel = new Framework.Kernel(
     env,
     parameters,
     testParameters,
   );
   ```

2. **App Initialization**
   ```typescript
   const app = await kernel.boot(moduleContext);
   ```

3. **Command Registration**
   ```typescript
   // Hollywood expects handlers to have .command.name property
   // Decorator already sets this up
   app.commandBus.register(commandName, handlerInstance);
   ```

4. **Query Registration**
   ```typescript
   app.queryBus.register(queryName, handlerInstance);
   ```

5. **Event Subscription**
   ```typescript
   app.eventBus.subscribe(eventNames, subscriberInstance);
   ```

### NestJS Integration Points

The library needs to interact with NestJS at these points:

1. **Module Definition**
   ```typescript
   @Module({
     imports: [...],
     providers: [...],
     exports: [...],
   })
   ```

2. **Dynamic Module**
   ```typescript
   return {
     module: HollywoodModule,
     global: options.global,
     providers: [...],
     exports: [...],
   };
   ```

3. **Dependency Injection**
   ```typescript
   constructor(
     @Inject(HOLLYWOOD_APP) private app: App,
     private moduleRef: ModuleRef,
   ) {}
   ```

4. **Instance Resolution**
   ```typescript
   const handler = this.moduleRef.get(HandlerClass, { strict: false });
   ```

5. **Lifecycle Hooks**
   ```typescript
   @Injectable()
   export class SomeService implements OnModuleInit {
     async onModuleInit() {
       // Register handlers here
     }
   }
   ```

## Questions to Resolve

1. **Event Bus Selection:** How to handle multiple event buses?
   - Single default bus for simplicity?
   - Multiple buses via options?
   - Recommendation: Default to single, support multiple via bus name

2. **Middleware Support:** Should we support Hollywood middleware?
   - Command/Query middleware for logging, validation, etc.
   - Recommendation: Yes, add to forRoot() options

3. **Saga Support:** Full saga implementation needed?
   - Sagas are more complex
   - Recommendation: Basic support, document advanced usage

4. **Error Handling:** How should handler errors be surfaced?
   - Throw and let NestJS handle?
   - Wrap in IAppError?
   - Recommendation: Throw exceptions, NestJS filters handle

5. **Type Safety:** How to improve query return type inference?
   - Generic parameters?
   - Phantom types?
   - Recommendation: Start simple, iterate based on feedback

## Resources

- Hollywood.js source: `/Users/jorgearco/work/jorge07/hollywood`
- NestJS DynamicModule guide: https://docs.nestjs.com/fundamentals/dynamic-modules
- NestJS Lifecycle events: https://docs.nestjs.com/fundamentals/lifecycle-events
- Reflect Metadata: https://rbuckton.github.io/reflect-metadata/
