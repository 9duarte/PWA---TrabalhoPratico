import { useState } from 'react';
import { contentStatusNames } from '../../api/content';
import type { Trail } from '../../api/trails';
import { Alert } from '../../components/Alert';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, type Column, type Filter } from '../../components/DataTable';
import { RowActions } from '../../components/RowActions';
import { TrailForm } from '../../components/TrailForm';
import { useContentActions } from '../../hooks/useContentActions';
import { useList } from '../../hooks/useList';

const filters: Filter[] = [
  { name: 'status', label: 'Estado', empty: 'Todos menos arquivados', options: contentStatusNames },
];

export default function TrailsPage() {
  const list = useList<Trail>('/trails', 'name');
  const actions = useContentActions('/trails', list.reload);
  // null: formulário fechado; 'new': percurso novo
  const [editing, setEditing] = useState<Trail | 'new' | null>(null);

  const columns: Column<Trail>[] = [
    { title: 'Nome', sort: 'name', render: (trail) => trail.name },
    { title: 'Pontos', render: (trail) => trail.points.length },
    {
      title: 'Duração',
      sort: 'durationMinutes',
      render: (trail) => `${trail.durationMinutes} min`,
    },
    { title: 'Estado', sort: 'status', render: (trail) => contentStatusNames[trail.status] },
    {
      title: 'Ações',
      render: (trail) => (
        <RowActions
          name={trail.name}
          status={trail.status}
          onEdit={() => setEditing(trail)}
          onPublish={() => void actions.publish(trail.id)}
          onUnpublish={() =>
            actions.askUnpublish(
              trail.id,
              `Despublicar "${trail.name}"?`,
              'Os visitantes deixam de ver o percurso. Os pontos continuam visíveis.',
            )
          }
          onRecover={() => void actions.recover(trail.id)}
          onRemove={() =>
            actions.askRemove(
              trail.id,
              `Apagar "${trail.name}"?`,
              'Se já foi concluído, ou se há visitantes a fazê-lo, fica arquivado. Os pontos não são apagados.',
            )
          }
        />
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1>Percursos</h1>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          Novo percurso
        </button>
      </div>

      {editing && (
        <TrailForm
          // Recria o formulário ao mudar de percurso
          key={editing === 'new' ? 'new' : editing.id}
          trail={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={(warnings) => {
            setEditing(null);
            actions.showNotice(['Percurso guardado', ...warnings].join('. '));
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
