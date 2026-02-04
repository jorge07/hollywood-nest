# API Requirements Discovered from Example

This document captures the API design requirements discovered while building the Task Management example. These findings will guide the implementation of the missing components.

## 1. HollywoodService API

### Required Interface

```typescript
@Injectable()
export class HollywoodService {
  /**
   * Dispatch a command to its registered handler
   * Commands perform write operations and have no return value
   *
   * @param command - The command to dispatch
   * @throws Error if handler execution fails
   */
  async dispatch(command: Application.ICommand): Promise<void>;

  /**
   * Execute a query and return its result
   * Queries perform read operations and return data
   *
   * @param query - The query to execute
   * @returns Promise resolving to IAppResponse with data or error
   */
  async query<T = unknown>(query: Application.IQuery): Promise<Application.IAppResponse<T>>;
}
```

### Design Rationale

**Method Names:**
- `dispatch(command)` - Clear CQRS terminology, indicates fire-and-forget
- `query(query)` - Symmetric with dispatch, indicates data retrieval

**Alternatives Considered:**
- `execute()` - Too generic, doesn't distinguish commands from queries
- `send()` - Less clear than dispatch
- `ask()` - Quirky, less professional than query

**Return Types:**
- Commands return `Promise<void>` - write operations have no return value
- Queries return `Promise<IAppResponse>` - Hollywood's response format with data or error
- Errors should bubble up as exceptions for easier handling in controllers

### Usage Example

```typescript
@Controller('tasks')
export class TasksController {
  constructor(private readonly hollywood: HollywoodService) {}

  @Post()
  async createTask(@Body() dto: CreateTaskDTO) {
    const command = new CreateTaskCommand(dto.title, dto.description);
    await this.hollywood.dispatch(command);
    return { message: 'Task created successfully' };
  }

  @Get(':id')
  async getTaskById(@Param('id') id: string) {
    const query = new GetTaskByIdQuery(id);
    const result = await this.hollywood.query(query);
    return result.data;
  }
}
```

## 2. HollywoodModule.forRoot() API

### Required Interface

```typescript
export interface HollywoodModuleOptions {
  /**
   * Environment name (e.g., 'development', 'production', 'test')
   * @default process.env.NODE_ENV || 'development'
   */
  env?: string;

  /**
   * Parameters map for Hollywood kernel
   * Used for configuration like database connections, API keys, etc.
   */
  parameters?: Map<string, unknown>;

  /**
   * Test parameters that override regular parameters when env is 'test'
   * Useful for test-specific configuration
   */
  testParameters?: Map<string, unknown>;

  /**
   * Hollywood ModuleContext for custom service registration
   * If not provided, a minimal context will be created
   */
  moduleContext?: Framework.ModuleContext;

  /**
   * Whether to make the module global (available everywhere without importing)
   * @default true
   */
  global?: boolean;
}
```

### Synchronous Registration

```typescript
@Module({
  imports: [
    HollywoodModule.forRoot({
      env: process.env.NODE_ENV || 'development',
      global: true,
      parameters: new Map([
        ['app.name', 'Task Management API'],
        ['app.version', '1.0.0'],
      ]),
    }),
  ],
})
export class AppModule {}
```

### Asynchronous Registration

```typescript
export interface HollywoodModuleAsyncOptions {
  /**
   * Whether to make the module global
   * @default true
   */
  global?: boolean;

  /**
   * Factory function to create options
   */
  useFactory?: (...args: unknown[]) => Promise<HollywoodModuleOptions> | HollywoodModuleOptions;

  /**
   * Dependencies to inject into useFactory
   */
  inject?: unknown[];

  /**
   * Import other modules needed for factory
   */
  imports?: ModuleMetadata['imports'];
}
```

```typescript
@Module({
  imports: [
    HollywoodModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        env: configService.get('NODE_ENV'),
        parameters: new Map([
          ['database.url', configService.get('DATABASE_URL')],
          ['event_bus.connection', configService.get('EVENT_BUS_URL')],
        ]),
      }),
      inject: [ConfigService],
    }),
  ],
})
export class AppModule {}
```

### Design Rationale

**Global by Default:**
- Most applications want Hollywood services available everywhere
- Reduces boilerplate imports
- Can be disabled if needed

**Parameters Map:**
- Flexible key-value configuration
- Matches Hollywood's existing parameter system
- Type-safe with TypeScript

**Test Parameters:**
- Clean separation of test vs production config
- No need for complex conditional logic
- Hollywood kernel automatically selects based on env

## 3. HollywoodModule.forFeature() API

### Required Interface

```typescript
export interface HollywoodFeatureOptions {
  /**
   * Command handler classes to register
   * Classes must be decorated with @CommandHandler
   */
  commands?: Type[];

  /**
   * Query handler classes to register
   * Classes must be decorated with @QueryHandler
   */
  queries?: Type[];

  /**
   * Event handler/subscriber classes to register
   * Classes must be decorated with @EventHandler
   */
  events?: Type[];

  /**
   * Saga classes to register
   * Classes must be decorated with @Saga
   */
  sagas?: Type[];

  /**
   * Additional providers for this feature module
   * Useful for repositories, services, etc.
   */
  providers?: Provider[];
}
```

