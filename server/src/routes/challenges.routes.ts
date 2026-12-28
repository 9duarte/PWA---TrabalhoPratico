import { Router } from 'express';
import {
  addChallenge,
  changeChallengeStatus,
  listChallengePoints,
  listChallenges,
  removeChallenge,
  updateChallenge,
} from '../controllers/challenges.controller.js';
import { requireRole } from '../middleware/auth.js';

export const challengesRouter = Router();

const managers = requireRole('ADMIN', 'MANAGER');

challengesRouter.use(requireRole('ADMIN', 'MANAGER', 'STAFF'));
challengesRouter.get('/', listChallenges);
challengesRouter.get('/points', listChallengePoints);
challengesRouter.post('/', addChallenge);
challengesRouter.put('/:id', updateChallenge);
challengesRouter.patch('/:id/status', managers, changeChallengeStatus);
challengesRouter.delete('/:id', managers, removeChallenge);
