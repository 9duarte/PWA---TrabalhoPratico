import { Router } from 'express';
import { getVisitSurvey, submitSurvey } from '../controllers/surveys.controller.js';
import { listVisitOrders, placeOrder } from '../controllers/orders.controller.js';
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
visitRouter.get('/survey', getVisitSurvey);
visitRouter.post('/survey', submitSurvey);
visitRouter.get('/orders', listVisitOrders);
visitRouter.post('/orders', placeOrder);
