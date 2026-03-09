import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { buildApiRoutes } from '../adapters/http/routes/api.routes';
import { globalErrorHandler } from '../adapters/http/middlewares/error-handler.middleware';
import { AppDependencies, buildDependencies } from './dependencies';

export function buildApp(providedDependencies?: AppDependencies) {
  const dependencies = providedDependencies ?? buildDependencies();
  const app = express();

  app.use(helmet());
  app.use(cors());
  app.use(express.json({ limit: '2mb' }));

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api', buildApiRoutes(dependencies));
  app.use(globalErrorHandler);

  return app;
}
