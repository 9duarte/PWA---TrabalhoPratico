import type { Challenge } from '../api/challenges';
import { api } from '../api/http';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';
import { Select } from './Select';
import { TextArea } from './TextArea';

interface Props {
  /** null para criar um desafio novo. */
  challenge: Challenge | null;
  points: Record<string, string>;
  onSaved: () => void;
  onClose: () => void;
}

const POSITIONS = [0, 1, 2, 3];

export function ChallengeForm({ challenge, points, onSaved, onClose }: Props) {
  const answered = Boolean(challenge?._count.answers);
  const { onSubmit, sending, error } = useSubmit(async (values) => {
    // As opções vazias ficam de fora; a certa é contada entre as preenchidas
    const filled = POSITIONS.filter((i) => values[`option${i}`]?.trim());
    const correctIndex = filled.indexOf(Number(values.correct));
    if (filled.length < 2) throw new Error('Escreva pelo menos duas opções');
    if (correctIndex < 0) throw new Error('A resposta certa está vazia');

    const body = {
      ...values,
      options: filled.map((i) => values[`option${i}`]),
      correctIndex,
    };
    await api(
      challenge ? `/challenges/${challenge.id}` : '/challenges',
      challenge ? 'PUT' : 'POST',
      body,
    );
    onSaved();
  });

  const correct = Math.max(0, challenge?.options.findIndex((option) => option.isCorrect) ?? 0);

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      {answered && (
        <p className="text-sm">
          Este desafio já tem respostas: só pode mudar o título e a explicação.
        </p>
      )}
      <Field label="Título" name="title" defaultValue={challenge?.title} maxLength={150} required />
      <label className="block text-sm font-medium">
        Ponto de interesse
        <Select
          name="pointId"
          options={points}
          empty="Escolher ponto"
          defaultValue={challenge?.pointId ?? ''}
          required
        />
      </label>
      <TextArea
        label="Pergunta"
        name="question"
        rows={2}
        defaultValue={challenge?.question}
        readOnly={answered}
        required
      />
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Opções (2 a 4); assinale a certa</legend>
        {POSITIONS.map((i) => (
          <div key={i} className="flex items-center gap-2">
            <input
              type="radio"
              name="correct"
              value={i}
              defaultChecked={i === correct}
              aria-label={`Opção ${i + 1} está certa`}
            />
            <input
              name={`option${i}`}
              className="field"
              aria-label={`Opção ${i + 1}`}
              defaultValue={challenge?.options[i]?.text}
              readOnly={answered}
              maxLength={190}
              required={i < 2}
            />
          </div>
        ))}
      </fieldset>
      <Field
        label="Pontos"
        name="score"
        type="number"
        min={1}
        max={100}
        defaultValue={challenge?.score ?? 10}
        readOnly={answered}
        required
      />
      <TextArea
        label="Explicação (opcional, mostrada depois de responder)"
        name="explanation"
        rows={2}
        defaultValue={challenge?.explanation ?? ''}
      />
      <Alert text={error} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button disabled={sending} className="btn btn-primary">
          Guardar
        </button>
      </div>
    </form>
  );
}
