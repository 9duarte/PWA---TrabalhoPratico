/** Conversa entre um visitante e a equipa do museu. */
import type { ChatSender } from '../generated/prisma/client.js';
import { prisma } from '../models/prisma.js';
import { notifyStaff, notifyVisitor } from '../sockets/index.js';

export const messageFields = { id: true, sender: true, body: true, createdAt: true } as const;

/** Grava a mensagem e avisa os dois lados. A conversa nasce com a primeira mensagem. */
export async function postMessage(
  sessionId: string,
  sender: ChatSender,
  body: string,
  userId?: number,
) {
  const conversation = await prisma.conversation.upsert({
    where: { sessionId },
    create: { sessionId },
    update: { updatedAt: new Date() },
  });
  const message = await prisma.message.create({
    data: { conversationId: conversation.id, sender, body, userId },
    select: messageFields,
  });
  const event = { conversationId: conversation.id, message };
  notifyStaff('chat:message', event);
  notifyVisitor(sessionId, 'chat:message', event);
  return message;
}
