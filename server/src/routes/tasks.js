import { Router } from 'express';
import mongoose from 'mongoose';
import { body } from 'express-validator';
import { Task, TASK_STATUSES, TASK_PRIORITIES } from '../models/Task.js';
import { findOwnedProjectOr404 } from './projects.js';
import { authMiddleware } from '../middleware/auth.js';
import { asyncHandler, validate } from '../middleware/validate.js';

const router = Router();

router.use(authMiddleware);

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function findOwnedTaskOr404(taskId, ownerId) {
  if (!isValidObjectId(taskId)) {
    const error = new Error('Task not found');
    error.status = 404;
    throw error;
  }
  const task = await Task.findOne({ _id: taskId, owner: ownerId });
  if (!task) {
    const error = new Error('Task not found');
    error.status = 404;
    throw error;
  }
  return task;
}

const taskValidators = [
  body('title').trim().isLength({ min: 1, max: 200 }).withMessage('Task title is required (max 200 characters)'),
  body('description').optional().isString().trim().isLength({ max: 2000 }).withMessage('Description must be at most 2000 characters'),
  body('status').optional().isIn(TASK_STATUSES).withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),
  body('priority').optional().isIn(TASK_PRIORITIES).withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`),
  body('dueDate').optional({ values: 'null' }).isISO8601().withMessage('dueDate must be a valid ISO 8601 date'),
  body('assignee').optional().isString().trim().isLength({ max: 100 }).withMessage('Assignee must be at most 100 characters'),
];

const taskUpdateValidators = [
  body('title').optional().trim().isLength({ min: 1, max: 200 }).withMessage('Task title must be between 1 and 200 characters'),
  body('description').optional().isString().trim().isLength({ max: 2000 }).withMessage('Description must be at most 2000 characters'),
  body('status').optional().isIn(TASK_STATUSES).withMessage(`Status must be one of: ${TASK_STATUSES.join(', ')}`),
  body('priority').optional().isIn(TASK_PRIORITIES).withMessage(`Priority must be one of: ${TASK_PRIORITIES.join(', ')}`),
  body('dueDate').optional({ values: 'null' }).isISO8601().withMessage('dueDate must be a valid ISO 8601 date'),
  body('assignee').optional().isString().trim().isLength({ max: 100 }).withMessage('Assignee must be at most 100 characters'),
];

// List all tasks of one project (project must belong to the caller).
router.get(
  '/projects/:projectId/tasks',
  asyncHandler(async (req, res) => {
    const project = await findOwnedProjectOr404(req.params.projectId, req.userId);
    const tasks = await Task.find({ project: project._id, owner: req.userId }).sort({ createdAt: -1 });
    return res.json({ tasks });
  })
);

// Create a task inside one project.
router.post(
  '/projects/:projectId/tasks',
  taskValidators,
  validate,
  asyncHandler(async (req, res) => {
    const project = await findOwnedProjectOr404(req.params.projectId, req.userId);
    const task = await Task.create({
      title: req.body.title,
      description: req.body.description || '',
      status: req.body.status || 'todo',
      priority: req.body.priority || 'medium',
      dueDate: req.body.dueDate ? new Date(req.body.dueDate) : null,
      assignee: req.body.assignee || '',
      project: project._id,
      owner: req.userId,
    });
    return res.status(201).json({ task });
  })
);

router.get(
  '/tasks/:id',
  asyncHandler(async (req, res) => {
    const task = await findOwnedTaskOr404(req.params.id, req.userId);
    return res.json({ task });
  })
);

router.put(
  '/tasks/:id',
  taskUpdateValidators,
  validate,
  asyncHandler(async (req, res) => {
    const task = await findOwnedTaskOr404(req.params.id, req.userId);
    const updatable = ['title', 'description', 'status', 'priority', 'assignee'];
    for (const field of updatable) {
      if (req.body[field] !== undefined) task[field] = req.body[field];
    }
    if (req.body.dueDate !== undefined) {
      task.dueDate = req.body.dueDate ? new Date(req.body.dueDate) : null;
    }
    await task.save();
    return res.json({ task });
  })
);

router.delete(
  '/tasks/:id',
  asyncHandler(async (req, res) => {
    const task = await findOwnedTaskOr404(req.params.id, req.userId);
    await task.deleteOne();
    return res.json({ message: 'Task deleted' });
  })
);

export default router;
