import { Task } from '../task.aggregate';
import { TaskCreated } from '../events/task-created.event';
import { TaskCompleted } from '../events/task-completed.event';

describe('Task Aggregate', () => {
  describe('creation', () => {
    it('should_create_task_with_valid_data', () => {
      // Arrange
      const title = 'Buy groceries';
      const description = 'Milk, eggs, bread';

      // Act
      const task = Task.create(title, description);

      // Assert
      expect(task.getTitle().toString()).toBe(title);
      expect(task.getDescription().toString()).toBe(description);
      expect(task.getStatus().isPending()).toBe(true);
      expect(task.isCompleted()).toBe(false);
      expect(task.getCreatedAt()).toBeInstanceOf(Date);
    });

    it('should_raise_task_created_event', () => {
      // Arrange
      const title = 'Buy groceries';
      const description = 'Milk, eggs, bread';

      // Act
      const task = Task.create(title, description);
      const events = task.pullDomainEvents();

      // Assert
      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('TaskCreated');
      const event = events[0].event as TaskCreated;
      expect(event.title).toBe(title);
      expect(event.description).toBe(description);
    });

    it('should_reject_invalid_title', () => {
      // Arrange
      const invalidTitle = '';
      const description = 'Some description';

      // Act & Assert
      expect(() => Task.create(invalidTitle, description)).toThrow('Task title cannot be empty');
    });
  });

  describe('completion', () => {
    it('should_complete_pending_task', () => {
      // Arrange
      const task = Task.create('Buy groceries', 'Milk, eggs, bread');
      task.pullDomainEvents(); // Clear creation event

      // Act
      task.complete();

      // Assert
      expect(task.isCompleted()).toBe(true);
      expect(task.getStatus().isCompleted()).toBe(true);
      expect(task.getCompletedAt()).toBeInstanceOf(Date);
    });

    it('should_raise_task_completed_event', () => {
      // Arrange
      const task = Task.create('Buy groceries', 'Milk, eggs, bread');
      task.pullDomainEvents(); // Clear creation event

      // Act
      task.complete();
      const events = task.pullDomainEvents();

      // Assert
      expect(events).toHaveLength(1);
      expect(events[0].type).toBe('TaskCompleted');
      const event = events[0].event as TaskCompleted;
      expect(event.taskId).toBe(task.getId().toString());
    });

    it('should_prevent_completing_already_completed_task', () => {
      // Arrange
      const task = Task.create('Buy groceries', 'Milk, eggs, bread');
      task.complete();

      // Act & Assert
      expect(() => task.complete()).toThrow('Task is already completed');
    });
  });

  describe('reconstitution', () => {
    it('should_reconstitute_pending_task_from_snapshot', () => {
      // Arrange
      const id = 'test-id';
      const title = 'Buy groceries';
      const description = 'Milk, eggs, bread';
      const status = 'PENDING';
      const createdAt = new Date();

      // Act
      const task = Task.reconstitute(id, title, description, status, createdAt);

      // Assert
      expect(task.getId().toString()).toBe(id);
      expect(task.getTitle().toString()).toBe(title);
      expect(task.getDescription().toString()).toBe(description);
      expect(task.getStatus().isPending()).toBe(true);
      expect(task.getCreatedAt()).toBe(createdAt);
      expect(task.getCompletedAt()).toBeUndefined();
    });

    it('should_reconstitute_completed_task_from_snapshot', () => {
      // Arrange
      const id = 'test-id';
      const title = 'Buy groceries';
      const description = 'Milk, eggs, bread';
      const status = 'COMPLETED';
      const createdAt = new Date('2024-01-01');
      const completedAt = new Date('2024-01-02');

      // Act
      const task = Task.reconstitute(id, title, description, status, createdAt, completedAt);

      // Assert
      expect(task.getId().toString()).toBe(id);
      expect(task.getStatus().isCompleted()).toBe(true);
      expect(task.getCompletedAt()).toBe(completedAt);
    });

    it('should_not_raise_events_on_reconstitution', () => {
      // Arrange
      const id = 'test-id';
      const title = 'Buy groceries';
      const description = 'Milk, eggs, bread';
      const status = 'PENDING';
      const createdAt = new Date();

      // Act
      const task = Task.reconstitute(id, title, description, status, createdAt);
      const events = task.pullDomainEvents();

      // Assert
      expect(events).toHaveLength(0);
    });
  });

  describe('snapshot', () => {
    it('should_convert_to_snapshot', () => {
      // Arrange
      const task = Task.create('Buy groceries', 'Milk, eggs, bread');

      // Act
      const snapshot = task.toSnapshot();

      // Assert
      expect(snapshot.id).toBeDefined();
      expect(snapshot.title).toBe('Buy groceries');
      expect(snapshot.description).toBe('Milk, eggs, bread');
      expect(snapshot.status).toBe('PENDING');
      expect(snapshot.createdAt).toBeInstanceOf(Date);
      expect(snapshot.completedAt).toBeUndefined();
    });

    it('should_include_completed_at_in_snapshot_when_completed', () => {
      // Arrange
      const task = Task.create('Buy groceries', 'Milk, eggs, bread');
      task.complete();

      // Act
      const snapshot = task.toSnapshot();

      // Assert
      expect(snapshot.status).toBe('COMPLETED');
      expect(snapshot.completedAt).toBeInstanceOf(Date);
    });
  });
});
