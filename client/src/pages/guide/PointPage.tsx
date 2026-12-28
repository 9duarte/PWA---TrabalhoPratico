import { useState } from 'react';
import { useParams } from 'react-router';
import type { GuidePoint } from '../../api/guide';
import { api } from '../../api/http';
import { categoryNames } from '../../api/points';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { PointContent } from '../../components/PointContent';
import { useApi } from '../../hooks/useApi';

export default function PointPage() {
  const { code } = useParams();
  // Mudar de ponto recomeça a página, sem mostrar dados do anterior
  return <Point key={code} code={code!} />;
}

function Point({ code }: { code: string }) {
  const [completed, setCompleted] = useState('');
  const [actionError, setActionError] = useState('');
  const { data, error, reload } = useApi<{ point: GuidePoint; visited: boolean }>(
    `/guide/points/${encodeURIComponent(code)}`,
  );

  async function markVisited() {
    setActionError('');
    try {
      const result = await api<{ completed: string | null }>(
        `/visit/points/${encodeURIComponent(code)}`,
        'POST',
        {},
      );
      setCompleted(result.completed ?? '');
      reload();
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Alert text={error || actionError} />
      <Alert kind="success" text={completed && `Parabéns! Concluiu o percurso "${completed}"`} />
      {!data && !error && <Loading />}
      {data && (
        <>
          <header>
            <h1>{data.point.title}</h1>
            <p className="text-sm">
              {categoryNames[data.point.category]} · {data.point.room.name}
            </p>
          </header>
          <PointContent point={data.point} />
          {data.visited ? (
            <p className="font-medium">✓ Visitado</p>
          ) : (
            <button className="btn btn-primary w-full" onClick={() => void markVisited()}>
              Marcar como visitado
            </button>
          )}
        </>
      )}
    </main>
  );
}
