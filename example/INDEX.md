# Example Application Index

> A comprehensive NestJS + Hollywood.js CQRS/ES example demonstrating @hollywood-js/nestjs integration

## Quick Navigation

### For Users (Start Here)
1. **[QUICK_START.md](QUICK_START.md)** - Get running in 5 minutes
2. **[README.md](README.md)** - Complete guide with patterns and best practices

### For Library Implementers
3. **[API_REQUIREMENTS.md](API_REQUIREMENTS.md)** - Discovered API design requirements
4. **[IMPLEMENTATION_TODO.md](IMPLEMENTATION_TODO.md)** - Implementation checklist with priorities

### For Understanding the Example
5. **[SUMMARY.md](SUMMARY.md)** - High-level overview and statistics
6. **[INDEX.md](INDEX.md)** - This file

## What's Inside

### Domain: Task Management
A simple but realistic bounded context demonstrating:
- ✅ Aggregate roots with invariants
- ✅ Value objects for domain primitives
- ✅ Domain events for state changes
- ✅ Command/Query handlers
- ✅ Event subscribers
- ✅ Repository pattern

### Code Statistics
- **25** TypeScript files
- **1,245** lines of code
- **3** test files with 12 test cases
- **5** markdown documentation files
- **4** layers: Domain, Application, Infrastructure, Presentation

### Architecture Layers

```
┌─────────────────────────────────────────────┐
│         Presentation Layer (API)            │  REST Controllers
│              tasks.controller.ts            │
├─────────────────────────────────────────────┤
│        Application Layer (Use Cases)        │  Commands, Queries,
│  Commands: Create, Complete                 │  Event Handlers
│  Queries: GetById, List                     │
│  Events: TaskEventLogger                    │
├─────────────────────────────────────────────┤
│      Domain Layer (Business Logic)          │  Aggregates,
│  Aggregate: Task                            │  Value Objects,
│  VOs: TaskId, TaskTitle, TaskDescription,   │  Domain Events
│       TaskStatus                            │
│  Events: TaskCreated, TaskCompleted         │
├─────────────────────────────────────────────┤
│     Infrastructure Layer (Persistence)      │  Repositories,
│  Repository: TaskRepository                 │  External Services
│  Impl: InMemoryTaskRepository              │
└─────────────────────────────────────────────┘
```

## File Organization

### Domain Layer (`src/tasks/domain/`)
- `task.aggregate.ts` - Task aggregate root
- `task-id.value-object.ts` - UUID wrapper
- `task-title.value-object.ts` - Title with validation
- `task-description.value-object.ts` - Description with validation
- `task-status.value-object.ts` - Status enum
- `events/task-created.event.ts` - Domain event
- `events/task-completed.event.ts` - Domain event
- `__tests__/task-title.value-object.spec.ts` - Value object tests
- `__tests__/task.aggregate.spec.ts` - Aggregate tests

### Application Layer (`src/tasks/application/`)
**Commands:**
- `commands/create-task.command.ts`
- `commands/create-task.handler.ts`
- `commands/complete-task.command.ts`
- `commands/complete-task.handler.ts`
- `commands/__tests__/create-task.handler.spec.ts`

**Queries:**
- `queries/get-task-by-id.query.ts`
- `queries/get-task-by-id.handler.ts`
- `queries/list-tasks.query.ts`
- `queries/list-tasks.handler.ts`

**Events:**
- `event-handlers/task-event-logger.ts`

### Infrastructure Layer (`src/tasks/infrastructure/`)
- `task.repository.ts` - Repository interface
- `in-memory-task.repository.ts` - In-memory implementation

### Presentation Layer (`src/tasks/api/`)
- `tasks.controller.ts` - REST API endpoints

### Module Setup
- `src/tasks/tasks.module.ts` - Feature module
- `src/app.module.ts` - Root module
- `src/main.ts` - Application bootstrap

## API Endpoints

Once implemented and running:

