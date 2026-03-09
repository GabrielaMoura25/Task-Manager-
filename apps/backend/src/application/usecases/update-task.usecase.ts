import { Task, TaskStatus } from '../../domain/entities/task';
import { RequestValidationError } from '../../domain/errors/http-errors';
import { ForbiddenTaskAccessError, TaskNotFoundError } from '../../domain/errors/task-errors';
import { TaskRepository } from '../ports/task-repository.port';

export interface UpdateTaskInput {
  ownerId: string;
  taskId: string;
  title?: string;
  description?: string | null;
  status?: TaskStatus;
}

export class UpdateTaskUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: UpdateTaskInput): Promise<Task> {
    const task = await this.taskRepository.findById(input.taskId);

    if (!task) {
      throw new TaskNotFoundError(input.taskId);
    }

    if (task.ownerId !== input.ownerId) {
      throw new ForbiddenTaskAccessError(input.taskId);
    }

    if (!input.title && input.description === undefined && !input.status) {
      throw new RequestValidationError({ body: ['Nenhum campo para atualizar foi informado.'] });
    }

    return this.taskRepository.updateById(input.taskId, {
      title: input.title,
      description: input.description,
      status: input.status
    });
  }
}
