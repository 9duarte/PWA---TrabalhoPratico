import type { Request, Response } from 'express';
import { z } from 'zod';
import type { SessionUser } from '../middleware/auth.js';
import { prisma } from '../models/prisma.js';
import { messageFields, postMessage } from '../services/chat.js';
import { HttpError } from '../services/errors.js';
import { findVisitor, startVisitor } from '../services/visitor.js';

const id = z.coerce.number().int().positive();
const messageSchema = z.object({ body: z.string().trim().min(1).max(1000) });
const oldestFirst = { orderBy: { id: 'asc' as const }, select: messageFields };

/** Histórico do próprio visitante. */
export async function getMyChat(req: Request, res: Response) {
  const visitor = await findVisitor(req);
  const conversation =
    visitor &&
    (await prisma.conversation.findUnique({
      where: { sessionId: visitor.id },
      select: { messages: oldestFirst },
    }));
  res.json({ messages: conversation?.messages ?? [] });
}

export async function sendAsVisitor(req: Request, res: Response) {
  const { body } = messageSchema.parse(req.body);
  const visitor = (await findVisitor(req)) ?? (await startVisitor(res));
  res.status(201).json({ message: await postMessage(visitor.id, 'VISITOR', body) });
}

/** Conversas, da mais recente para a mais antiga, com a última mensagem. */
export async function listConversations(req: Request, res: Response) {
  const page = id.default(1).parse(req.query.page);
  const pageSize = 20;
  const [rows, total] = await Promise.all([
    prisma.conversation.findMany({
      orderBy: { updatedAt: 'desc' },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        updatedAt: true,
        messages: { orderBy: { id: 'desc' }, take: 1, select: messageFields },
      },
    }),
    prisma.conversation.count(),
  ]);
  const items = rows.map(({ messages, ...conversation }) => ({
    ...conversation,
    last: messages[0] ?? null,
  }));
  res.json({ items, total, page, pageSize });
}

async function findConversation(conversationId: number) {
  const conversation = await prisma.conversation.findUnique({
    where: { id: conversationId },
    select: {
      sessionId: true,
      session: { select: { expiresAt: true } },
      messages: oldestFirst,
    },
  });
  if (!conversation) throw new HttpError(404, 'Conversa não encontrada');
  return { ...conversation, open: conversation.session.expiresAt > new Date() };
}

export async function getConversation(req: Request, res: Response) {
  const { messages, open } = await findConversation(id.parse(req.params.id));
  res.json({ messages, open });
}

export async function replyToConversation(req: Request, res: Response) {
  const { body } = messageSchema.parse(req.body);
  const { sessionId, open } = await findConversation(id.parse(req.params.id));
  // O visitante já não conseguiria ler a resposta
  if (!open) throw new HttpError(409, 'A visita terminou: a conversa está só para consulta');
  const { id: userId } = res.locals.user as SessionUser;
  res.status(201).json({ message: await postMessage(sessionId, 'STAFF', body, userId) });
}
