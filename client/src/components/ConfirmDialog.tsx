import { useEffect, useId, useRef, useState } from 'react';
import { Alert } from './Alert';

interface Props {
  title: string;
  /** O que vai acontecer, por exemplo "fica arquivado se já tiver visitas". */
  text: string;
  confirmText?: string;
  /** Se falhar, a mensagem de erro aparece na janela, que continua aberta. */
  onConfirm: () => Promise<void>;
  onClose: () => void;
}

/** Pede confirmação antes de apagar. Mostrar só enquanto for precisa: {alvo && <ConfirmDialog … />} */
export function ConfirmDialog({ title, text, confirmText = 'Apagar', onConfirm, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');

  // showModal() prende o foco na janela e fecha com Esc
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);

  async function confirm() {
    setSending(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setSending(false);
    }
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby={id}
      onCancel={(event) => {
        // O React é que decide quando a janela desaparece
        event.preventDefault();
        if (!sending) onClose();
      }}
      className="card m-auto w-full max-w-sm space-y-4 text-inherit backdrop:bg-black/50"
    >
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      <p className="text-sm">{text}</p>
      <Alert text={error} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-secondary" disabled={sending} onClick={onClose}>
          Cancelar
        </button>
        <button
          type="button"
          className="btn btn-danger"
          disabled={sending}
          onClick={() => void confirm()}
        >
          {confirmText}
        </button>
      </div>
    </dialog>
  );
}
