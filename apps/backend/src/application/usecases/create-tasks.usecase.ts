import { NewTaskData } from '../../domain/entities/task';
import { BulkLimitExceededError, } from '../../domain/errors/task-errors';
import { RequestValidationError } from '../../domain/errors/http-errors';
import { TaskRepository } from '../ports/task-repository.port';

const BULK_LIMIT = 1000;

export interface CreateTasksInput {
  ownerId: string;
  tasks: NewTaskData[];
}

export interface CreateTasksOutput {
  createdCount: number;
}

export class CreateTasksUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: CreateTasksInput): Promise<CreateTasksOutput> {
    if (input.tasks.length === 0) {
      throw new RequestValidationError({ tasks: ['Informe ao menos uma task.'] });
    }

    if (input.tasks.length > BULK_LIMIT) {
      throw new BulkLimitExceededError(BULK_LIMIT);
    }

    const createdCount = await this.taskRepository.createMany(input.ownerId, input.tasks);
    return { createdCount };
  }
}
