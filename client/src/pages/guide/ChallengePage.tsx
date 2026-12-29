import { useState } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../../api/http';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { useApi } from '../../hooks/useApi';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useSubmit } from '../../hooks/useSubmit';

interface Data {
  challenge: {
    title: string;
    question: string;
    score: number;
    point: { code: string; title: string };
    options: { id: number; text: string }[];
  };
  result: {
    optionId: number;
    correct: boolean;
    pointsAwarded: number;
    correctOptionId: number;
    explanation: string | null;
  } | null;
}

export default function ChallengePage() {
  const { id } = useParams();
  return <Challenge key={id} id={id!} />;
}

function Challenge({ id }: { id: string }) {
  const { data, error, reload } = useApi<Data>(`/guide/challenges/${encodeURIComponent(id)}`);
  usePageMeta(data?.challenge.title);
  const [completed, setCompleted] = useState('');
  const send = useSubmit(async (values) => {
    if (!values.option) throw new Error('Escolha uma opção');
    const response = await api<{ completed: string | null }>(`/visit/challenges/${id}`, 'POST', {
      optionId: Number(values.option),
    });
    setCompleted(response.completed ?? '');
    reload();
  });

  if (!data) {
    return (
      <main className="mx-auto max-w-3xl p-4">{error ? <Alert text={error} /> : <Loading />}</main>
    );
  }
  const { challenge, result } = data;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <header>
        <h1>{challenge.title}</h1>
        <p className="text-sm">
          <Link to={`/p/${challenge.point.code}`} className="link">
            {challenge.point.title}
          </Link>{' '}
          · vale {challenge.score} pontos
        </p>
      </header>
      <Alert kind="success" text={completed && `Parabéns! Concluiu o percurso "${completed}"`} />

      <form onSubmit={send.onSubmit} className="card space-y-3">
        <fieldset className="space-y-2" disabled={Boolean(result)}>
          <legend className="mb-2 font-medium">{challenge.question}</legend>
          {challenge.options.map((option) => (
            <label key={option.id} className="flex items-center gap-3 py-1">
              <input
                type="radio"
                name="option"
                value={option.id}
                defaultChecked={result?.optionId === option.id}
              />
              {option.text}
              {result?.correctOptionId === option.id && <strong> ✓ certa</strong>}
            </label>
          ))}
        </fieldset>
        <Alert text={send.error} />
        {!result && (
          <button disabled={send.sending} className="btn btn-primary w-full">
            Responder
          </button>
        )}
      </form>

      {result && (
        <div className="card space-y-2">
          <p className="font-semibold">
            {result.correct ? `Certo! Ganhou ${result.pointsAwarded} pontos` : 'Resposta errada'}
          </p>
          {result.explanation && <p>{result.explanation}</p>}
          <Link to="/visita" className="link">
            Ver a minha visita
          </Link>
        </div>
      )}
    </main>
  );
}