### Usage Example

```typescript
@Module({
  imports: [
    HollywoodModule.forFeature({
      commands: [CreateTaskHandler, CompleteTaskHandler],
      queries: [GetTaskByIdHandler, ListTasksHandler],
      events: [TaskEventLogger],
      providers: [
        {
          provide: TaskRepository,
          useClass: InMemoryTaskRepository,
        },
      ],
    }),
  ],
  controllers: [TasksController],
  exports: [TaskRepository],
})
export class TasksModule {}
```

### Design Rationale

**Explicit Registration:**
- Clear visibility of what's registered
- No magic auto-discovery that might miss files
- Easy to see dependencies at module level
- Prevents accidental handler registration

**Separate Arrays:**
- Type safety per handler type
- Clear intent (command vs query vs event)
- Easy to validate correct decorators
- Better error messages

**Providers Array:**
- Follows NestJS conventions
- Integrates with existing DI system
- Supports all provider syntaxes (useClass, useValue, useFactory, etc.)

**Alternative Considered: Auto-discovery**
```typescript
// NOT RECOMMENDED
HollywoodModule.forFeature({
  scan: './tasks/**/*.handler.ts', // Too magical, error-prone
})
```

Why explicit is better:
- Webpack/bundlers may not preserve file structure
- Easier to debug registration issues
- No hidden dependencies
- Better tree-shaking

## 4. Handler Registration Flow

### Expected Behavior

1. **Decorator Phase** (already implemented)
   ```typescript
   @CommandHandler(CreateTaskCommand)
   export class CreateTaskHandler { }
   ```
   - Decorator stores metadata using `Reflect.defineMetadata`
   - Metadata includes command class, handler ID, etc.
   - Decorator makes class `@Injectable()` for NestJS DI

2. **Module Registration Phase** (needs implementation)
   ```typescript
   HollywoodModule.forFeature({
     commands: [CreateTaskHandler],
   })
   ```
   - Module receives handler class references
   - Discovery service extracts metadata from each class
   - Validates handlers have correct decorators
   - Throws error if decorator missing

3. **Hollywood Registration Phase** (needs implementation)
   - Handler classes are registered as NestJS providers
   - Handler instances are created by NestJS DI
   - Handler instances are registered with Hollywood's buses:
     - Commands → CommandBus
     - Queries → QueryBus
     - Events → EventBus (as subscribers)
   - NestJS DI resolves handler dependencies (repositories, etc.)

4. **Execution Phase**
   ```typescript
   await this.hollywood.dispatch(command);
   ```
   - HollywoodService forwards to appropriate bus
   - Hollywood resolves handler from its registry
   - Handler executes with NestJS-injected dependencies
   - Events are published automatically

### Bridge Between NestJS and Hollywood DI

**Challenge:** Hollywood has its own DI container, NestJS has its own.

**Solution:** Adapter pattern
```typescript
class NestJsHandlerResolver {
  constructor(private moduleRef: ModuleRef) {}

  resolve(HandlerClass: Type): ICommandHandler | IQueryHandler {
    // Get instance from NestJS DI
    return this.moduleRef.get(HandlerClass, { strict: false });
  }
}
```

Hollywood's buses can accept custom resolver:
```typescript
commandBus.register(
  CreateTaskCommand.name,
  () => nestJsResolver.resolve(CreateTaskHandler)
);
```

## 5. Error Handling Strategy

### Domain Validation Errors

```typescript
// In aggregate or value object
if (!title || title.trim().length === 0) {
  throw new Error('Task title cannot be empty');
}
```

**Flow:**
1. Validation fails in domain layer
2. Error propagates through handler
3. HollywoodService re-throws
4. Controller catches and returns HTTP error

```typescript
@Post()
async createTask(@Body() dto: CreateTaskDTO) {
  try {
    await this.hollywood.dispatch(command);
    return { message: 'Task created successfully' };
  } catch (error) {
    throw new HttpException(
      error.message,
      HttpStatus.BAD_REQUEST,
    );
  }
}
```

### Not Found Errors

```typescript
// In query handler
const task = await this.repository.findById(query.taskId);
if (!task) {
  return {
    error: true,
    message: `Task with id ${query.taskId} not found`,
  };
}
```

**Flow:**
1. Query handler returns error response
2. Controller checks for error field
3. Throws appropriate HTTP exception

```typescript
@Get(':id')
async getTaskById(@Param('id') id: string) {
  const result = await this.hollywood.query(query);
  if ('error' in result && result.error) {
    throw new HttpException(result.message, HttpStatus.NOT_FOUND);
  }
  return result.data;
}
```

### System Errors

- Database connection failures
- External API errors
- Unexpected exceptions

**Flow:**
1. Error propagates to controller
2. NestJS global exception filter handles
3. Returns 500 Internal Server Error

