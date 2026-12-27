import { useState } from 'react';
import { api } from '../../api/http';
import { roleNames, type Account, type Page } from '../../api/users';
import { Alert } from '../../components/Alert';
import { Pagination } from '../../components/Pagination';
import { RoleSelect } from '../../components/RoleSelect';
import { UserForm } from '../../components/UserForm';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';

export default function UsersPage() {
  const { user: self } = useAuth();
  const [filters, setFilters] = useState({ search: '', role: '', status: '', sort: 'name' });
  const [page, setPage] = useState(1);
  // null: formulário fechado; 'new': novo funcionário
  const [editing, setEditing] = useState<Account | 'new' | null>(null);
  const [actionError, setActionError] = useState('');

  const query = new URLSearchParams({ page: String(page) });
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
  if (filters.sort === 'createdAt') query.set('order', 'desc');
  const { data, error, reload } = useApi<Page<Account>>(`/users?${query}`);

  function filter(key: keyof typeof filters, value: string) {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  }

  async function toggle(account: Account) {
    const status = account.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    if (status === 'INACTIVE' && !window.confirm(`Desativar a conta de ${account.name}?`)) return;
    setActionError('');
    try {
      await api(`/users/${account.id}/status`, 'PATCH', { status });
    } catch (err) {
      setActionError((err as Error).message);
    }
    reload();
  }

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1>Funcionários</h1>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          Novo funcionário
        </button>
      </div>

      {editing && (
        <UserForm
          // Recria o formulário ao mudar de funcionário
          key={editing === 'new' ? 'new' : editing.id}
          account={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      <div className="grid gap-2 sm:grid-cols-4">
        <input
          className="field"
          type="search"
          placeholder="Pesquisar"
          aria-label="Pesquisar"
          value={filters.search}
          onChange={(e) => filter('search', e.target.value)}
        />
        <RoleSelect
          all="Todos os perfis"
          aria-label="Perfil"
          value={filters.role}
          onChange={(e) => filter('role', e.target.value)}
        />
        <select
          className="field"
          aria-label="Estado"
          value={filters.status}
          onChange={(e) => filter('status', e.target.value)}
        >
          <option value="">Todos os estados</option>
          <option value="ACTIVE">Ativos</option>
          <option value="INACTIVE">Desativados</option>
        </select>
        <select
          className="field"
          aria-label="Ordenar"
          value={filters.sort}
          onChange={(e) => filter('sort', e.target.value)}
        >
          <option value="name">Ordenar por nome</option>
          <option value="username">Ordenar por utilizador</option>
          <option value="createdAt">Mais recentes</option>
        </select>
      </div>

      <Alert text={error || actionError} />

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 dark:border-stone-800">
              {['Nome', 'Utilizador', 'Email', 'Perfil', 'Estado', 'Ações'].map((title) => (
                <th key={title} className="p-2 font-semibold">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data?.items.map((account) => (
              <tr key={account.id} className="border-b border-stone-100 dark:border-stone-800">
                <td className="p-2">{account.name}</td>
                <td className="p-2">{account.username}</td>
                <td className="p-2">{account.email}</td>
                <td className="p-2">{roleNames[account.role]}</td>
                <td className="p-2">{account.status === 'ACTIVE' ? 'Ativo' : 'Desativado'}</td>
                <td className="p-2 whitespace-nowrap">
                  <button className="link cursor-pointer" onClick={() => setEditing(account)}>
                    Editar
                  </button>
                  {account.id !== self?.id && (
                    <button
                      className="link ml-3 cursor-pointer"
                      onClick={() => void toggle(account)}
                    >
                      {account.status === 'ACTIVE' ? 'Desativar' : 'Reativar'}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {data?.items.length === 0 && <p className="p-2 text-sm">Sem resultados.</p>}
      </div>

      {data && <Pagination {...data} onChange={setPage} />}
    </main>
  );
}
