import { useState } from 'react';
import { Link, useParams } from 'react-router';
import type { GuidePointSummary } from '../../api/guide';
import { api } from '../../api/http';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { PointCard } from '../../components/PointCard';
import { useApi } from '../../hooks/useApi';
import { usePageMeta } from '../../hooks/usePageMeta';

interface TrailDetails {
  trail: {
    id: number;
    name: string;
    description: string;
    durationMinutes: number;
    points: (GuidePointSummary & { visited: boolean })[];
  };
  /** Se é o percurso escolhido na visita em curso. */
  active: boolean;
  /** Pontos e desafios feitos; null se ainda não há visita. */
  progress: { done: number; total: number } | null;
}

export default function TrailPage() {
  const { id } = useParams();
  const { data, error, reload } = useApi<TrailDetails>(`/guide/trails/${encodeURIComponent(id!)}`);
  usePageMeta(data?.trail.name, data?.trail.description);
  const [completed, setCompleted] = useState('');
  const [actionError, setActionError] = useState('');

  /** Escolhe este percurso; se ainda não houver visita, a API inicia uma. */
  async function follow(trailId: number) {
    setActionError('');
    try {
      const result = await api<{ completed: string | null }>('/visit/trail', 'PUT', { trailId });
      setCompleted(result.completed ?? '');
    } catch (err) {
      setActionError((err as Error).message);
    }
    reload();
  }

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Link to="/percursos" className="link text-sm">
        ← Todos os percursos
      </Link>
      <Alert text={error || actionError} />
      <Alert kind="success" text={completed && `Parabéns! Concluiu o percurso "${completed}"`} />
      {!data && !error && <Loading />}
      {data && (
        <>
          <header>
            <h1>{data.trail.name}</h1>
            <p className="text-sm">
              {data.trail.points.length} {data.trail.points.length === 1 ? 'ponto' : 'pontos'} ·{' '}
              {data.trail.durationMinutes} min
            </p>
          </header>
          <p className="whitespace-pre-line">{data.trail.description}</p>

          {data.active && data.progress ? (
            <section className="card space-y-2" aria-label="Progresso">
              <progress
                className="w-full accent-amber-800"
                value={data.progress.done}
                max={data.progress.total || 1}
                aria-label="Progresso no percurso"
              />
              <p className="text-sm">
                {data.progress.done} de {data.progress.total} pontos e desafios feitos ·{' '}
                <Link to="/visita" className="link">
                  A minha visita
                </Link>
              </p>
            </section>
          ) : (
            <button
              type="button"
              className="btn btn-primary w-full"
              onClick={() => void follow(data.trail.id)}
            >
              Seguir este percurso
            </button>
          )}

          <ol className="space-y-3">
            {data.trail.points.map((point, index) => (
              <li key={point.id}>
                <PointCard point={point} position={index + 1} visited={point.visited} />
              </li>
            ))}
          </ol>
        </>
      )}
    </main>
  );
}
