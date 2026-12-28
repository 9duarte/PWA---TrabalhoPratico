import { useState } from 'react';
import { api } from '../api/http';
import type { Trail, TrailPoint } from '../api/trails';
import { useApi } from '../hooks/useApi';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';
import { PointSequence } from './PointSequence';
import { TextArea } from './TextArea';

interface Props {
  /** null para criar um percurso novo. */
  trail: Trail | null;
  /** Recebe os avisos da API, por exemplo se o percurso passou a rascunho. */
  onSaved: (warnings: string[]) => void;
  onClose: () => void;
}

export function TrailForm({ trail, onSaved, onClose }: Props) {
  const available = useApi<{ points: TrailPoint[] }>('/trails/points');
  const [points, setPoints] = useState(trail?.points ?? []);
  const { onSubmit, sending, error } = useSubmit(async (data) => {
    const { warnings } = await api<{ warnings: string[] }>(
      trail ? `/trails/${trail.id}` : '/trails',
      trail ? 'PUT' : 'POST',
      { ...data, pointIds: points.map((point) => point.id) },
    );
    onSaved(warnings);
  });

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      <h2 className="font-semibold">{trail ? `Editar ${trail.name}` : 'Novo percurso'}</h2>
      <Field
        label="Nome"
        name="name"
        defaultValue={trail?.name}
        minLength={2}
        maxLength={150}
        required
      />
      <TextArea
        label="Descrição"
        name="description"
        defaultValue={trail?.description}
        maxLength={5000}
        required
      />
      <Field
        label="Duração estimada (minutos)"
        name="durationMinutes"
        type="number"
        min={1}
        max={600}
        defaultValue={trail?.durationMinutes}
        required
      />
      <PointSequence available={available.data?.points ?? []} value={points} onChange={setPoints} />
      <Alert text={error || available.error} />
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
