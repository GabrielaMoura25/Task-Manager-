import { Task } from '../../domain/entities/task';
import { TaskRepository } from '../ports/task-repository.port';

export interface ListTasksInput {
  ownerId: string;
}

export class ListTasksUseCase {
  constructor(private readonly taskRepository: TaskRepository) {}

  async execute(input: ListTasksInput): Promise<Task[]> {
    return this.taskRepository.findByOwner(input.ownerId);
  }
}
