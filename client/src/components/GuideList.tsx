import { useState } from 'react';
import { Link } from 'react-router';
import { useApi } from '../hooks/useApi';
import { Alert } from './Alert';
import { Loading } from './Loading';

export interface GuideListItem {
  id: number;
  name: string;
  description: string;
  pointCount: number;
  durationMinutes?: number;
}

interface Props {
  title: string;
  /** Nome da lista na API: /guide/rooms devolve { rooms }. */
  resource: 'rooms' | 'trails';
  /** Página de cada elemento, por exemplo "/salas". */
  to: string;
}

/** Lista de salas ou de percursos do guia, com pesquisa. */
export function GuideList({ title, resource, to }: Props) {
  const [search, setSearch] = useState('');
  const { data, error } = useApi<Record<string, GuideListItem[]>>(
    `/guide/${resource}?${new URLSearchParams({ search })}`,
  );
  const items = data?.[resource];

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>{title}</h1>
      <input
        className="field"
        type="search"
        aria-label="Pesquisar"
        placeholder="Pesquisar no nome ou na descrição"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <Alert text={error} />
      {!data && !error && <Loading />}
      {items?.length === 0 && <p>Sem resultados.</p>}
      <ul className="space-y-3">
        {items?.map((item) => (
          <li key={item.id}>
            <Link to={`${to}/${item.id}`} className="card block space-y-1 py-4">
              <span className="block font-medium">{item.name}</span>
              <span className="line-clamp-2 text-sm">{item.description}</span>
              <span className="block text-sm font-medium">
                {item.pointCount} {item.pointCount === 1 ? 'ponto' : 'pontos'}
                {item.durationMinutes && ` · ${item.durationMinutes} min`}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
