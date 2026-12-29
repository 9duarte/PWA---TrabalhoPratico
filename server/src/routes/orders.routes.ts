import { Router } from 'express';
import { changeOrderStatus, listOrders } from '../controllers/orders.controller.js';
import { requireRole } from '../middleware/auth.js';

export const ordersRouter = Router();

ordersRouter.use(requireRole('ADMIN', 'MANAGER'));
ordersRouter.get('/', listOrders);
ordersRouter.patch('/:id/status', changeOrderStatus);
