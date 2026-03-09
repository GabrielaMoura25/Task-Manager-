import { NextFunction, Request, Response } from 'express';
import { RequestValidationError } from '../../../domain/errors/http-errors';
import { TaskController } from './task.controller';

function makeResponseMock(): Response {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('TaskController', () => {
  const createTasksUseCase = { execute: jest.fn() };
  const listTasksUseCase = { execute: jest.fn() };
  const getTaskUseCase = { execute: jest.fn() };
  const updateTaskUseCase = { execute: jest.fn() };
  const deleteTaskUseCase = { execute: jest.fn() };

  const controller = new TaskController(
    createTasksUseCase as any,
    listTasksUseCase as any,
    getTaskUseCase as any,
    updateTaskUseCase as any,
    deleteTaskUseCase as any
  );

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('deve enviar erro de validação para next em payload inválido', async () => {
    const req = {
      body: { tasks: [{ title: '' }] },
      user: { userId: 'user-1' }
    } as unknown as Request;

    const res = makeResponseMock();
    const next = jest.fn() as NextFunction;

    await controller.create(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(RequestValidationError));
    expect(createTasksUseCase.execute).not.toHaveBeenCalled();
  });

  it('deve mapear request para DTO do usecase', async () => {
    createTasksUseCase.execute.mockResolvedValue({ createdCount: 1 });

    const req = {
      body: { tasks: [{ title: 'Nova task', description: 'desc' }] },
      user: { userId: 'user-1' }
    } as unknown as Request;

    const res = makeResponseMock();
    const next = jest.fn() as NextFunction;

    await controller.create(req, res, next);

    expect(createTasksUseCase.execute).toHaveBeenCalledWith({
      ownerId: 'user-1',
      tasks: [{ title: 'Nova task', description: 'desc' }]
    });
    expect((res.status as jest.Mock).mock.calls[0][0]).toBe(201);
  });
});
