import { useState } from 'react';
import { contentStatusNames } from '../../api/content';
import type { Room } from '../../api/rooms';
import { Alert } from '../../components/Alert';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, type Column, type Filter } from '../../components/DataTable';
import { RoomForm } from '../../components/RoomForm';
import { RowActions } from '../../components/RowActions';
import { useContentActions } from '../../hooks/useContentActions';
import { useList } from '../../hooks/useList';

const { DRAFT, PUBLISHED } = contentStatusNames;
const filters: Filter[] = [
  {
    name: 'status',
    label: 'Estado',
    empty: 'Todos os estados',
    options: { DRAFT, PUBLISHED },
  },
];

export default function RoomsPage() {
  const list = useList<Room>('/rooms', 'name');
  const actions = useContentActions('/rooms', list.reload);
  // null: formulário fechado; 'new': sala nova
  const [editing, setEditing] = useState<Room | 'new' | null>(null);

  const columns: Column<Room>[] = [
    { title: 'Nome', sort: 'name', render: (room) => room.name },
    { title: 'Pontos', render: (room) => room._count.points },
    { title: 'Estado', sort: 'status', render: (room) => contentStatusNames[room.status] },
    {
      title: 'Ações',
      render: (room) => (
        <RowActions
          name={room.name}
          status={room.status}
          onEdit={() => setEditing(room)}
          onPublish={() => void actions.publish(room.id)}
          onUnpublish={() =>
            actions.askUnpublish(
              room.id,
              `Despublicar "${room.name}"?`,
              'Os visitantes deixam de ver a sala e todos os pontos que estão nela.',
            )
          }
          onRemove={() =>
            actions.askRemove(
              room.id,
              `Apagar "${room.name}"?`,
              'Só é possível se a sala não tiver pontos. Não pode ser desfeito.',
            )
          }
        />
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1>Salas</h1>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          Nova sala
        </button>
      </div>

      {editing && (
        <RoomForm
          // Recria o formulário ao mudar de sala
          key={editing === 'new' ? 'new' : editing.id}
          room={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            list.reload();
          }}
        />
      )}

      <Alert text={actions.error} />
      <Alert kind="success" text={actions.notice} />
      <DataTable
        list={list}
        columns={columns}
        filters={filters}
        searchPlaceholder="Nome ou descrição"
      />
      {actions.question && <ConfirmDialog {...actions.question} onClose={actions.closeQuestion} />}
    </main>
  );
}
