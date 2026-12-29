import { Router } from 'express';
import { showStats } from '../controllers/stats.controller.js';
import { requireRole } from '../middleware/auth.js';

export const statsRouter = Router();

statsRouter.get('/', requireRole('ADMIN', 'MANAGER'), showStats);
