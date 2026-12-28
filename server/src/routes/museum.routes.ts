import { Router } from 'express';
import { getMuseum, saveMuseum, saveMuseumImage } from '../controllers/museum.controller.js';
import { requireRole } from '../middleware/auth.js';

export const museumRouter = Router();

museumRouter.get('/', getMuseum);
museumRouter.put('/', requireRole('ADMIN'), saveMuseum);
museumRouter.put('/image', requireRole('ADMIN'), saveMuseumImage);
