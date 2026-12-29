import type { ReactNode } from 'react';
import type { List } from '../hooks/useList';
import { Alert } from './Alert';
import { Field } from './Field';
import { Loading } from './Loading';
import { Pagination } from './Pagination';
import { Select } from './Select';

export interface Column<T> {
  title: string;
  render: (row: T) => ReactNode;
  /** Nome do campo na API; sem isto, a coluna não ordena. */
  sort?: string;
}

interface SelectFilter {
  /** Nome do parâmetro na API. */
  name: string;
  label: string;
  type?: 'select';
  /** Texto da opção que não filtra, por exemplo "Todos os estados". */
  empty: string;
  options: Record<string, string>;
}

/** Escolha de um dia; a API recebe-o como AAAA-MM-DD. */
interface DateFilter {
  name: string;
  label: string;
  type: 'date';
}

export type Filter = SelectFilter | DateFilter;

interface Props<T> {
  /** Resultado de useList(). */
  list: List<T>;
  columns: Column<T>[];
  filters?: Filter[];
  searchPlaceholder?: string;
}

/** Listagem comum do backoffice: pesquisa, filtros, ordenação pelos títulos e paginação. */
export function DataTable<T extends { id: number }>({
  list,
  columns,
  filters = [],
  searchPlaceholder = 'Pesquisar',
}: Props<T>) {
  const { data, error } = list;

  return (
    <div className="space-y-4">
      <div className="grid items-end gap-2 sm:grid-cols-2 lg:grid-cols-4">
        <input
          className="field"
          type="search"
          aria-label="Pesquisar"
          placeholder={searchPlaceholder}
          value={list.filters.search ?? ''}
          onChange={(e) => list.setFilter('search', e.target.value)}
        />
        {filters.map((filter) => {
          const value = list.filters[filter.name] ?? '';
          return filter.type === 'date' ? (
            <Field
              key={filter.name}
              label={filter.label}
              type="date"
              value={value}
              onChange={(e) => list.setFilter(filter.name, e.target.value)}
            />
          ) : (
            <Select
              key={filter.name}
              aria-label={filter.label}
              empty={filter.empty}
              options={filter.options}
              value={value}
              onChange={(e) => list.setFilter(filter.name, e.target.value)}
            />
          );
        })}
      </div>

      <Alert text={error} />
      {!data && !error && <Loading />}

      {data && (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 dark:border-stone-800">
                  {columns.map(({ title, sort }) => {
                    const active = sort !== undefined && sort === list.sort;
                    const ascending = list.order === 'asc';
                    return (
                      <th
                        key={title}
                        className="p-2 font-semibold"
                        aria-sort={active ? (ascending ? 'ascending' : 'descending') : undefined}
                      >
                        {sort ? (
                          <button
                            type="button"
                            className="cursor-pointer whitespace-nowrap hover:underline"
                            onClick={() => list.sortBy(sort)}
                          >
                            {title}
                            {active && <span aria-hidden="true">{ascending ? ' ▲' : ' ▼'}</span>}
                          </button>
                        ) : (
                          title
                        )}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {data.items.map((row) => (
                  <tr key={row.id} className="border-b border-stone-100 dark:border-stone-800">
                    {columns.map((column) => (
                      <td key={column.title} className="p-2">
                        {column.render(row)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            {data.items.length === 0 && <p className="p-2 text-sm">Sem resultados.</p>}
          </div>
          <Pagination {...data} onChange={list.setPage} />
        </>
      )}
    </div>
  );
}
