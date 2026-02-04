# Quick Start Guide

Get up and running with @hollywood-js/nestjs in 5 minutes.

## Installation

```bash
npm install @hollywood-js/nestjs hollywood-js @nestjs/common @nestjs/core reflect-metadata
```

## Basic Setup

### 1. Root Module

```typescript
// app.module.ts
import { Module } from '@nestjs/common';
import { HollywoodModule } from '@hollywood-js/nestjs';

@Module({
  imports: [
    HollywoodModule.forRoot({
      env: process.env.NODE_ENV || 'development',
      global: true, // Makes HollywoodService available everywhere
    }),
    // Your feature modules here
  ],
})
export class AppModule {}
```

### 2. Create a Command

```typescript
// create-task.command.ts
import { Application } from 'hollywood-js';

export class CreateTaskCommand implements Application.ICommand {
  constructor(
    public readonly title: string,
    public readonly description: string,
  ) {}
}
```

### 3. Create a Command Handler

```typescript
// create-task.handler.ts
import { Application } from 'hollywood-js';
import { CommandHandler } from '@hollywood-js/nestjs';

@CommandHandler(CreateTaskCommand)
export class CreateTaskHandler implements Application.ICommandHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(command: CreateTaskCommand): Promise<void> {
    const task = Task.create(command.title, command.description);
    await this.taskRepository.save(task);
  }
}
```

### 4. Register Handler in Feature Module

```typescript
// tasks.module.ts
import { Module } from '@nestjs/common';
import { HollywoodModule } from '@hollywood-js/nestjs';

@Module({
  imports: [
    HollywoodModule.forFeature({
      commands: [CreateTaskHandler],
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

### 5. Use in Controller

```typescript
// tasks.controller.ts
import { Controller, Post, Body } from '@nestjs/common';
import { HollywoodService } from '@hollywood-js/nestjs';

@Controller('tasks')
export class TasksController {
  constructor(private readonly hollywood: HollywoodService) {}

  @Post()
  async createTask(@Body() dto: CreateTaskDTO) {
    const command = new CreateTaskCommand(dto.title, dto.description);
    await this.hollywood.dispatch(command);
    return { message: 'Task created successfully' };
  }
}
```

## Queries

### Create a Query

```typescript
// get-task-by-id.query.ts
import { Application } from 'hollywood-js';

export class GetTaskByIdQuery implements Application.IQuery {
  constructor(public readonly taskId: string) {}
}
```

### Create a Query Handler

```typescript
// get-task-by-id.handler.ts
import { Application } from 'hollywood-js';
import { QueryHandler } from '@hollywood-js/nestjs';

@QueryHandler(GetTaskByIdQuery)
export class GetTaskByIdHandler implements Application.IQueryHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(query: GetTaskByIdQuery): Promise<Application.IAppResponse> {
    const task = await this.taskRepository.findById(query.taskId);

    if (!task) {
      return {
        error: true,
        message: `Task with id ${query.taskId} not found`,
      };
    }

    return {
      data: task.toDTO(),
    };
  }
}
```

### Use in Controller

```typescript
@Get(':id')
async getTaskById(@Param('id') id: string) {
  const query = new GetTaskByIdQuery(id);
  const result = await this.hollywood.query(query);

  if ('error' in result && result.error) {
    throw new HttpException(result.message, HttpStatus.NOT_FOUND);
  }

  return result.data;
}
```

## Events

### Create a Domain Event

```typescript
// task-created.event.ts
import { Domain } from 'hollywood-js';

export class TaskCreated extends Domain.DomainEvent {
  constructor(
    public readonly taskId: string,
    public readonly title: string,
    public readonly occurredOn: Date = new Date(),
  ) {
    super();
  }

  toPrimitives(): Record<string, unknown> {
    return {
      taskId: this.taskId,
      title: this.title,
      occurredOn: this.occurredOn.toISOString(),
    };
  }

  static fromPrimitives(data: Record<string, unknown>): TaskCreated {
    return new TaskCreated(
      data.taskId as string,
      data.title as string,
      new Date(data.occurredOn as string),
    );
  }
}
```

### Raise Event from Aggregate

```typescript
// task.aggregate.ts
import { Domain } from 'hollywood-js';

export class Task extends Domain.AggregateRoot {
  static create(title: string, description: string): Task {
    const task = new Task(/* ... */);

    // Record domain event
    task.record(
      new TaskCreated(
        task.getId().toString(),
        title,
        new Date(),
      ),
    );

    return task;
  }
}
```

### Subscribe to Events

```typescript
// task-event-logger.ts
import { Domain } from 'hollywood-js';
import { EventHandler } from '@hollywood-js/nestjs';

@EventHandler([TaskCreated])
export class TaskEventLogger extends Domain.EventSubscriber {
  constructor() {
    super();
    this.registerHandler(TaskCreated, this.onTaskCreated.bind(this));
  }

  private async onTaskCreated(event: TaskCreated): Promise<void> {
    console.log('[TaskEventLogger] Task created:', event.taskId);
  }
}
```

### Register Event Handler

```typescript
HollywoodModule.forFeature({
  events: [TaskEventLogger],
})
```

## Value Objects

Eliminate primitive obsession with value objects:

```typescript
// task-title.value-object.ts
export class TaskTitle {
  private static readonly MAX_LENGTH = 200;

