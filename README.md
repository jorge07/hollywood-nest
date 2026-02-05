# @hollywood-js/nestjs

NestJS integration for [Hollywood.js](https://github.com/jorge07/hollywood) CQRS/Event Sourcing framework.

## Installation

```bash
npm install @hollywood-js/nestjs hollywood-js
```

## Setup

Import `HollywoodModule` in your root module:

```typescript
import { Module } from '@nestjs/common';
import { HollywoodModule } from '@hollywood-js/nestjs';

@Module({
  imports: [
    HollywoodModule.forRoot({
      env: process.env.NODE_ENV,
    }),
  ],
})
export class AppModule {}
```

## Usage

### Command Handlers

```typescript
import { CommandHandler } from '@hollywood-js/nestjs';
import { Application } from 'hollywood-js';

class CreateTask implements Application.ICommand {
  constructor(public readonly id: string, public readonly title: string) {}
}

@CommandHandler(CreateTask)
export class CreateTaskHandler implements Application.ICommandHandler {
  constructor(private readonly taskRepository: TaskRepository) {}

  async handle(command: CreateTask): Promise<void> {
    const task = Task.create(command.id, command.title);
    await this.taskRepository.save(task);
  }
}
```

### Query Handlers

```typescript
import { QueryHandler } from '@hollywood-js/nestjs';
import { Application } from 'hollywood-js';

class GetTaskById implements Application.IQuery {
  constructor(public readonly id: string) {}
}

@QueryHandler(GetTaskById)
export class GetTaskByIdHandler implements Application.IQueryHandler {
  constructor(private readonly readModel: TaskReadModel) {}

  async handle(query: GetTaskById): Promise<Application.IAppResponse> {
    const task = await this.readModel.findById(query.id);
    return { data: task };
  }
}
```

### Event Handlers

```typescript
import { EventHandler } from '@hollywood-js/nestjs';
import { EventSourcing } from 'hollywood-js';

@EventHandler([TaskCreated, TaskCompleted])
export class TaskProjector extends EventSourcing.EventSubscriber {
  constructor(private readonly readModel: TaskReadModel) {
    super();
    this.registerHandler(TaskCreated, this.onTaskCreated.bind(this));
    this.registerHandler(TaskCompleted, this.onTaskCompleted.bind(this));
  }

  private async onTaskCreated(event: TaskCreated): Promise<void> {
    await this.readModel.create(event.id, event.title);
  }

  private async onTaskCompleted(event: TaskCompleted): Promise<void> {
    await this.readModel.markCompleted(event.id);
  }
}
```

### Feature Modules

Register handlers in feature modules:

```typescript
import { Module } from '@nestjs/common';
import { HollywoodModule } from '@hollywood-js/nestjs';

@Module({
  imports: [
    HollywoodModule.forFeature({
      commands: [CreateTaskHandler, CompleteTaskHandler],
      queries: [GetTaskByIdHandler, ListTasksHandler],
      events: [TaskProjector],
    }),
  ],
  controllers: [TasksController],
})
export class TasksModule {}
```

### Dispatching Commands and Queries

```typescript
import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { HollywoodService } from '@hollywood-js/nestjs';

@Controller('tasks')
export class TasksController {
  constructor(private readonly hollywood: HollywoodService) {}

  @Post()
  async create(@Body() dto: CreateTaskDTO) {
    await this.hollywood.dispatch(new CreateTask(dto.id, dto.title));
    return { id: dto.id };
  }

  @Get(':id')
  async get(@Param('id') id: string) {
    const result = await this.hollywood.query(new GetTaskById(id));
    return result?.data;
  }
}
```

## Async Configuration

```typescript
HollywoodModule.forRootAsync({
  imports: [ConfigModule],
  useFactory: (config: ConfigService) => ({
    env: config.get('NODE_ENV'),
    parameters: new Map([
      ['db.url', config.get('DATABASE_URL')],
    ]),
  }),
  inject: [ConfigService],
})
```

## API

### Decorators

- `@CommandHandler(CommandClass)` - Marks a class as a command handler
- `@QueryHandler(QueryClass)` - Marks a class as a query handler
- `@EventHandler(EventClasses[], options?)` - Marks a class as an event subscriber
- `@Saga()` - Marks a class as a saga for long-running processes

### HollywoodService

- `dispatch(command)` - Dispatch a command to its handler
- `query<T>(query)` - Execute a query and return the result
- `eventBus` - Direct access to the event bus

## Requirements

- NestJS 10+
- Hollywood.js 6+
- Node.js 18+

## License

MIT
