import { Router } from 'express';
import {
  getGuideChallenge,
  getGuidePoint,
  listGuidePoints,
  listGuideTrails,
} from '../controllers/guide.controller.js';

export const guideRouter = Router();

guideRouter.get('/points', listGuidePoints);
guideRouter.get('/points/:code', getGuidePoint);
guideRouter.get('/trails', listGuideTrails);
guideRouter.get('/challenges/:id', getGuideChallenge);