```bash
# Create a task
POST /tasks
Body: { "title": "Buy groceries", "description": "Milk, eggs, bread" }

# List all tasks
GET /tasks

# Get task by ID
GET /tasks/:id

# Complete a task
PUT /tasks/:id/complete
```

## Key Design Decisions

### 1. Value Objects Over Primitives
```typescript
// ❌ Primitive obsession
function createTask(title: string) { ... }

// ✅ Value object encapsulation
function createTask(title: TaskTitle) { ... }
```

### 2. Small Aggregates
- Task is minimal: just what's needed to protect invariants
- No task assignments, comments, attachments (separate aggregates)
- Domain events coordinate across aggregates

### 3. Explicit Registration
```typescript
// ✅ Clear and explicit
HollywoodModule.forFeature({
  commands: [CreateTaskHandler, CompleteTaskHandler],
  queries: [GetTaskByIdHandler, ListTasksHandler],
})

// ❌ Too magical
HollywoodModule.forFeature({
  scan: './handlers/**/*.ts'
})
```

### 4. Thin Controllers
- Controllers translate HTTP ↔ domain
- Business logic stays in handlers
- Easy to test independently

### 5. Repository Abstraction
- Domain doesn't depend on infrastructure
- Easy to swap implementations
- Testable with in-memory version

## Testing Strategy

### Unit Tests (Domain)
Test value objects and aggregates in isolation:
- Validation rules
- State transitions
- Domain events
- Invariant protection

### Integration Tests (Application)
Test handlers with real repositories:
- Command execution
- Query execution
- Event publication
- Dependency injection

### E2E Tests (Not yet implemented)
Test full HTTP request/response cycle:
- API endpoints
- Error handling
- Event flow

## Documentation Map

```
INDEX.md (you are here)
├── QUICK_START.md
│   ├── Installation
│   ├── Basic setup (5 steps)
│   ├── Commands, Queries, Events
│   ├── Value Objects pattern
│   ├── Testing examples
│   └── Best practices
│
├── README.md
│   ├── Project structure
│   ├── Domain model explanation
│   ├── Pattern demonstrations
│   │   ├── Value Objects
│   │   ├── Aggregate Root
│   │   ├── Command Handlers
│   │   ├── Query Handlers
│   │   ├── Event Subscribers
│   │   └── Thin Controllers
│   ├── Module registration
│   ├── API endpoints
│   ├── Design notes (Why?)
│   └── Next steps
│
├── API_REQUIREMENTS.md
│   ├── HollywoodService API
│   ├── HollywoodModule.forRoot()
│   ├── HollywoodModule.forRootAsync()
│   ├── HollywoodModule.forFeature()
│   ├── Handler registration flow
│   ├── Error handling strategy
│   ├── Event publication flow
│   ├── Testing support
│   ├── Type safety considerations
│   ├── Performance considerations
│   └── Migration path
│
├── IMPLEMENTATION_TODO.md
│   ├── Status overview
│   ├── Required implementations
│   │   ├── HollywoodService
│   │   ├── Handler Discovery Service
│   │   ├── Handler Registration Service
│   │   ├── HollywoodModule.forRoot()
│   │   ├── HollywoodModule.forRootAsync()
│   │   ├── HollywoodModule.forFeature()
│   │   ├── Public API index
│   │   ├── Module integration tests
│   │   └── Example integration
│   ├── Implementation order
│   ├── Testing strategy
│   ├── Success criteria
│   ├── Hollywood integration points
│   ├── NestJS integration points
│   ├── Questions to resolve
│   └── Resources
│
└── SUMMARY.md
    ├── What was built
    ├── File structure (24 files)
    ├── Statistics
    ├── Domain model
    ├── Application use cases
    ├── API endpoints
    ├── Test coverage
    ├── Design patterns demonstrated
    ├── DDD principles applied
    ├── API discoveries
    ├── UX friction points
    ├── What makes this good
    ├── What's not implemented
    ├── Next steps
    ├── Success metrics
    ├── Feedback loop
    └── Resources created
```

