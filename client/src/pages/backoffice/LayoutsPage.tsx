import { useState } from 'react';
import type { GuidePoint } from '../../api/guide';
import { layoutNames, type PointWithLayout } from '../../api/layouts';
import { statusNames } from '../../api/points';
import { Alert } from '../../components/Alert';
import { DataTable, type Column, type Filter } from '../../components/DataTable';
import { LayoutEditor } from '../../components/LayoutEditor';
import { Loading } from '../../components/Loading';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';
import { useList } from '../../hooks/useList';

const { DRAFT, PUBLISHED } = statusNames;
const filters: Filter[] = [
  { name: 'status', label: 'Estado', empty: 'Todos os estados', options: { DRAFT, PUBLISHED } },
];

export default function LayoutsPage() {
  const { user } = useAuth();
  const list = useList<PointWithLayout>('/points', 'title');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [notice, setNotice] = useState('');

  const columns: Column<PointWithLayout>[] = [
    { title: 'Ponto', sort: 'title', render: (point) => point.title },
    { title: 'Sala', render: (point) => point.room.name },
    { title: 'Modelo', render: (point) => layoutNames[point.layout] },
    { title: 'Estado', render: (point) => statusNames[point.status] },
    {
      title: 'Ações',
      // O Utilizador só altera rascunhos (a API também o impede)
      render: (point) =>
        (user?.role !== 'STAFF' || point.status === 'DRAFT') && (
          <button
            type="button"
            className="link cursor-pointer"
            aria-label={`Configurar ${point.title}`}
            onClick={() => {
              setNotice('');
              setEditingId(point.id);
            }}
          >
            Configurar
          </button>
        ),
    },
  ];

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-6">
      <h1>Modelos de apresentação</h1>
      {editingId === null ? (
        <>
          <Alert kind="success" text={notice} />
          <DataTable
            list={list}
            columns={columns}
            filters={filters}
            searchPlaceholder="Título ou código"
          />
        </>
      ) : (
        <Editor
          id={editingId}
          onClose={() => setEditingId(null)}
          onSaved={() => {
            setEditingId(null);
            setNotice('Modelo guardado');
            list.reload();
          }}
        />
      )}
    </main>
  );
}

/** Vai buscar o ponto completo antes de abrir o editor. */
function Editor(props: { id: number; onSaved: () => void; onClose: () => void }) {
  const { data, error } = useApi<{ point: GuidePoint & { status: string } }>(
    `/points/${props.id}/layout`,
  );
  if (data) return <LayoutEditor point={data.point} {...props} />;
  if (!error) return <Loading />;
  return (
    <div className="space-y-3">
      <Alert text={error} />
      <button type="button" className="btn btn-secondary" onClick={props.onClose}>
        Voltar
      </button>
    </div>
  );
}
