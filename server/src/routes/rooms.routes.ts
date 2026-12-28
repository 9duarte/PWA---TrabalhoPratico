import { Router } from 'express';
import {
  changeRoomStatus,
  createRoom,
  getRoom,
  listRooms,
  removeRoom,
  updateRoom,
} from '../controllers/rooms.controller.js';
import { requireRole } from '../middleware/auth.js';

export const roomsRouter = Router();

roomsRouter.use(requireRole('ADMIN', 'MANAGER', 'STAFF'));
roomsRouter.get('/', listRooms);
roomsRouter.get('/:id', getRoom);
roomsRouter.post('/', createRoom);
roomsRouter.put('/:id', updateRoom);
roomsRouter.patch('/:id/status', requireRole('ADMIN', 'MANAGER'), changeRoomStatus);
roomsRouter.delete('/:id', requireRole('ADMIN', 'MANAGER'), removeRoom);
