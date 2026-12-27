import { Router } from 'express';
import {
  changePointStatus,
  createPoint,
  getPoint,
  listPointRooms,
  listPoints,
  removePoint,
  updatePoint,
} from '../controllers/points.controller.js';
import { requireRole } from '../middleware/auth.js';

export const pointsRouter = Router();

pointsRouter.use(requireRole('ADMIN', 'MANAGER', 'STAFF'));
pointsRouter.get('/', listPoints);
pointsRouter.get('/rooms', listPointRooms);
pointsRouter.get('/:id', getPoint);
pointsRouter.post('/', createPoint);
pointsRouter.put('/:id', updatePoint);
pointsRouter.patch('/:id/status', requireRole('ADMIN', 'MANAGER'), changePointStatus);
pointsRouter.delete('/:id', requireRole('ADMIN', 'MANAGER'), removePoint);
