import { NewTaskData, Task, TaskStatus } from '../../domain/entities/task';

export interface TaskRepository {
  createMany(ownerId: string, tasks: NewTaskData[]): Promise<number>;
  findByOwner(ownerId: string): Promise<Task[]>;
  findById(id: string): Promise<Task | null>;
  updateById(
    id: string,
    payload: { title?: string; description?: string | null; status?: TaskStatus }
  ): Promise<Task>;
  deleteById(id: string): Promise<void>;
}
