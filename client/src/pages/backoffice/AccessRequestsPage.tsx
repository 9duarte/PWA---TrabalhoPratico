import { useState } from 'react';
import { api } from '../../api/http';
import type { Account, Page } from '../../api/users';
import { Alert } from '../../components/Alert';
import { Pagination } from '../../components/Pagination';
import { RoleSelect } from '../../components/RoleSelect';
import { useApi } from '../../hooks/useApi';

export default function AccessRequestsPage() {
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState('');
  const { data, error, reload } = useApi<Page<Account>>(
    `/users?status=PENDING&sort=createdAt&page=${page}`,
  );

  async function run(action: () => Promise<void>) {
    setActionError('');
    try {
      await action();
    } catch (err) {
      setActionError((err as Error).message);
    }
    reload();
  }

  return (
    <main className="mx-auto max-w-4xl space-y-4 p-6">
      <h1>Pedidos de acesso</h1>
      <Alert text={error || actionError} />
      {data?.items.length === 0 && <p>Não há pedidos por tratar.</p>}
      <ul className="space-y-3">
        {data?.items.map((request) => (
          <li key={request.id} className="card flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-medium">{request.name}</p>
              <p className="text-sm">
                {request.username} · {request.email}
              </p>
            </div>
            <form
              className="flex items-end gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                const role = new FormData(event.currentTarget).get('role');
                void run(() => api(`/users/${request.id}/approve`, 'POST', { role }));
              }}
            >
              <label className="text-sm font-medium">
                Perfil
                <RoleSelect name="role" defaultValue="STAFF" />
              </label>
              <button className="btn btn-primary">Aprovar</button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  if (window.confirm(`Rejeitar o pedido de ${request.name}?`))
                    void run(() => api(`/users/${request.id}`, 'DELETE'));
                }}
              >
                Rejeitar
              </button>
            </form>
          </li>
        ))}
      </ul>
      {data && data.total > data.pageSize && <Pagination {...data} onChange={setPage} />}
    </main>
  );
}