## How to Use This Example

### As a User
1. Read **QUICK_START.md** to get running quickly
2. Explore the code in `src/tasks/`
3. Run tests: `npm test`
4. Read **README.md** for deeper understanding
5. Use as template for your own modules

### As a Library Implementer
1. Read **API_REQUIREMENTS.md** for API design
2. Follow **IMPLEMENTATION_TODO.md** checklist
3. Use example to test implementations
4. Verify all endpoints work
5. Ensure tests pass

### As a Learner
1. Start with value objects: `task-title.value-object.ts`
2. Study the aggregate: `task.aggregate.ts`
3. Look at tests: `__tests__/task.aggregate.spec.ts`
4. Explore handlers: `create-task.handler.ts`
5. See how it wires together: `tasks.module.ts`

## Patterns Catalog

### Value Object Pattern
**File:** `domain/task-title.value-object.ts`
- Encapsulates validation
- Immutable
- Equality by value

### Aggregate Root Pattern
**File:** `domain/task.aggregate.ts`
- Protects invariants
- Emits domain events
- Factory methods
- Reconstitution

### Command Pattern
**Files:** `application/commands/create-task.*`
- Immutable DTO
- Single purpose handler
- No return value

### Query Pattern
**Files:** `application/queries/get-task-by-id.*`
- Read-only operation
- Returns DTO
- Optimized for reads

### Repository Pattern
**Files:** `infrastructure/task.repository.ts`
- Abstract persistence
- Collection-like interface
- Domain-focused methods

### Event Subscriber Pattern
**File:** `application/event-handlers/task-event-logger.ts`
- Subscribes to domain events
- Handles side effects
- Eventual consistency

### Module Pattern (NestJS)
**File:** `tasks.module.ts`
- Feature encapsulation
- Dependency injection
- Export public API

## Common Questions

### Q: Why value objects for everything?
**A:** Eliminates primitive obsession, encapsulates validation, makes types meaningful.

### Q: Why is the aggregate so small?
**A:** Aggregates should only protect invariants. Smaller = simpler = fewer bugs.

### Q: Why separate command and query handlers?
**A:** CQRS - different scaling, optimization, and testing strategies for reads vs writes.

### Q: Why events instead of direct calls?
**A:** Decoupling. Aggregates stay focused. Easy to add new projections without changing core.

### Q: Why repository abstraction?
**A:** Domain doesn't depend on infrastructure. Easy to test. Easy to swap implementations.

### Q: Why in-memory repository?
**A:** Simple for demo. Real app would use TypeORM, Prisma, etc.

### Q: Where's the event store?
**A:** Foundation is there (domain events), but not wired to persistent event store yet.

### Q: Can I use this in production?
**A:** Yes, but add: real database, error monitoring, logging, validation, auth, etc.

## References

### Internal
- [Hollywood.js Core](../../README.md) - Main library
- [Hollywood.js Examples](../../../../examples/) - More examples

### External
- [Hollywood.js GitHub](https://github.com/jorge07/hollywood)
- [NestJS Documentation](https://docs.nestjs.com/)
- [Domain-Driven Design](https://www.domainlanguage.com/ddd/)
- [CQRS Pattern](https://martinfowler.com/bliki/CQRS.html)
- [Event Sourcing](https://martinfowler.com/eaaDev/EventSourcing.html)

## Getting Help

1. Check documentation files (start with QUICK_START.md)
2. Review code comments (inline explanations)
3. Run tests to see expected behavior
4. Open issue on GitHub

## Contributing

This example can be improved with:
- Additional test cases
- More complex scenarios (assignments, comments)
- Database persistence examples
- Event store integration
- Saga examples
- API validation
- Error handling examples

## License

This example is part of @hollywood-js/nestjs and follows the same license.

---

**Start here:** [QUICK_START.md](QUICK_START.md) for a 5-minute introduction.
