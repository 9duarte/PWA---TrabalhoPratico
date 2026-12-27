import { Router } from 'express';
import { approveUser, listUsers, rejectUser } from '../controllers/users.controller.js';
import { requireRole } from '../middleware/auth.js';

export const usersRouter = Router();

usersRouter.use(requireRole('ADMIN'));
usersRouter.get('/', listUsers);
usersRouter.post('/:id/approve', approveUser);
usersRouter.delete('/:id', rejectUser);
