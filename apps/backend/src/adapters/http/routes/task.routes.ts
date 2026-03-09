import { Router } from 'express';
import { TaskController } from '../controllers/task.controller';

export function buildTaskRoutes(taskController: TaskController): Router {
  const router = Router();

  router.post('/tasks', taskController.create);
  router.get('/tasks', taskController.list);
  router.get('/tasks/:id', taskController.getById);
  router.patch('/tasks/:id', taskController.update);
  router.delete('/tasks/:id', taskController.remove);

  return router;
}
