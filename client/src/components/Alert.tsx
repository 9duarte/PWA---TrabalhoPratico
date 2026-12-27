const styles = {
  error: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300',
  success: 'bg-green-50 text-green-800 dark:bg-green-950 dark:text-green-300',
};

/** Mensagem de erro ou de sucesso. Não mostra nada sem texto. */
export function Alert({ kind = 'error', text }: { kind?: keyof typeof styles; text: string }) {
  if (!text) return null;
  return (
    <p
      role={kind === 'error' ? 'alert' : 'status'}
      className={`rounded-lg px-3 py-2 text-sm ${styles[kind]}`}
    >
      {text}
    </p>
  );
}
