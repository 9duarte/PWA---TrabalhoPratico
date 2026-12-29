import { Router } from 'express';
import { listSurveys } from '../controllers/surveys.controller.js';
import { requireRole } from '../middleware/auth.js';

export const surveysRouter = Router();

// Só consulta: as avaliações não se editam nem se apagam
surveysRouter.get('/', requireRole('ADMIN', 'MANAGER'), listSurveys);
