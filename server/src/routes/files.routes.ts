import { Router } from 'express';
import { getAnyFile, getPublicFile } from '../controllers/files.controller.js';
import { requireRole } from '../middleware/auth.js';

export const filesRouter = Router();

filesRouter.get('/:id', getPublicFile, requireRole('ADMIN', 'MANAGER', 'STAFF'), getAnyFile);
