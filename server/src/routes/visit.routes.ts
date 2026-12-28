import { Router } from 'express';
import {
  answer,
  chooseTrail,
  getVisit,
  markVisited,
  startVisit,
} from '../controllers/visit.controller.js';

export const visitRouter = Router();

visitRouter.get('/', getVisit);
visitRouter.post('/', startVisit);
visitRouter.post('/points/:code', markVisited);
visitRouter.put('/trail', chooseTrail);
visitRouter.post('/challenges/:id', answer);
