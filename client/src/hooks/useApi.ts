import { useEffect, useState } from 'react';
import { api } from '../api/http';

/** Vai buscar dados à API e volta a pedi-los quando o caminho muda ou com reload(). */
export function useApi<T>(path: string) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // Ignora respostas de pedidos já ultrapassados (por exemplo, enquanto se escreve na pesquisa)
    let current = true;
    api<T>(path)
      .then((result) => {
        if (!current) return;
        setData(result);
        setError('');
      })
      .catch((err: Error) => current && setError(err.message));
    return () => {
      current = false;
    };
  }, [path, version]);

  return { data, error, reload: () => setVersion((v) => v + 1) };
}
