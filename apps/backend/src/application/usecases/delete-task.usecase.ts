import { ForbiddenTaskAccessError, TaskNotFoundError } from '../../domain/errors/task-errors';
import { TaskRepository } from '../ports/task-repository.port';

export interface DeleteTaskInput {
  ownerId: string;
  taskId: string;
}

export class DeleteTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: DeleteTaskInput): Promise<void> {
    const task = await this.taskRepository.findById(input.taskId);

    if (!task) {
      throw new TaskNotFoundError(input.taskId);
    }

    if (task.ownerId !== input.ownerId) {
      throw new ForbiddenTaskAccessError(input.taskId);
    }

    await this.taskRepository.deleteById(input.taskId);
  }
}
