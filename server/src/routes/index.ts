import { Router } from 'express';
import { getHealth } from '../controllers/health.controller.js';
import { filesRouter } from './files.routes.js';
import { museumRouter } from './museum.routes.js';
import { roomsRouter } from './rooms.routes.js';
import { trailsRouter } from './trails.routes.js';
import { authRouter } from './auth.routes.js';
import { guideRouter } from './guide.routes.js';
import { visitRouter } from './visit.routes.js';
import { challengesRouter } from './challenges.routes.js';
import { pointsRouter } from './points.routes.js';
import { profileRouter } from './profile.routes.js';
import { usersRouter } from './users.routes.js';

export const router = Router();

router.get('/health', getHealth);
router.use('/museum', museumRouter);
router.use('/files', filesRouter);
router.use('/rooms', roomsRouter);
router.use('/trails', trailsRouter);
router.use('/auth', authRouter);
router.use('/users', usersRouter);
router.use('/profile', profileRouter);
router.use('/points', pointsRouter);
router.use('/challenges', challengesRouter);
router.use('/guide', guideRouter);
router.use('/visit', visitRouter);
