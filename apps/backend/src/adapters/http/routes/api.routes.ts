import { Router } from 'express';
import { AuthController } from '../controllers/auth.controller';
import { TaskController } from '../controllers/task.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import { sanitizeMiddleware } from '../middlewares/sanitize.middleware';
import { buildTaskRoutes } from './task.routes';

export interface ApiRouterParams {
  authController: AuthController;
  taskController: TaskController;
  jwtSecret: string;
}

export function buildApiRoutes(params: ApiRouterParams): Router {
  const router = Router();

  router.post('/auth/login', sanitizeMiddleware, params.authController.login);
  router.use(authMiddleware(params.jwtSecret));
  router.use(sanitizeMiddleware);
  router.use(buildTaskRoutes(params.taskController));

  return router;
}