  private constructor(private readonly value: string) {
    if (!value || value.trim().length === 0) {
      throw new Error('Task title cannot be empty');
    }
    if (value.length > TaskTitle.MAX_LENGTH) {
      throw new Error(`Task title cannot exceed ${TaskTitle.MAX_LENGTH} characters`);
    }
  }

  static fromString(value: string): TaskTitle {
    return new TaskTitle(value);
  }

  toString(): string {
    return this.value;
  }

  equals(other: TaskTitle): boolean {
    return this.value === other.value;
  }
}
```

Use in aggregate:

```typescript
export class Task extends Domain.AggregateRoot {
  private constructor(
    private readonly id: TaskId,
    private title: TaskTitle, // Not string!
  ) {
    super();
  }

  static create(title: string, description: string): Task {
    const taskTitle = TaskTitle.fromString(title); // Validation happens here
    // ...
  }
}
```

## Testing

### Unit Test: Value Object

```typescript
describe('TaskTitle Value Object', () => {
  it('should_reject_empty_title', () => {
    expect(() => TaskTitle.fromString('')).toThrow('Task title cannot be empty');
  });

  it('should_accept_valid_title', () => {
    const title = TaskTitle.fromString('Buy groceries');
    expect(title.toString()).toBe('Buy groceries');
  });
});
```

### Unit Test: Aggregate

```typescript
describe('Task Aggregate', () => {
  it('should_raise_task_created_event', () => {
    const task = Task.create('Buy groceries', 'Milk, eggs, bread');
    const events = task.pullDomainEvents();

    expect(events).toHaveLength(1);
    expect(events[0]).toBeInstanceOf(TaskCreated);
  });

  it('should_prevent_completing_already_completed_task', () => {
    const task = Task.create('Buy groceries', 'Milk, eggs, bread');
    task.complete();

    expect(() => task.complete()).toThrow('Task is already completed');
  });
});
```

### Integration Test: Handler

```typescript
describe('CreateTaskHandler', () => {
  let handler: CreateTaskHandler;
  let repository: InMemoryTaskRepository;

  beforeEach(() => {
    repository = new InMemoryTaskRepository();
    handler = new CreateTaskHandler(repository);
  });

  it('should_create_and_save_task', async () => {
    const command = new CreateTaskCommand('Buy groceries', 'Milk, eggs, bread');
    await handler.handle(command);

    const tasks = await repository.findAll();
    expect(tasks).toHaveLength(1);
  });
});
```

### Integration Test: NestJS Module

```typescript
import { Test } from '@nestjs/testing';

describe('TasksController', () => {
  let controller: TasksController;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      imports: [
        HollywoodModule.forRoot({ env: 'test' }),
        HollywoodModule.forFeature({
          commands: [CreateTaskHandler],
          providers: [
            { provide: TaskRepository, useClass: InMemoryTaskRepository },
          ],
        }),
      ],
      controllers: [TasksController],
    }).compile();

    controller = module.get(TasksController);
  });

  it('should create task', async () => {
    const dto = { title: 'Test', description: 'Test desc' };
    const result = await controller.createTask(dto);
    expect(result.message).toBe('Task created successfully');
  });
});
```

## Advanced: Async Configuration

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

## Common Patterns

### Repository Pattern

```typescript
// repository interface
export abstract class TaskRepository {
  abstract save(task: Task): Promise<void>;
  abstract findById(id: string): Promise<Task | null>;
  abstract findAll(): Promise<Task[]>;
}

// in-memory implementation
@Injectable()
export class InMemoryTaskRepository extends TaskRepository {
  private tasks: Map<string, Task> = new Map();

  async save(task: Task): Promise<void> {
    this.tasks.set(task.getId().toString(), task);
  }

  async findById(id: string): Promise<Task | null> {
    return this.tasks.get(id) || null;
  }

  async findAll(): Promise<Task[]> {
    return Array.from(this.tasks.values());
  }
}
```

### Error Handling in Controllers

```typescript
@Post()
async createTask(@Body() dto: CreateTaskDTO) {
  try {
    const command = new CreateTaskCommand(dto.title, dto.description);
    await this.hollywood.dispatch(command);
    return { message: 'Task created successfully' };
  } catch (error) {
    throw new HttpException(
      error instanceof Error ? error.message : 'Failed to create task',
      HttpStatus.BAD_REQUEST,
    );
  }
}
```

### Query Error Handling

```typescript
@Get(':id')
async getTaskById(@Param('id') id: string) {
  const query = new GetTaskByIdQuery(id);
  const result = await this.hollywood.query(query);

  if ('error' in result && result.error) {
    throw new HttpException(
      result.message || 'Task not found',
      HttpStatus.NOT_FOUND,
    );
  }

  return result.data;
}
```

## Best Practices

1. **Keep aggregates small** - Only protect true invariants
2. **Use value objects** - Eliminate primitive obsession
3. **Commands return void** - Write operations have no return value
4. **Queries return data** - Read operations use DTOs
5. **Test domain logic** - Unit test aggregates and value objects
6. **Mock infrastructure** - Not domain objects
7. **One handler per command/query** - Single responsibility
8. **Raise events for facts** - Named in past tense (TaskCreated, not CreateTask)

## Next Steps

- Read the full README.md for detailed explanations
- See API_REQUIREMENTS.md for implementation details
- Explore the example code in src/tasks/
- Check out value object and aggregate tests

## Resources

- [Hollywood.js Documentation](https://github.com/jorge07/hollywood)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Domain-Driven Design](https://www.domainlanguage.com/ddd/)
- [CQRS Pattern](https://martinfowler.com/bliki/CQRS.html)
