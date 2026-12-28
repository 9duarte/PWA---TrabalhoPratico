import { useEffect, useRef } from 'react';
import type { Message } from '../api/chat';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';

interface Props {
  messages: Message[];
  /** De que lado está quem lê. */
  mine: Message['sender'];
  onSend?: (body: string) => Promise<void>;
}

export function ChatThread({ messages, mine, onSend }: Props) {
  const end = useRef<HTMLDivElement>(null);
  const { onSubmit, sending, error } = useSubmit(async (values, form) => {
    await onSend!(values.body!);
    form.reset();
  });

  // Acompanha a mensagem mais recente
  useEffect(() => {
    end.current?.scrollIntoView?.({ block: 'nearest' });
  }, [messages.length]);

  return (
    <div className="card space-y-3">
      <ul className="max-h-96 space-y-2 overflow-y-auto">
        {messages.map((message) => (
          <li key={message.id} className={message.sender === mine ? 'text-right' : ''}>
            <span
              className={`inline-block max-w-[85%] rounded-2xl px-3 py-2 text-left break-words whitespace-pre-line ${
                message.sender === mine
                  ? 'bg-amber-800 text-white'
                  : 'bg-stone-200 dark:bg-stone-800'
              }`}
            >
              {message.body}
            </span>
            <time className="block text-xs">
              {new Date(message.createdAt).toLocaleString('pt-PT', {
                dateStyle: 'short',
                timeStyle: 'short',
              })}
            </time>
          </li>
        ))}
      </ul>
      {messages.length === 0 && <p className="text-sm">Ainda não há mensagens.</p>}
      <div ref={end} />
      {onSend && (
        <form onSubmit={onSubmit} className="flex gap-2">
          <input name="body" className="field" aria-label="Mensagem" maxLength={1000} required />
          <button disabled={sending} className="btn btn-primary mt-1">
            Enviar
          </button>
        </form>
      )}
      <Alert text={error} />
    </div>
  );
}
