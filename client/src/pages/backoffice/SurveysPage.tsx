import { ratingNames, type Survey } from '../../api/surveys';
import { DataTable, type Column, type Filter } from '../../components/DataTable';
import { Rating } from '../../components/Rating';
import { useList } from '../../hooks/useList';

const filters: Filter[] = [
  { name: 'overall', label: 'Nota geral', empty: 'Todas as notas', options: ratingNames },
  { name: 'from', label: 'De', type: 'date' },
  { name: 'to', label: 'Até', type: 'date' },
];

const columns: Column<Survey>[] = [
  {
    title: 'Data',
    sort: 'createdAt',
    render: (survey) => (
      <span className="whitespace-nowrap">
        {new Date(survey.createdAt).toLocaleString('pt-PT', {
          dateStyle: 'short',
          timeStyle: 'short',
        })}
      </span>
    ),
  },
  { title: 'Geral', sort: 'overall', render: (survey) => <Rating value={survey.overall} /> },
  { title: 'Clareza', sort: 'clarity', render: (survey) => <Rating value={survey.clarity} /> },
  {
    title: 'Comentário',
    render: (survey) => (
      <p className="min-w-48 break-words whitespace-pre-line">{survey.comment ?? '—'}</p>
    ),
  },
];

export default function SurveysPage() {
  const list = useList<Survey>('/surveys', 'createdAt', 'desc');

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <h1>Satisfação</h1>
      <DataTable
        list={list}
        columns={columns}
        filters={filters}
        searchPlaceholder="Texto do comentário"
      />
    </main>
  );
}
