import { Router } from 'express';
import mongoose from 'mongoose';
import { body } from 'express-validator';
import { Project } from '../models/Project.js';
import { Task } from '../models/Task.js';
import { authMiddleware } from '../middleware/auth.js';
import { asyncHandler, validate } from '../middleware/validate.js';

const router = Router();

router.use(authMiddleware);

function isValidObjectId(id) {
  return mongoose.Types.ObjectId.isValid(id);
}

async function findOwnedProjectOr404(projectId, ownerId) {
  if (!isValidObjectId(projectId)) {
    const error = new Error('Project not found');
    error.status = 404;
    throw error;
  }
  const project = await Project.findOne({ _id: projectId, owner: ownerId });
  if (!project) {
    const error = new Error('Project not found');
    error.status = 404;
    throw error;
  }
  return project;
}

const projectValidators = [
  body('name').trim().isLength({ min: 1, max: 120 }).withMessage('Project name is required (max 120 characters)'),
  body('description').optional().isString().trim().isLength({ max: 1000 }).withMessage('Description must be at most 1000 characters'),
];

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const projects = await Project.find({ owner: req.userId }).sort({ createdAt: -1 });
    return res.json({ projects });
  })
);

router.post(
  '/',
  projectValidators,
  validate,
  asyncHandler(async (req, res) => {
    const project = await Project.create({
      name: req.body.name,
      description: req.body.description || '',
      owner: req.userId,
    });
    return res.status(201).json({ project });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const project = await findOwnedProjectOr404(req.params.id, req.userId);
    return res.json({ project });
  })
);

router.put(
  '/:id',
  projectValidators,
  validate,
  asyncHandler(async (req, res) => {
    const project = await findOwnedProjectOr404(req.params.id, req.userId);
    project.name = req.body.name;
    if (req.body.description !== undefined) project.description = req.body.description;
    await project.save();
    return res.json({ project });
  })
);

router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const project = await findOwnedProjectOr404(req.params.id, req.userId);
    // Cascade: remove every task that belongs to this project.
    await Task.deleteMany({ project: project._id, owner: req.userId });
    await project.deleteOne();
    return res.json({ message: 'Project deleted' });
  })
);

export default router;
export { findOwnedProjectOr404 };
