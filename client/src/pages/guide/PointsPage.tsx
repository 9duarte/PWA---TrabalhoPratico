import { useState } from 'react';
import { Link } from 'react-router';
import type { GuidePointSummary } from '../../api/guide';
import { fileUrl } from '../../api/museum';
import { categoryNames } from '../../api/points';
import type { Page } from '../../api/users';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { Pagination } from '../../components/Pagination';
import { Select } from '../../components/Select';
import { useApi } from '../../hooks/useApi';

export default function PointsPage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);
  const query = new URLSearchParams({ page: String(page), search });
  if (category) query.set('category', category);
  const { data, error } = useApi<Page<GuidePointSummary>>(`/guide/points?${query}`);

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>Pontos de interesse</h1>
      <div className="grid gap-2 sm:grid-cols-2">
        <input
          className="field"
          type="search"
          aria-label="Pesquisar"
          placeholder="Pesquisar pelo título"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
        />
        <Select
          aria-label="Categoria"
          empty="Todas as categorias"
          options={categoryNames}
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        />
      </div>
      <Alert text={error} />
      {!data && !error && <Loading />}
      {data?.items.length === 0 && <p>Sem resultados.</p>}
      <ul className="space-y-3">
        {data?.items.map((point) => (
          <li key={point.id}>
            <Link to={`/p/${point.code}`} className="card flex items-center gap-4 py-3">
              {point.imageId && (
                <img
                  src={fileUrl(point.imageId)}
                  alt=""
                  loading="lazy"
                  className="size-16 rounded-lg object-cover"
                />
              )}
              <span>
                <span className="block font-medium">{point.title}</span>
                <span className="text-sm">
                  {categoryNames[point.category]} · {point.room.name}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {data && data.total > data.pageSize && <Pagination {...data} onChange={setPage} />}
    </main>
  );
}
