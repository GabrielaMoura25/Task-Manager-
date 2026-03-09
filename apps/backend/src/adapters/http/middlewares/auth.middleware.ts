import { NextFunction, Request, Response } from 'express';
import { UnauthorizedError } from '../../../domain/errors/http-errors';
import { verifyAuthToken } from '../../../infrastructure/security/jwt';

export function authMiddleware(jwtSecret: string) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const authHeader = req.headers.authorization;

      if (!authHeader?.startsWith('Bearer ')) {
        throw new UnauthorizedError('Header Authorization inválido. Use Bearer token.');
      }

      const token = authHeader.replace('Bearer ', '').trim();
      const payload = verifyAuthToken(token, jwtSecret);

      req.user = {
        userId: payload.userId
      };

      next();
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        next(error);
        return;
      }

      next(new UnauthorizedError());
    }
  };
}
