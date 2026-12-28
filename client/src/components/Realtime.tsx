import PubSub from 'pubsub-js';
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { io, type Socket } from 'socket.io-client';
import type { Message } from '../api/chat';
import { CHAT, TOAST, type ToastData } from '../api/events';

/** Ligação em tempo real: passa os avisos do servidor para o PubSub e mostra os toasts. */
export function Realtime({ as }: { as: 'staff' | 'visitor' }) {
  const socket = useRef<Socket | null>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const connection = io({ path: '/api/socket.io', auth: { as }, autoConnect: false });
    socket.current = connection;
    const chatPage = as === 'staff' ? '/admin/conversas' : '/chat';

    connection.on('chat:message', (event: { conversationId: number; message: Message }) => {
      PubSub.publish(CHAT, event);
      const fromOther = event.message.sender === (as === 'staff' ? 'VISITOR' : 'STAFF');
      if (fromOther && window.location.pathname !== chatPage) {
        const text = as === 'staff' ? 'Nova mensagem de um visitante' : 'O museu respondeu-lhe';
        PubSub.publish(TOAST, { text, to: chatPage } satisfies ToastData);
      }
    });
    // Outros avisos prontos a mostrar (por exemplo, encomendas)
    connection.on('toast', (data: ToastData) => PubSub.publish(TOAST, data));

    return () => {
      connection.disconnect();
    };
  }, [as]);

  // Um visitante só consegue ligar depois de iniciar a visita: volta a tentar ao mudar de página
  useEffect(() => {
    if (!socket.current?.active) socket.current?.connect();
  }, [pathname, as]);

  return null;
}
