import { api } from '../api/http';
import { categoryNames, type Point } from '../api/points';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';
import { Select } from './Select';

interface Props {
  /** null para criar um ponto novo. */
  point: Point | null;
  rooms: Record<string, string>;
  onSaved: () => void;
  onClose: () => void;
}

export function PointForm({ point, rooms, onSaved, onClose }: Props) {
  const { onSubmit, sending, error } = useSubmit(async (data) => {
    await api(point ? `/points/${point.id}` : '/points', point ? 'PUT' : 'POST', data);
    onSaved();
  });

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <Field label="Título" name="title" defaultValue={point?.title} maxLength={150} required />
      </div>
      <label className="text-sm font-medium">
        Sala
        <Select
          name="roomId"
          options={rooms}
          empty="Escolher sala"
          defaultValue={point?.roomId ?? ''}
          required
        />
      </label>
      <label className="text-sm font-medium">
        Categoria
        <Select name="category" options={categoryNames} defaultValue={point?.category} />
      </label>
      <label className="text-sm font-medium sm:col-span-2">
        Descrição
        <textarea
          name="description"
          className="field"
          rows={5}
          maxLength={5000}
          defaultValue={point?.description}
          required
        />
      </label>
      <div className="flex items-end justify-end gap-2 sm:col-span-2">
        <Alert text={error} />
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
