import { Router } from 'express';
import { getGuidePoint, listGuidePoints } from '../controllers/guide.controller.js';

export const guideRouter = Router();

guideRouter.get('/points', listGuidePoints);
guideRouter.get('/points/:code', getGuidePoint);
