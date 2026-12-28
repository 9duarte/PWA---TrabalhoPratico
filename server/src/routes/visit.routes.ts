import { Router } from 'express';
import { chooseTrail, getVisit, markVisited, startVisit } from '../controllers/visit.controller.js';

export const visitRouter = Router();

visitRouter.get('/', getVisit);
visitRouter.post('/', startVisit);
visitRouter.post('/points/:code', markVisited);
visitRouter.put('/trail', chooseTrail);
