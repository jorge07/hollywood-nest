# @hollywood-js/nestjs Example Application

This example demonstrates how to integrate Hollywood.js (CQRS/Event Sourcing framework) with NestJS using the `@hollywood-js/nestjs` library.

## Domain: Task Management

A simple task management bounded context showcasing:
- Command handlers for write operations
- Query handlers for read operations
- Domain events for state changes
- Event subscribers for cross-cutting concerns
- Proper DDD patterns with aggregates and value objects

## Project Structure

```
src/
├── app.module.ts                    # Root module with HollywoodModule.forRoot()
├── main.ts                          # Application entry point
└── tasks/
    ├── tasks.module.ts              # Feature module with forFeature()
    ├── domain/                      # Domain layer (pure business logic)
    │   ├── task.aggregate.ts        # Task aggregate root
    │   ├── task-id.value-object.ts
    │   ├── task-title.value-object.ts
    │   ├── task-description.value-object.ts
    │   ├── task-status.value-object.ts
    │   └── events/
    │       ├── task-created.event.ts
    │       └── task-completed.event.ts
    ├── application/                 # Application layer (use cases)
    │   ├── commands/
    │   │   ├── create-task.command.ts
    │   │   ├── create-task.handler.ts
    │   │   ├── complete-task.command.ts
    │   │   └── complete-task.handler.ts
    │   ├── queries/
    │   │   ├── get-task-by-id.query.ts
    │   │   ├── get-task-by-id.handler.ts
    │   │   ├── list-tasks.query.ts
    │   │   └── list-tasks.handler.ts
    │   └── event-handlers/
    │       └── task-event-logger.ts
    ├── infrastructure/              # Infrastructure layer (persistence)
    │   ├── task.repository.ts
    │   └── in-memory-task.repository.ts
    └── api/                         # Presentation layer (REST)
        └── tasks.controller.ts
```

## Key Patterns Demonstrated

### 1. Value Objects for Domain Primitives

```typescript
// TaskTitle protects invariants: non-empty, max 200 chars
export class TaskTitle {
  private static readonly MAX_LENGTH = 200;

  private constructor(private readonly value: string) {
    this.validate(value);
  }

  static fromString(value: string): TaskTitle {
    return new TaskTitle(value);
  }

  // ... validation and behavior
}
```

**Benefits:**
- Eliminates primitive obsession
- Encapsulates validation logic
- Type-safe domain concepts
- Immutable by design

### 2. Aggregate Root for Consistency Boundaries

```typescript
export class Task extends Domain.AggregateRoot {
  static create(title: string, description: string): Task {
    // Factory method creates aggregate and raises event
    const task = new Task(/* ... */);
    task.record(new TaskCreated(/* ... */));
    return task;
  }

  complete(): void {
    // Guards invariants
    if (this.status.isCompleted()) {
      throw new Error('Task is already completed');
    }

    this.status = TaskStatus.completed();
    this.record(new TaskCompleted(/* ... */));
  }
}
```

**Benefits:**
- Protects business invariants
- Single source of truth for state changes
- Emits domain events for eventual consistency
- Clear transaction boundaries

### 3. Command Handlers for Write Operations

```typescript
@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler implements Application.ICommandHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(command: CreateTaskCommand): Promise<void> {
    const task = Task.create(command.title, command.description);
    await this.taskRepository.save(task);
    // Events published automatically by framework
  }
}
```

**Benefits:**
- Single responsibility per handler
- Testable in isolation
- Injectable dependencies via NestJS DI
- Decorator-based registration

### 4. Query Handlers for Read Operations

```typescript
@QueryHandler(GetTaskByIdQuery)
export class GetTaskByIdHandler implements Application.IQueryHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(query: GetTaskByIdQuery): Promise<Application.IAppResponse> {
    const task = await this.taskRepository.findById(query.taskId);
    return { data: task.toSnapshot() };
  }
}
```

**Benefits:**
- CQRS separation of reads and writes
- Optimized for query use cases
- Returns DTOs, not domain objects
- Hollywood's response format

### 5. Event Subscribers for Side Effects

```typescript
@EventHandler([TaskCreated, TaskCompleted])
export class TaskEventLogger extends Domain.EventSubscriber {
  constructor() {
    super();
    this.registerHandler(TaskCreated, this.onTaskCreated.bind(this));
    this.registerHandler(TaskCompleted, this.onTaskCompleted.bind(this));
  }

  private async onTaskCreated(event: TaskCreated): Promise<void> {
    console.log('[TaskEventLogger] Task created:', event);
  }
}
```

**Benefits:**
- Eventual consistency across aggregates
- Decoupled side effects
- Can have multiple subscribers per event
- Supports read model projections

### 6. Thin Controllers with Hollywood Service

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

**Benefits:**
- Controller only translates HTTP to domain concepts
- Business logic stays in handlers
- Easy to test
- Consistent API surface

## Module Registration

### Root Module

```typescript
@Module({
  imports: [
    HollywoodModule.forRoot({
      env: process.env.NODE_ENV || 'development',
      global: true, // Make HollywoodService available everywhere
    }),
    TasksModule,
  ],
})
export class AppModule {}
```

### Feature Module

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
})
export class TasksModule {}
```

## API Endpoints

Once the application is running:

```bash
# Create a task
curl -X POST http://localhost:3000/tasks \
  -H "Content-Type: application/json" \
  -d '{"title": "Buy groceries", "description": "Milk, eggs, bread"}'

