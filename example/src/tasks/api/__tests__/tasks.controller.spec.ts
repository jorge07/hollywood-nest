import 'reflect-metadata';
import { Test, TestingModule } from '@nestjs/testing';
import { HttpException, HttpStatus } from '@nestjs/common';
import { TasksController } from '../tasks.controller';
import { HollywoodService } from '../../../../../dist';

describe('TasksController', () => {
  let controller: TasksController;
  let hollywoodService: jest.Mocked<HollywoodService>;

  beforeEach(async () => {
    // Create mock HollywoodService
    const mockHollywoodService = {
      dispatch: jest.fn(),
      query: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: HollywoodService,
          useValue: mockHollywoodService,
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
    hollywoodService = module.get(HollywoodService);
  });

  describe('createTask', () => {
    it('should dispatch CreateTaskCommand and return success message', async () => {
      hollywoodService.dispatch.mockResolvedValue(undefined);

      const result = await controller.createTask({
        title: 'Test Task',
        description: 'Test Description',
      });

      expect(hollywoodService.dispatch).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ message: 'Task created successfully' });
    });

    it('should throw HttpException when command fails', async () => {
      hollywoodService.dispatch.mockRejectedValue(new Error('Task title cannot be empty'));

      await expect(
        controller.createTask({ title: '', description: 'desc' }),
      ).rejects.toThrow(HttpException);
    });

    it('should return BAD_REQUEST status when command fails', async () => {
      hollywoodService.dispatch.mockRejectedValue(new Error('Invalid input'));

      try {
        await controller.createTask({ title: '', description: '' });
      } catch (error) {
        expect(error).toBeInstanceOf(HttpException);
        expect((error as HttpException).getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });
  });

  describe('listTasks', () => {
    it('should return list of tasks', async () => {
      const mockTasks = [
        { id: '1', title: 'Task 1', status: 'PENDING' },
        { id: '2', title: 'Task 2', status: 'COMPLETED' },
      ];
      hollywoodService.query.mockResolvedValue({ data: mockTasks });

      const result = await controller.listTasks();

      expect(hollywoodService.query).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockTasks);
    });

    it('should return empty array when no tasks', async () => {
      hollywoodService.query.mockResolvedValue({ data: [] });

      const result = await controller.listTasks();

      expect(result).toEqual([]);
    });

    it('should throw HttpException when query fails', async () => {
      hollywoodService.query.mockResolvedValue({
        error: true,
        message: 'Database error',
      });

      await expect(controller.listTasks()).rejects.toThrow(HttpException);
    });
  });

  describe('getTaskById', () => {
    it('should return task when found', async () => {
      const mockTask = {
        id: '123',
        title: 'Test Task',
        description: 'Test Description',
        status: 'PENDING',
      };
      hollywoodService.query.mockResolvedValue({ data: mockTask });

      const result = await controller.getTaskById('123');

      expect(hollywoodService.query).toHaveBeenCalledTimes(1);
      expect(result).toEqual(mockTask);
    });

    it('should throw NOT_FOUND when task does not exist', async () => {
      hollywoodService.query.mockResolvedValue({
        error: true,
        message: 'Task not found',
      });

      try {
        await controller.getTaskById('non-existent');
      } catch (error) {
        expect(error).toBeInstanceOf(HttpException);
        expect((error as HttpException).getStatus()).toBe(HttpStatus.NOT_FOUND);
      }
    });
  });

  describe('completeTask', () => {
    it('should dispatch CompleteTaskCommand and return success message', async () => {
      hollywoodService.dispatch.mockResolvedValue(undefined);

      const result = await controller.completeTask('123');

      expect(hollywoodService.dispatch).toHaveBeenCalledTimes(1);
      expect(result).toEqual({ message: 'Task completed successfully' });
    });

    it('should throw BAD_REQUEST when task not found', async () => {
      hollywoodService.dispatch.mockRejectedValue(new Error('Task not found'));

      try {
        await controller.completeTask('non-existent');
      } catch (error) {
        expect(error).toBeInstanceOf(HttpException);
        expect((error as HttpException).getStatus()).toBe(HttpStatus.BAD_REQUEST);
      }
    });

    it('should throw BAD_REQUEST when task already completed', async () => {
      hollywoodService.dispatch.mockRejectedValue(new Error('Task is already completed'));

      try {
        await controller.completeTask('123');
      } catch (error) {
        expect(error).toBeInstanceOf(HttpException);
        expect((error as HttpException).getStatus()).toBe(HttpStatus.BAD_REQUEST);
        expect((error as HttpException).message).toContain('already completed');
      }
    });
  });
});
