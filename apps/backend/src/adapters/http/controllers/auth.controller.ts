import { NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import { RequestValidationError } from '../../../domain/errors/http-errors';
import { signAuthToken } from '../../../infrastructure/security/jwt';
import { success } from '../response';

const loginSchema = z.object({
  userId: z.string().trim().min(1, 'userId é obrigatório.')
});

export class AuthController {
  constructor(private readonly jwtSecret: string) {}

  login = (req: Request, res: Response, next: NextFunction): void => {
    try {
      const parsed = loginSchema.safeParse(req.body);

      if (!parsed.success) {
        throw new RequestValidationError(parsed.error.flatten());
      }

      const token = signAuthToken({ userId: parsed.data.userId }, this.jwtSecret);
      success(res, { token }, 200);
    } catch (error) {
      next(error);
    }
  };
}
