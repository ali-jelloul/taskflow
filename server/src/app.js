import express from 'express';
import cors from 'cors';
import authRouter from './routes/auth.js';
import projectsRouter from './routes/projects.js';
import tasksRouter from './routes/tasks.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'taskflow-api' }));

  app.use('/api/auth', authRouter);
  app.use('/api/projects', projectsRouter);
  // Task routes live under /api too (nested under /projects/:projectId/tasks and /tasks/:id).
  app.use('/api', tasksRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
