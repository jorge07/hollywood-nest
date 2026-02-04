import { TaskTitle } from '../task-title.value-object';

describe('TaskTitle Value Object', () => {
  describe('creation', () => {
    it('should_create_valid_task_title', () => {
      // Arrange
      const validTitle = 'Buy groceries';

      // Act
      const title = TaskTitle.fromString(validTitle);

      // Assert
      expect(title.toString()).toBe(validTitle);
    });

    it('should_reject_empty_title', () => {
      // Arrange
      const emptyTitle = '';

      // Act & Assert
      expect(() => TaskTitle.fromString(emptyTitle)).toThrow('Task title cannot be empty');
    });

    it('should_reject_whitespace_only_title', () => {
      // Arrange
      const whitespaceTitle = '   ';

      // Act & Assert
      expect(() => TaskTitle.fromString(whitespaceTitle)).toThrow('Task title cannot be empty');
    });

    it('should_reject_title_exceeding_max_length', () => {
      // Arrange
      const longTitle = 'a'.repeat(201);

      // Act & Assert
      expect(() => TaskTitle.fromString(longTitle)).toThrow(
        'Task title cannot exceed 200 characters',
      );
    });

    it('should_accept_title_at_max_length', () => {
      // Arrange
      const maxLengthTitle = 'a'.repeat(200);

      // Act
      const title = TaskTitle.fromString(maxLengthTitle);

      // Assert
      expect(title.toString()).toBe(maxLengthTitle);
    });
  });

  describe('equality', () => {
    it('should_be_equal_when_values_match', () => {
      // Arrange
      const title1 = TaskTitle.fromString('Buy groceries');
      const title2 = TaskTitle.fromString('Buy groceries');

      // Act & Assert
      expect(title1.equals(title2)).toBe(true);
    });

    it('should_not_be_equal_when_values_differ', () => {
      // Arrange
      const title1 = TaskTitle.fromString('Buy groceries');
      const title2 = TaskTitle.fromString('Walk the dog');

      // Act & Assert
      expect(title1.equals(title2)).toBe(false);
    });

    it('should_handle_null_comparison', () => {
      // Arrange
      const title = TaskTitle.fromString('Buy groceries');

      // Act & Assert
      expect(title.equals(null as any)).toBe(false);
    });
  });
});
