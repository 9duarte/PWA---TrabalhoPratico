import { Router } from 'express';
import {
  getConversation,
  getMyChat,
  listConversations,
  replyToConversation,
  sendAsVisitor,
} from '../controllers/chat.controller.js';
import { requireRole } from '../middleware/auth.js';

export const chatRouter = Router();
chatRouter.get('/', getMyChat);
chatRouter.post('/messages', sendAsVisitor);

export const conversationsRouter = Router();
conversationsRouter.use(requireRole('ADMIN', 'MANAGER', 'STAFF'));
conversationsRouter.get('/', listConversations);
conversationsRouter.get('/:id', getConversation);
conversationsRouter.post('/:id/messages', replyToConversation);
