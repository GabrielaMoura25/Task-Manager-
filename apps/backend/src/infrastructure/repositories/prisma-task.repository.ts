import { PrismaClient } from '@prisma/client';
import { TaskRepository } from '../../application/ports/task-repository.port';
import { Task, TaskStatus } from '../../domain/entities/task';

function toDomain(task: {
  id: string;
  ownerId: string;
  title: string;
  description: string | null;
  status: string;
  createdAt: Date;
  updatedAt: Date;
}): Task {
  return {
    id: task.id,
    ownerId: task.ownerId,
    title: task.title,
    description: task.description,
    status: task.status as TaskStatus,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt
  };
}

export class PrismaTaskRepository implements TaskRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async createMany(ownerId: string, tasks: { title: string; description?: string }[]): Promise<number> {
    const result = await this.prisma.task.createMany({
      data: tasks.map((task) => ({
        ownerId,
        title: task.title,
        description: task.description ?? null
      }))
    });

    return result.count;
  }

  async findByOwner(ownerId: string): Promise<Task[]> {
    const tasks = await this.prisma.task.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' }
    });

    return tasks.map(toDomain);
  }

  async findById(id: string): Promise<Task | null> {
    const task = await this.prisma.task.findUnique({ where: { id } });
    return task ? toDomain(task) : null;
  }

  async updateById(
    id: string,
    payload: { title?: string; description?: string | null; status?: TaskStatus }
  ): Promise<Task> {
    const task = await this.prisma.task.update({
      where: { id },
      data: {
        title: payload.title,
        description: payload.description,
        status: payload.status
      }
    });

    return toDomain(task);
  }

  async deleteById(id: string): Promise<void> {
    await this.prisma.task.delete({ where: { id } });
  }
}