# List all tasks
curl http://localhost:3000/tasks

# Get a specific task
curl http://localhost:3000/tasks/{task-id}

# Complete a task
curl -X PUT http://localhost:3000/tasks/{task-id}/complete
```

## Running the Example

```bash
# Install dependencies
npm install

# Build
npm run build

# Start in development mode
npm run start:dev

# Start production build
npm run start
```

## Testing Strategy

This example follows the testing pyramid with domain emphasis:

### Unit Tests (Foundation)
- Test value object validation and equality
- Test aggregate invariants and state transitions
- Test command/query handlers in isolation
- Use descriptive test names: `should_reject_empty_task_title`

### Integration Tests (Verification)
- Test handler registration and discovery
- Test event publishing and subscription
- Test repository persistence

**Test Design Principles:**
- Arrange-Act-Assert structure
- One logical assertion per test
- No mocking of domain objects
- Mock only infrastructure

## API Design Discoveries

While building this example, the following API requirements were identified:

### 1. HollywoodService Interface

**Required Methods:**
```typescript
class HollywoodService {
  // Dispatch commands (write operations)
  dispatch(command: ICommand): Promise<void>;

  // Execute queries (read operations)
  query<T>(query: IQuery): Promise<IAppResponse<T>>;
}
```

**Rationale:**
- `dispatch` is clear CQRS terminology
- `query` provides symmetry
- Type-safe with proper generics
- Simple, focused API

### 2. HollywoodModule.forRoot() Options

**Required Configuration:**
```typescript
interface HollywoodModuleOptions {
  env?: string;                    // Environment name
  parameters?: Map<string, unknown>; // Hollywood kernel parameters
  moduleContext?: Framework.ModuleContext; // Custom service registration
  global?: boolean;                 // Make services globally available (default: true)
}
```

**Alternative: Async Configuration**
```typescript
HollywoodModule.forRootAsync({
  useFactory: async (configService: ConfigService) => ({
    env: configService.get('NODE_ENV'),
    parameters: new Map([...]),
  }),
  inject: [ConfigService],
})
```

### 3. HollywoodModule.forFeature() Options

**Required Configuration:**
```typescript
interface HollywoodFeatureOptions {
  commands?: Type[];   // Command handler classes
  queries?: Type[];    // Query handler classes
  events?: Type[];     // Event subscriber classes
  sagas?: Type[];      // Saga classes
  providers?: Provider[]; // Additional NestJS providers
}
```

**Rationale:**
- Explicit registration prevents surprises
- Integrates with NestJS DI
- Supports custom providers (repositories, etc.)
- Clear separation of concerns

### 4. Handler Registration Flow

**Expected Behavior:**
1. Decorators (`@CommandHandler`, `@QueryHandler`, `@EventHandler`) mark classes
2. `forFeature()` receives handler classes
3. Module discovers metadata from decorators
4. Handlers are registered with Hollywood's command/query buses
5. Handlers are made injectable in NestJS DI

### 5. Error Handling

**Expected Behavior:**
- Handler errors should bubble up to controller
- Hollywood should not swallow exceptions
- Controllers handle HTTP-specific concerns
- Domain validation errors should be meaningful

## Next Steps

To make this example runnable, the following need to be implemented:

1. **HollywoodModule** (`src/hollywood.module.ts`)
   - `forRoot()` static method
   - `forRootAsync()` static method
   - `forFeature()` static method
   - Kernel initialization
   - Service provider registration

2. **HollywoodService** (`src/hollywood.service.ts`)
   - `dispatch(command)` method
   - `query(query)` method
   - Wraps Hollywood's CommandBus and QueryBus

3. **Handler Discovery Service** (`src/services/handler-discovery.service.ts`)
   - Scan classes for decorator metadata
   - Extract handler information
   - Support for commands, queries, events, sagas

4. **Handler Registration Service** (`src/services/handler-registration.service.ts`)
   - Register handlers with Hollywood kernel
   - Bridge NestJS DI with Hollywood's DI
   - Event bus subscription

5. **Public API** (`src/index.ts`)
   - Export all public interfaces
   - Re-export Hollywood types for convenience

## Design Notes

### Why Value Objects?

Value objects eliminate primitive obsession and encapsulate validation:

```typescript
// BAD: Primitive obsession
function createTask(title: string) {
  if (!title || title.length > 200) {
    throw new Error('Invalid title');
  }
  // Validation duplicated everywhere title is used
}

// GOOD: Value object
function createTask(title: TaskTitle) {
  // Title is already validated
  // Type system prevents invalid titles
}
```

### Why Small Aggregates?

Aggregates should be as small as possible while still protecting invariants:

- **Task** protects: "completed task cannot be completed again"
- Task does NOT include: assignments, comments, attachments
- Those would be separate aggregates with their own consistency boundaries
- Domain events coordinate across aggregates

### Why Separate Command and Query Handlers?

CQRS separates write and read concerns:

- **Commands:** Mutate state, protect invariants, raise events
- **Queries:** Read state, optimized for display, no side effects
- Different scaling requirements
- Different data models (write: normalized, read: denormalized)

### Why Event Subscribers?

Events enable eventual consistency:

- Aggregates remain small and focused
- Side effects are decoupled
- Read models can be updated asynchronously
- Easy to add new projections without changing aggregates

## License

This example is part of the @hollywood-js/nestjs project and follows the same license.
