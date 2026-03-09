import { Task } from '../../domain/entities/task';
import { ForbiddenTaskAccessError, TaskNotFoundError } from '../../domain/errors/task-errors';
import { TaskRepository } from '../ports/task-repository.port';

export interface GetTaskInput {
  ownerId: string;
  taskId: string;
}

export class GetTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: GetTaskInput): Promise<Task> {
    const task = await this.taskRepository.findById(input.taskId);

    if (!task) {
      throw new TaskNotFoundError(input.taskId);
    }

    if (task.ownerId !== input.ownerId) {
      throw new ForbiddenTaskAccessError(input.taskId);
    }

    return task;
  }
}
