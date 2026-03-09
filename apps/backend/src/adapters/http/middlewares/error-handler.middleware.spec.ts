import { NextFunction, Request, Response } from 'express';
import { TaskNotFoundError } from '../../../domain/errors/task-errors';
import { globalErrorHandler } from './error-handler.middleware';

function makeResponseMock(): Response {
  const res = {} as Response;
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res;
}

describe('globalErrorHandler', () => {
  it('deve mapear erro de domínio para status HTTP correto', () => {
    const req = {} as Request;
    const res = makeResponseMock();
    const next = jest.fn() as NextFunction;

    globalErrorHandler(new TaskNotFoundError('task-1'), req, res, next);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({
      success: false,
      error: {
        code: 'TASK_NOT_FOUND',
        message: 'Task task-1 não encontrada.',
        details: undefined
      }
    });
  });
});
