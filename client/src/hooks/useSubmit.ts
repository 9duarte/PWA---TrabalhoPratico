import { useState, type FormEvent } from 'react';

/** Envia um formulário: trata do estado "a enviar" e das mensagens de erro e de sucesso. */
export function useSubmit(
  action: (data: Record<string, string>, form: HTMLFormElement) => Promise<string | void>,
) {
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setError('');
    setSuccess('');
    try {
      const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
      setSuccess((await action(data, form)) ?? '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível concluir');
    }
    setSending(false);
  }

  return { onSubmit, sending, error, success };
}
