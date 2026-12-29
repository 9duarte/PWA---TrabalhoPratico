/**
 * Tempo real (Socket.IO). Só leva avisos do servidor para os browsers; tudo o que é enviado
 * pelos utilizadores entra pela API REST, onde é validado.
 */
import type { Server as HttpServer } from 'node:http';
import { Server, type Socket } from 'socket.io';
import { env } from '../config/env.js';
import { prisma } from '../models/prisma.js';
import { readSession } from '../services/session.js';
import { readVisitorId } from '../services/visitor.js';

let io: Server | null = null;

const parseCookies = (header = '') =>
  Object.fromEntries(
    header.split(';').map((part) => {
      const [name, ...value] = part.trim().split('=');
      return [name!, decodeURIComponent(value.join('='))];
    }),
  );

/** Salas a que o socket pertence, ou null se não tiver sessão válida. */
async function roomsFor(socket: Socket): Promise<string[] | null> {
  const cookies = parseCookies(socket.handshake.headers.cookie);

  if (socket.handshake.auth.as === 'staff') {
    const session = readSession({ cookies } as never);
    const user = session && (await prisma.user.findUnique({ where: { id: session.userId } }));
    const valid = user?.status === 'ACTIVE' && user.tokenVersion === session!.version;
    if (!valid) return null;
    const rooms = ['staff', `user:${user.id}`];
    // As encomendas são só para quem as pode consultar
    return user.role === 'STAFF' ? rooms : [...rooms, 'managers'];
  }

  const id = readVisitorId(cookies);
  const visit = id && (await prisma.visitorSession.findUnique({ where: { id } }));
  return visit && visit.expiresAt > new Date() ? [`visitor:${visit.id}`] : null;
}

export function initSockets(server: HttpServer) {
  // Debaixo de /api para os cookies de sessão seguirem com o pedido
  io = new Server(server, {
    path: '/api/socket.io',
    cors: { origin: env.CLIENT_URL, credentials: true },
  });
  io.use((socket, next) => {
    roomsFor(socket)
      .then(async (rooms) => {
        if (!rooms) return next(new Error('Sem sessão'));
        await socket.join(rooms);
        next();
      })
      .catch(next);
  });
  return io;
}

// Sem servidor de sockets (testes), os avisos são ignorados
export const notifyStaff = (event: string, payload: unknown) => {
  io?.to('staff').emit(event, payload);
};

/** Só Administradores e Gestores. */
export const notifyManagers = (event: string, payload: unknown) => {
  io?.to('managers').emit(event, payload);
};

export const notifyVisitor = (sessionId: string, event: string, payload: unknown) => {
  io?.to(`visitor:${sessionId}`).emit(event, payload);
};

/** Corta as ligações de um funcionário desativado ou que mudou a password. */
export const disconnectUser = (userId: number) => {
  io?.in(`user:${userId}`).disconnectSockets(true);
};
