import { Router } from 'express';
import { changePassword, updateProfile } from '../controllers/profile.controller.js';
import { requireAuth } from '../middleware/auth.js';

export const profileRouter = Router();

profileRouter.use(requireAuth);
profileRouter.patch('/', updateProfile);
profileRouter.put('/password', changePassword);
