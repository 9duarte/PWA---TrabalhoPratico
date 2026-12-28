import { Router } from 'express';
import { getVisit, startVisit } from '../controllers/visit.controller.js';

export const visitRouter = Router();

visitRouter.get('/', getVisit);
visitRouter.post('/', startVisit);
