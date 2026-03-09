import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { CreateTasksUseCase } from '../../../application/usecases/create-tasks.usecase';
import { DeleteTaskUseCase } from '../../../application/usecases/delete-task.usecase';
import { GetTaskUseCase } from '../../../application/usecases/get-task.usecase';
import { ListTasksUseCase } from '../../../application/usecases/list-tasks.usecase';
import { UpdateTaskUseCase } from '../../../application/usecases/update-task.usecase';
import { RequestValidationError, UnauthorizedError } from '../../../domain/errors/http-errors';
import { success } from '../response';

const createTasksSchema = z.object({
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(1, 'title é obrigatório.'),
        description: z.string().trim().optional()
      })
    )
    .min(1)
    .max(1000)
});

const idParamSchema = z.object({
  id: z.string().trim().min(1, 'id é obrigatório.')
});

const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).optional(),
    description: z.string().trim().nullable().optional(),
    status: z.enum(['PENDING', 'DONE']).optional()
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.'
  });

function getOwnerId(req: Request): string {
  if (!req.user?.userId) {
    throw new UnauthorizedError();
  }

  return req.user.userId;
}

export class TaskController {
  constructor(
    private readonly createTasksUseCase: CreateTasksUseCase,
    private readonly listTasksUseCase: ListTasksUseCase,
    private readonly getTaskUseCase: GetTaskUseCase,
    private readonly updateTaskUseCase: UpdateTaskUseCase,
    private readonly deleteTaskUseCase: DeleteTaskUseCase
  ) {}

  create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedBody = createTasksSchema.safeParse(req.body);

      if (!parsedBody.success) {
        throw new RequestValidationError(parsedBody.error.flatten());
      }

      const ownerId = getOwnerId(req);
      const result = await this.createTasksUseCase.execute({
        ownerId,
        tasks: parsedBody.data.tasks
      });

      success(res, result, 201);
    } catch (error) {
      next(error);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const ownerId = getOwnerId(req);
      const tasks = await this.listTasksUseCase.execute({ ownerId });
      success(res, tasks, 200);
    } catch (error) {
      next(error);
    }
  };

  getById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedParams = idParamSchema.safeParse(req.params);

      if (!parsedParams.success) {
        throw new RequestValidationError(parsedParams.error.flatten());
      }

      const ownerId = getOwnerId(req);
      const task = await this.getTaskUseCase.execute({
        ownerId,
        taskId: parsedParams.data.id
      });

      success(res, task, 200);
    } catch (error) {
      next(error);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedParams = idParamSchema.safeParse(req.params);
      const parsedBody = updateTaskSchema.safeParse(req.body);

      if (!parsedParams.success) {
        throw new RequestValidationError(parsedParams.error.flatten());
      }

      if (!parsedBody.success) {
        throw new RequestValidationError(parsedBody.error.flatten());
      }

      const ownerId = getOwnerId(req);
      const task = await this.updateTaskUseCase.execute({
        ownerId,
        taskId: parsedParams.data.id,
        ...parsedBody.data
      });

      success(res, task, 200);
    } catch (error) {
      next(error);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsedParams = idParamSchema.safeParse(req.params);

      if (!parsedParams.success) {
        throw new RequestValidationError(parsedParams.error.flatten());
      }

      const ownerId = getOwnerId(req);
      await this.deleteTaskUseCase.execute({
        ownerId,
        taskId: parsedParams.data.id
      });

      success(res, { deleted: true }, 200);
    } catch (error) {
      next(error);
    }
  };
}
