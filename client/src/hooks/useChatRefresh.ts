import PubSub from 'pubsub-js';
import { useEffect, useRef } from 'react';
import { CHAT } from '../api/events';

/** Recarrega quando chega uma mensagem; de 10 em 10 segundos como reserva, sem tempo real. */
export function useChatRefresh(reload: () => void) {
  const latest = useRef(reload);
  useEffect(() => {
    latest.current = reload;
  });

  useEffect(() => {
    const token = PubSub.subscribe(CHAT, () => latest.current());
    const timer = setInterval(() => latest.current(), 10_000);
    return () => {
      PubSub.unsubscribe(token);
      clearInterval(timer);
    };
  }, []);
}
