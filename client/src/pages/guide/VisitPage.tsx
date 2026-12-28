import { useState } from 'react';
import { Link } from 'react-router';
import type { Visit } from '../../api/guide';
import { api } from '../../api/http';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { Select } from '../../components/Select';
import { useApi } from '../../hooks/useApi';

export default function VisitPage() {
  const { data, error, reload } = useApi<{ visit: Visit | null }>('/visit');
  const trails =
    useApi<{ trails: { id: number; name: string }[] }>('/guide/trails').data?.trails ?? [];
  const [actionError, setActionError] = useState('');
  const [completed, setCompleted] = useState('');

  async function run(action: () => Promise<{ completed?: string | null }>) {
    setActionError('');
    try {
      setCompleted((await action()).completed ?? '');
    } catch (err) {
      setActionError((err as Error).message);
    }
    reload();
  }

  const visit = data?.visit;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>A minha visita</h1>
      <Alert text={error || actionError} />
      <Alert kind="success" text={completed && `Parabéns! Concluiu o percurso "${completed}"`} />
      {!data && !error && <Loading />}

      {data && !visit && (
        <div className="card space-y-3">
          <p>A visita guarda o que viu e a sua pontuação durante 24 horas, sem conta.</p>
          <button
            className="btn btn-primary"
            onClick={() => void run(() => api('/visit', 'POST', {}))}
          >
            Iniciar visita
          </button>
        </div>
      )}

      {visit && (
        <>
          <p className="card text-lg">
            Pontuação: <strong>{visit.score}</strong> · {visit.visits.length} pontos visitados
          </p>

          <section className="card space-y-3">
            <h2 className="font-semibold">Percurso</h2>
            <Select
              aria-label="Percurso"
              empty="Sem percurso"
              options={Object.fromEntries(trails.map((trail) => [trail.id, trail.name]))}
              value={visit.activeTrailId ?? ''}
              onChange={(e) => {
                const trailId = e.target.value ? Number(e.target.value) : null;
                void run(() => api('/visit/trail', 'PUT', { trailId }));
              }}
            />
            {visit.trail && (
              <>
                <progress
                  className="w-full accent-amber-800"
                  value={visit.trail.done}
                  max={visit.trail.total || 1}
                  aria-label="Progresso no percurso"
                />
                <p className="text-sm">
                  {visit.trail.done} de {visit.trail.total} feitos
                </p>
                <ol className="space-y-2">
                  {visit.trail.points.map((point) => (
                    <li key={point.id}>
                      <Link to={`/p/${point.code}`} className="link">
                        {point.visited ? '✓ ' : '○ '}
                        {point.title}
                      </Link>
                      <ul className="ml-6 text-sm">
                        {point.challenges.map((challenge) => (
                          <li key={challenge.id}>
                            <Link to={`/desafios/${challenge.id}`} className="link">
                              {challenge.answered ? '✓ ' : '○ '}
                              Desafio: {challenge.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ol>
              </>
            )}
          </section>

          <section className="card space-y-2">
            <h2 className="font-semibold">Distinções</h2>
            {visit.completions.length === 0 && <p className="text-sm">Ainda não tem distinções.</p>}
            <ul>
              {visit.completions.map(({ trail }) => (
                <li key={trail.id}>🏅 {trail.name}</li>
              ))}
            </ul>
          </section>

          <section className="card space-y-2">
            <h2 className="font-semibold">Pontos visitados</h2>
            <ul>
              {visit.visits.map(({ point }) => (
                <li key={point.code}>
                  <Link to={`/p/${point.code}`} className="link">
                    {point.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>

          <section className="card space-y-2">
            <h2 className="font-semibold">Desafios respondidos</h2>
            <ul>
              {visit.answers.map((answer) => (
                <li key={answer.challenge.id}>
                  {answer.challenge.title}:{' '}
                  {answer.correct ? `certo (+${answer.pointsAwarded})` : 'errado'}
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </main>
  );
}
