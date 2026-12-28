import { Router } from 'express';
import {
  addTrail,
  changeTrailStatus,
  getTrail,
  listTrailPoints,
  listTrails,
  removeTrail,
  updateTrail,
} from '../controllers/trails.controller.js';
import { requireRole } from '../middleware/auth.js';

export const trailsRouter = Router();

trailsRouter.use(requireRole('ADMIN', 'MANAGER', 'STAFF'));
trailsRouter.get('/', listTrails);
trailsRouter.get('/points', listTrailPoints);
trailsRouter.get('/:id', getTrail);
trailsRouter.post('/', addTrail);
trailsRouter.put('/:id', updateTrail);
trailsRouter.patch('/:id/status', requireRole('ADMIN', 'MANAGER'), changeTrailStatus);
trailsRouter.delete('/:id', requireRole('ADMIN', 'MANAGER'), removeTrail);
