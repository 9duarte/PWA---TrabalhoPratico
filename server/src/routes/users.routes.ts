import { Router } from 'express';
import {
  approveUser,
  createUser,
  listUsers,
  rejectUser,
  setUserStatus,
  updateUser,
} from '../controllers/users.controller.js';
import { requireRole } from '../middleware/auth.js';

export const usersRouter = Router();

usersRouter.use(requireRole('ADMIN'));
usersRouter.get('/', listUsers);
usersRouter.post('/', createUser);
usersRouter.patch('/:id', updateUser);
usersRouter.patch('/:id/status', setUserStatus);
usersRouter.post('/:id/approve', approveUser);
usersRouter.delete('/:id', rejectUser);