## 6. Event Publication Flow

### Expected Behavior

1. **Event Recording** (already working with Hollywood)
   ```typescript
   complete(): void {
     this.status = TaskStatus.completed();
     this.record(new TaskCompleted(this.id.toString()));
   }
   ```

2. **Event Publishing** (needs Hollywood integration)
   - After command handler saves aggregate
   - Hollywood automatically pulls domain events
   - Events are published to EventBus
   - Subscribers are notified asynchronously

3. **Event Subscription** (needs implementation)
   ```typescript
   @EventHandler([TaskCreated, TaskCompleted])
   export class TaskEventLogger extends EventSubscriber { }
   ```
   - Handler registered with EventBus
   - Receives events matching registered types
   - Multiple subscribers per event supported
   - Errors in subscribers don't fail commands

### Event Bus Configuration

**Question:** Should we support multiple event buses?

```typescript
@EventHandler([TaskCreated], { bus: 'analytics' })
export class AnalyticsProjector { }

@EventHandler([TaskCreated], { bus: 'default' })
export class TaskReadModelProjector { }
```

**Answer:** Yes, but default to single bus for simplicity.
- Most apps need one bus
- Advanced apps can configure multiple
- Bus identifier maps to Hollywood service ID

## 7. Testing Support

### Test Module Setup

```typescript
describe('TasksController', () => {
  let controller: TasksController;
  let hollywood: HollywoodService;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [
        HollywoodModule.forRoot({
          env: 'test',
          global: true,
        }),
        HollywoodModule.forFeature({
          commands: [CreateTaskHandler],
          queries: [GetTaskByIdHandler],
          providers: [
            {
              provide: TaskRepository,
              useClass: InMemoryTaskRepository,
            },
          ],
        }),
      ],
      controllers: [TasksController],
    }).compile();

    controller = module.get(TasksController);
    hollywood = module.get(HollywoodService);
  });

  it('should create task', async () => {
    const dto = { title: 'Test', description: 'Test desc' };
    await controller.createTask(dto);
    // assertions...
  });
});
```

### Test Utilities Needed

```typescript
// Get repository to verify state
const repository = module.get(TaskRepository);
await repository.clear(); // Reset between tests

// Access Hollywood internals for advanced testing
const commandBus = module.get(HOLLYWOOD_COMMAND_BUS);
```

## 8. Type Safety Considerations

### Command/Query Type Inference

**Current (explicit):**
```typescript
const result = await this.hollywood.query(new GetTaskByIdQuery(id));
// result type: IAppResponse<unknown>
```

**Desired (type-safe):**
```typescript
const result = await this.hollywood.query(new GetTaskByIdQuery(id));
// result type: IAppResponse<TaskDTO>
```

**Challenge:** TypeScript can't infer return type from query instance.

**Possible Solutions:**

1. **Generic parameter (explicit typing):**
   ```typescript
   const result = await this.hollywood.query<TaskDTO>(query);
   ```

2. **Type-safe wrapper:**
   ```typescript
   interface TypedQuery<T> extends IQuery {
     _returnType?: T; // phantom type
   }
   ```

3. **Accept trade-off:**
   - Keep simple API
   - Controllers cast as needed
   - Tests verify types

**Recommendation:** Start simple (option 3), add generics later if needed.

## 9. Performance Considerations

### Handler Caching

- Handler instances should be singletons
- Resolved once from NestJS DI
- Cached in Hollywood's registry
- No lookup overhead per command

### Event Bus Async

- Events published asynchronously
- Command handler doesn't wait for subscribers
- Subscribers can fail without failing command
- Consider adding retry/dead letter queue later

### Query Optimization

- Queries can use read-optimized data stores
- No domain object reconstitution needed
- Direct database queries OK
- Consider caching for hot queries

## 10. Migration Path

For existing Hollywood apps migrating to NestJS:

### Step 1: Install and Initialize
```typescript
@Module({
  imports: [
    HollywoodModule.forRoot({
      moduleContext: existingContext, // Reuse existing Hollywood setup
      global: true,
    }),
  ],
})
```

### Step 2: Gradual Handler Migration
```typescript
// Old: Direct Hollywood registration
kernel.register(CreateTaskHandler);

// New: NestJS + decorators
@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler { }
```

### Step 3: Replace Direct Bus Calls
```typescript
// Old: Direct bus injection
constructor(@Inject('hollywood.commandBus') private bus: CommandBus) { }
await this.bus.dispatch(command);

// New: HollywoodService
constructor(private hollywood: HollywoodService) { }
await this.hollywood.dispatch(command);
```

## Summary

The example has revealed a clean, focused API that:
1. Follows CQRS terminology (dispatch/query)
2. Integrates naturally with NestJS (decorators, DI, modules)
3. Maintains Hollywood's event-driven patterns
4. Provides explicit control over registration
5. Supports both simple and advanced use cases

Next steps: Implement HollywoodModule, HollywoodService, and discovery/registration services following these requirements.
