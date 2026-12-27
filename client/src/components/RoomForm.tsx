import { api } from '../api/http';
import type { Room } from '../api/rooms';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';
import { TextArea } from './TextArea';

interface Props {
  /** null para criar uma sala nova. */
  room: Room | null;
  onSaved: () => void;
  onClose: () => void;
}

export function RoomForm({ room, onSaved, onClose }: Props) {
  const { onSubmit, sending, error } = useSubmit(async (data) => {
    await api(room ? `/rooms/${room.id}` : '/rooms', room ? 'PUT' : 'POST', data);
    onSaved();
  });

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      <h2 className="font-semibold">{room ? `Editar ${room.name}` : 'Nova sala'}</h2>
      <Field
        label="Nome"
        name="name"
        defaultValue={room?.name}
        minLength={2}
        maxLength={150}
        required
      />
      <TextArea
        label="Descrição"
        name="description"
        defaultValue={room?.description}
        maxLength={5000}
        required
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
