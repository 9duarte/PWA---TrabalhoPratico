import { useState } from 'react';
import type { Page } from '../api/users';
import { useApi } from './useApi';

export type Order = 'asc' | 'desc';

/** Estado de uma listagem (página, pesquisa, filtros e ordenação) e os respetivos dados da API. */
export function useList<T>(path: string, initialSort: string, initialOrder: Order = 'asc') {
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [sort, setSort] = useState(initialSort);
  const [order, setOrder] = useState<Order>(initialOrder);

  const query = new URLSearchParams({ page: String(page), sort, order });
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
  const { data, error, reload } = useApi<Page<T>>(`${path}?${query}`);

  return {
    data,
    error,
    reload,
    filters,
    sort,
    order,
    setPage,
    setFilter: (key: string, value: string) => {
      setFilters({ ...filters, [key]: value });
      setPage(1);
    },
    /** Ordena pela coluna; se já for a atual, inverte o sentido. */
    sortBy: (column: string) => {
      setOrder(column === sort && order === 'asc' ? 'desc' : 'asc');
      setSort(column);
      setPage(1);
    },
  };
}

export type List<T> = ReturnType<typeof useList<T>>;
