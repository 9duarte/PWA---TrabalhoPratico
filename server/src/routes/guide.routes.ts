import { Router } from 'express';
import {
  getGuideChallenge,
  getGuidePoint,
  listGuidePoints,
} from '../controllers/guide.controller.js';
import {
  getGuideRoom,
  getGuideTrail,
  listGuideRooms,
  listGuideTrails,
} from '../controllers/guideSpaces.controller.js';

import { getGuideProduct, listGuideProducts } from '../controllers/guideProducts.controller.js';

export const guideRouter = Router();

guideRouter.get('/points', listGuidePoints);
guideRouter.get('/points/:code', getGuidePoint);
guideRouter.get('/rooms', listGuideRooms);
guideRouter.get('/rooms/:id', getGuideRoom);
guideRouter.get('/trails', listGuideTrails);
guideRouter.get('/trails/:id', getGuideTrail);
guideRouter.get('/products', listGuideProducts);
guideRouter.get('/products/:id', getGuideProduct);
guideRouter.get('/challenges/:id', getGuideChallenge);
