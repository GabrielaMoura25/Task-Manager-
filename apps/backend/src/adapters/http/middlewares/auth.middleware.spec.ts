import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../../domain/errors/http-errors';
import { signAuthToken } from '../../../infrastructure/security/jwt';
import { authMiddleware } from './auth.middleware';

const JWT_SECRET = 'test-secret';

describe('authMiddleware', () => {
  it('deve bloquear quando Authorization está ausente', () => {
    const middleware = authMiddleware(JWT_SECRET);
    const req = { headers: {} } as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith(expect.any(UnauthorizedError));
  });

  it('deve setar req.user quando token é válido', () => {
    const middleware = authMiddleware(JWT_SECRET);
    const token = signAuthToken({ userId: 'user-1' }, JWT_SECRET);
    const req = {
      headers: { authorization: `Bearer ${token}` }
    } as Request;
    const res = {} as Response;
    const next = jest.fn() as NextFunction;

    middleware(req, res, next);

    expect(req.user).toEqual({ userId: 'user-1' });
    expect(next).toHaveBeenCalledWith();
  });
});
