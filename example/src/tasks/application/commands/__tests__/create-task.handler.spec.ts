import { CreateTaskHandler } from '../create-task.handler';
import { CreateTaskCommand } from '../create-task.command';
import { InMemoryTaskRepository } from '../../../infrastructure/in-memory-task.repository';
import { TaskCreated } from '../../../domain/events/task-created.event';

describe('CreateTaskHandler', () => {
  let handler: CreateTaskHandler;
  let repository: InMemoryTaskRepository;

  beforeEach(() => {
    // Arrange - Set up fresh repository and handler for each test
    repository = new InMemoryTaskRepository();
    handler = new CreateTaskHandler(repository);
  });

  it('should_create_and_save_task', async () => {
    // Arrange
    const command = new CreateTaskCommand('Buy groceries', 'Milk, eggs, bread');

    // Act
    await handler.handle(command);

    // Assert
    const tasks = await repository.findAll();
    expect(tasks).toHaveLength(1);

    const task = tasks[0];
    expect(task.getTitle().toString()).toBe('Buy groceries');
    expect(task.getDescription().toString()).toBe('Milk, eggs, bread');
    expect(task.getStatus().isPending()).toBe(true);
  });

  it('should_raise_task_created_event', async () => {
    // Arrange
    const command = new CreateTaskCommand('Buy groceries', 'Milk, eggs, bread');

    // Act
    await handler.handle(command);

    // Assert
    const tasks = await repository.findAll();
    const task = tasks[0];
    const events = task.pullDomainEvents();

    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('TaskCreated');
    expect(events[0].event).toBeInstanceOf(TaskCreated);
  });

  it('should_reject_command_with_empty_title', async () => {
    // Arrange
    const command = new CreateTaskCommand('', 'Some description');

    // Act & Assert
    await expect(handler.handle(command)).rejects.toThrow('Task title cannot be empty');
  });

  it('should_reject_command_with_title_exceeding_max_length', async () => {
    // Arrange
    const longTitle = 'a'.repeat(201);
    const command = new CreateTaskCommand(longTitle, 'Some description');

    // Act & Assert
    await expect(handler.handle(command)).rejects.toThrow(
      'Task title cannot exceed 200 characters',
    );
  });

  it('should_allow_empty_description', async () => {
    // Arrange
    const command = new CreateTaskCommand('Buy groceries', '');

    // Act
    await handler.handle(command);

    // Assert
    const tasks = await repository.findAll();
    const task = tasks[0];
    expect(task.getDescription().isEmpty()).toBe(true);
  });
});
