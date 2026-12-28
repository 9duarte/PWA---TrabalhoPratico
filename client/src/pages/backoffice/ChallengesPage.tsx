import { useState } from 'react';
import type { Challenge } from '../../api/challenges';
import { contentStatusNames } from '../../api/content';
import { Alert } from '../../components/Alert';
import { ChallengeForm } from '../../components/ChallengeForm';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { DataTable, type Column } from '../../components/DataTable';
import { RowActions } from '../../components/RowActions';
import { useApi } from '../../hooks/useApi';
import { useContentActions } from '../../hooks/useContentActions';
import { useList } from '../../hooks/useList';

export default function ChallengesPage() {
  const list = useList<Challenge>('/challenges', 'title');
  const actions = useContentActions('/challenges', list.reload);
  const pointList =
    useApi<{ points: { id: number; title: string }[] }>('/challenges/points').data?.points ?? [];
  const points = Object.fromEntries(pointList.map((point) => [point.id, point.title]));
  // null: formulário fechado; 'new': desafio novo
  const [editing, setEditing] = useState<Challenge | 'new' | null>(null);

  const columns: Column<Challenge>[] = [
    { title: 'Título', sort: 'title', render: (challenge) => challenge.title },
    { title: 'Ponto', render: (challenge) => challenge.point.title },
    { title: 'Pontos', sort: 'score', render: (challenge) => challenge.score },
    { title: 'Respostas', render: (challenge) => challenge._count.answers },
    { title: 'Estado', sort: 'status', render: (c) => contentStatusNames[c.status] },
    {
      title: 'Ações',
      render: (challenge) => (
        <RowActions
          name={challenge.title}
          status={challenge.status}
          onEdit={() => setEditing(challenge)}
          onPublish={() => void actions.publish(challenge.id)}
          onRecover={() => void actions.recover(challenge.id)}
          onUnpublish={() =>
            actions.askUnpublish(
              challenge.id,
              `Despublicar "${challenge.title}"?`,
              'Os visitantes deixam de ver este desafio. Os pontos já ganhos mantêm-se.',
            )
          }
          onRemove={() =>
            actions.askRemove(
              challenge.id,
              `Apagar "${challenge.title}"?`,
              'Se já tiver respostas, fica arquivado e os pontos ganhos mantêm-se.',
            )
          }
        />
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1>Desafios</h1>
        <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
          Novo desafio
        </button>
      </div>

      {editing && (
        <ChallengeForm
          key={`${editing === 'new' ? 'new' : editing.id}-${pointList.length}`}
          challenge={editing === 'new' ? null : editing}
          points={points}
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
        filters={[
          {
            name: 'status',
            label: 'Estado',
            empty: 'Todos os estados',
            options: contentStatusNames,
          },
          { name: 'pointId', label: 'Ponto', empty: 'Todos os pontos', options: points },
        ]}
        searchPlaceholder="Título ou pergunta"
      />
      {actions.question && <ConfirmDialog {...actions.question} onClose={actions.closeQuestion} />}
    </main>
  );
}
