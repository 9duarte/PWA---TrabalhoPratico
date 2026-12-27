import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import { authRouter } from './auth.routes.js';
import { pointsRouter } from './points.routes.js';
import { profileRouter } from './profile.routes.js';
import { usersRouter } from './users.routes.js';

export const router = Router();

router.get('/health', getHealth);
router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/profile', profileRouter);
router.use('/points', pointsRouter);
