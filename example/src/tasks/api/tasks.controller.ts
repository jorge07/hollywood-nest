import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  HttpStatus,
  HttpException,
} from '@nestjs/common';
import { HollywoodService } from '../../../../dist';
import { CreateTaskCommand } from '../application/commands/create-task.command';
import { CompleteTaskCommand } from '../application/commands/complete-task.command';
import { GetTaskByIdQuery } from '../application/queries/get-task-by-id.query';
import { ListTasksQuery } from '../application/queries/list-tasks.query';

interface CreateTaskDTO {
  title: string;
  description: string;
}

/**
 * TasksController - REST API Controller
 *
 * Demonstrates how to use HollywoodService in a NestJS controller.
 * The controller is thin - it translates HTTP to commands/queries and back.
 *
 * API Design Notes (discovering HollywoodService interface):
 * - Need: dispatch(command) for commands - returns void
 * - Need: query(query) for queries - returns Promise<result>
 * - Error handling should bubble up from handlers
 */
@Controller('tasks')
export class TasksController {
  constructor(private readonly hollywood: HollywoodService) {}

  @Post()
  async createTask(@Body() dto: CreateTaskDTO) {
    try {
      const command = new CreateTaskCommand(dto.title, dto.description);

      // UX Discovery: How should command dispatch work?
      // Option 1: await this.hollywood.dispatch(command);
      // Option 2: await this.hollywood.execute(command);
      // Option 3: await this.hollywood.send(command);
      //
      // I prefer "dispatch" as it's clear and matches CQRS terminology
      await this.hollywood.dispatch(command);

      return {
        message: 'Task created successfully',
      };
    } catch (error) {
      throw new HttpException(
        error instanceof Error ? error.message : 'Failed to create task',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  @Get()
  async listTasks() {
    try {
      const query = new ListTasksQuery();
      const result = await this.hollywood.query(query);

      if (!result) {
        throw new Error('No response from query handler');
      }

      if ('error' in result && result.error) {
        throw new Error((result as { message?: string }).message || 'Query failed');
      }

      return (result as { data: unknown }).data;
    } catch (error) {
      throw new HttpException(
        error instanceof Error ? error.message : 'Failed to list tasks',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':id')
  async getTaskById(@Param('id') id: string) {
    try {
      const query = new GetTaskByIdQuery(id);
      const result = await this.hollywood.query(query);

      if (!result) {
        throw new HttpException('Task not found', HttpStatus.NOT_FOUND);
      }

      if ('error' in result && result.error) {
        throw new HttpException(
          (result as { message?: string }).message || 'Task not found',
          HttpStatus.NOT_FOUND,
        );
      }

      return (result as { data: unknown }).data;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new HttpException(
        error instanceof Error ? error.message : 'Failed to get task',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Put(':id/complete')
  async completeTask(@Param('id') id: string) {
    try {
      const command = new CompleteTaskCommand(id);
      await this.hollywood.dispatch(command);

      return {
        message: 'Task completed successfully',
      };
    } catch (error) {
      throw new HttpException(
        error instanceof Error ? error.message : 'Failed to complete task',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
}
