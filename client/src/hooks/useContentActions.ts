import { useState } from 'react';
import { api } from '../api/http';

interface Question {
  title: string;
  text: string;
  confirmText?: string;
  onConfirm: () => Promise<void>;
}

/** Publicar, despublicar e apagar um conteúdo, com confirmação quando os visitantes são afetados. */
export function useContentActions(path: string, onChanged: () => void) {
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  /** Pergunta a mostrar numa ConfirmDialog, ou null. */
  const [question, setQuestion] = useState<Question | null>(null);

  function clear() {
    setNotice('');
    setError('');
  }

  async function setStatus(id: number, status: 'DRAFT' | 'PUBLISHED', done: string) {
    const { warnings } = await api<{ warnings: string[] }>(`${path}/${id}/status`, 'PATCH', {
      status,
    });
    setNotice([done, ...warnings].join('. '));
    onChanged();
  }

  return {
    showNotice: (text: string) => {
      clear();
      setNotice(text);
    },
    notice,
    error,
    question,
    closeQuestion: () => setQuestion(null),
    publish: async (id: number) => {
      clear();
      try {
        await setStatus(id, 'PUBLISHED', 'Publicado');
      } catch (err) {
        setError((err as Error).message);
      }
    },
    askUnpublish: (id: number, title: string, text: string) => {
      clear();
      setQuestion({
        title,
        text,
        confirmText: 'Despublicar',
        onConfirm: () => setStatus(id, 'DRAFT', 'Passou a rascunho'),
      });
    },
    askRemove: (id: number, title: string, text: string) => {
      clear();
      setQuestion({
        title,
        text,
        onConfirm: async () => {
          const { result } = await api<{ result: string }>(`${path}/${id}`, 'DELETE');
          setNotice(result === 'archived' ? 'Tem histórico: foi arquivado' : 'Apagado');
          onChanged();
        },
      });
    },
  };
}
