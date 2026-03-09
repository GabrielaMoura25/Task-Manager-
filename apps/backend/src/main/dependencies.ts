import { CreateTasksUseCase } from '../application/usecases/create-tasks.usecase';
import { DeleteTaskUseCase } from '../application/usecases/delete-task.usecase';
import { GetTaskUseCase } from '../application/usecases/get-task.usecase';
import { ListTasksUseCase } from '../application/usecases/list-tasks.usecase';
import { UpdateTaskUseCase } from '../application/usecases/update-task.usecase';
import { AuthController } from '../adapters/http/controllers/auth.controller';
import { TaskController } from '../adapters/http/controllers/task.controller';
import { prismaClient } from '../infrastructure/db/prisma/client';
import { PrismaTaskRepository } from '../infrastructure/repositories/prisma-task.repository';

export interface AppDependencies {
  authController: AuthController;
  taskController: TaskController;
  jwtSecret: string;
}

export function buildDependencies(): AppDependencies {
  const taskRepository = new PrismaTaskRepository(prismaClient);

  const createTasksUseCase = new CreateTasksUseCase(taskRepository);
  const listTasksUseCase = new ListTasksUseCase(taskRepository);
  const getTaskUseCase = new GetTaskUseCase(taskRepository);
  const updateTaskUseCase = new UpdateTaskUseCase(taskRepository);
  const deleteTaskUseCase = new DeleteTaskUseCase(taskRepository);

  const jwtSecret = process.env.JWT_SECRET ?? '';

  return {
    authController: new AuthController(jwtSecret),
    taskController: new TaskController(
      createTasksUseCase,
      listTasksUseCase,
      getTaskUseCase,
      updateTaskUseCase,
      deleteTaskUseCase
    ),
    jwtSecret
  };
}
