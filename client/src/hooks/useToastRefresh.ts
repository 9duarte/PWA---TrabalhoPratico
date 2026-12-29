import PubSub from 'pubsub-js';
import { useEffect, useRef } from 'react';
import { TOAST, type ToastData } from '../api/events';

/** Recarrega a página aberta quando chega um aviso que aponta para ela. */
export function useToastRefresh(page: string, reload: () => void) {
  const latest = useRef(reload);
  useEffect(() => {
    latest.current = reload;
  });

  useEffect(() => {
    const token = PubSub.subscribe(TOAST, (_topic, data: ToastData) => {
      if (data.to === page) latest.current();
    });
    return () => void PubSub.unsubscribe(token);
  }, [page]);
}
