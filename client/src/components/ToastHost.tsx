import PubSub from 'pubsub-js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { TOAST, type ToastData } from '../api/events';

/** Mostra os avisos publicados no tópico "toast". */
export function ToastHost() {
  const [toasts, setToasts] = useState<(ToastData & { id: number })[]>([]);

  useEffect(() => {
    let nextId = 0;
    const token = PubSub.subscribe(TOAST, (_topic, data: ToastData) => {
      const id = nextId++;
      setToasts((current) => [...current, { ...data, id }]);
      setTimeout(() => setToasts((current) => current.filter((t) => t.id !== id)), 6000);
    });
    return () => void PubSub.unsubscribe(token);
  }, []);

  return (
    <div aria-live="polite" className="fixed inset-x-4 top-16 z-50 space-y-2 sm:left-auto sm:w-80">
      {toasts.map((toast) => (
        <div key={toast.id} className="card py-3 text-sm shadow-lg">
          {toast.to ? (
            <Link to={toast.to} className="link">
              {toast.text}
            </Link>
          ) : (
            toast.text
          )}
        </div>
      ))}
    </div>
  );
}
