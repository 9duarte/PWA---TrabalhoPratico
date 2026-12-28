import { useState } from 'react';
import { api } from '../../api/http';
import { categoryNames, statusNames, type Point, type Room } from '../../api/points';
import type { Page } from '../../api/users';
import { Alert } from '../../components/Alert';
import { Pagination } from '../../components/Pagination';
import { PointForm } from '../../components/PointForm';
import { PointMedia } from '../../components/PointMedia';
import { PointQr } from '../../components/PointQr';
import { Select } from '../../components/Select';
import { useApi } from '../../hooks/useApi';
import { useAuth } from '../../hooks/useAuth';

const sortNames = { title: 'Ordenar por título', code: 'Ordenar por código', id: 'Mais recentes' };

export default function PointsPage() {
  const { user } = useAuth();
  const [filters, setFilters] = useState({
    search: '',
    roomId: '',
    category: '',
    status: '',
    sort: 'title',
  });
  const [page, setPage] = useState(1);
  // null: formulário fechado; 'new': ponto novo
  const [editing, setEditing] = useState<Point | 'new' | null>(null);

  const [notice, setNotice] = useState('');
  const [qrPoint, setQrPoint] = useState<Point | null>(null);
  const [mediaPoint, setMediaPoint] = useState<Point | null>(null);
  const [actionError, setActionError] = useState('');

  const query = new URLSearchParams({ page: String(page) });
  for (const [key, value] of Object.entries(filters)) if (value) query.set(key, value);
  if (filters.sort === 'id') query.set('order', 'desc');

  const { data, error, reload } = useApi<Page<Point>>(`/points?${query}`);
  const roomList = useApi<{ rooms: Room[] }>('/points/rooms').data?.rooms ?? [];
  const rooms = Object.fromEntries(roomList.map((room) => [room.id, room.name]));

  function filter(key: keyof typeof filters, value: string) {
    setFilters({ ...filters, [key]: value });
    setPage(1);
  }

  async function setStatus(point: Point, status: 'DRAFT' | 'PUBLISHED') {
    setNotice('');
    setActionError('');
    try {
      const { warnings } = await api<{ warnings: string[] }>(
        `/points/${point.id}/status`,
        'PATCH',
        {
          status,
        },
      );
      setNotice(warnings.join('. '));
    } catch (err) {
      setActionError((err as Error).message);
    }
    reload();
  }

  async function remove(point: Point) {
    const question = `Apagar "${point.title}"? Se já tiver visitas ou respostas, fica arquivado.`;
    if (!window.confirm(question)) return;
    setNotice('');
    setActionError('');
    try {
      const { result } = await api<{ result: 'deleted' | 'archived' }>(
        `/points/${point.id}`,
        'DELETE',
      );
      setNotice(result === 'archived' ? 'O ponto tem histórico e foi arquivado' : 'Ponto apagado');
    } catch (err) {
      setActionError((err as Error).message);
    }
    reload();
  }

  // O Utilizador só altera rascunhos (a API também o impede)
  const canEdit = (point: Point) =>
    point.status !== 'ARCHIVED' && (user?.role !== 'STAFF' || point.status === 'DRAFT');

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <div className="flex items-center justify-between gap-4">
        <h1>Pontos de interesse</h1>
        <button className="btn btn-primary" onClick={() => setEditing('new')}>
          Novo ponto
        </button>
      </div>

      {editing && (
        <PointForm
          // Recria o formulário ao mudar de ponto, e quando as salas acabam de chegar
          key={`${editing === 'new' ? 'new' : editing.id}-${roomList.length}`}
          point={editing === 'new' ? null : editing}
          rooms={rooms}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
          }}
        />
      )}

      {mediaPoint && (
        <PointMedia key={mediaPoint.id} point={mediaPoint} onClose={() => setMediaPoint(null)} />
      )}

      {qrPoint && <PointQr key={qrPoint.id} point={qrPoint} onClose={() => setQrPoint(null)} />}

      <div className="grid gap-2 sm:grid-cols-5">
        <input
          className="field"
          type="search"
          placeholder="Título ou código"
          aria-label="Pesquisar"
          value={filters.search}
          onChange={(e) => filter('search', e.target.value)}
        />
        <Select
          aria-label="Sala"
          empty="Todas as salas"
          options={rooms}
          value={filters.roomId}
          onChange={(e) => filter('roomId', e.target.value)}
        />
        <Select
          aria-label="Categoria"
          empty="Todas as categorias"
          options={categoryNames}
          value={filters.category}
          onChange={(e) => filter('category', e.target.value)}
        />
        <Select
          aria-label="Estado"
          empty="Todos os estados"
          options={statusNames}
          value={filters.status}
          onChange={(e) => filter('status', e.target.value)}
        />
        <Select
          aria-label="Ordenar"
          options={sortNames}
          value={filters.sort}
          onChange={(e) => filter('sort', e.target.value)}
        />
      </div>

      <Alert text={error || actionError} />
      <Alert kind="success" text={notice} />

      <div className="card overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-stone-200 dark:border-stone-800">
              {['Título', 'Código', 'Sala', 'Categoria', 'Estado', 'Ações'].map((title) => (
                <th key={title} className="p-2 font-semibold">
                  {title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data?.items.map((point) => (
              <tr key={point.id} className="border-b border-stone-100 dark:border-stone-800">
                <td className="p-2">{point.title}</td>
                <td className="p-2 font-mono">{point.code}</td>
                <td className="p-2">
                  {point.room.name}
                  {point.room.status !== 'PUBLISHED' && ' (não publicada)'}
                </td>
                <td className="p-2">{categoryNames[point.category]}</td>
                <td className="p-2">{statusNames[point.status]}</td>
                <td className="p-2 whitespace-nowrap">
                  {point.status !== 'ARCHIVED' && (
                    <button className="link mr-3 cursor-pointer" onClick={() => setQrPoint(point)}>
                      QR
                    </button>
                  )}
                  {canEdit(point) && (
                    <button
                      className="link mr-3 cursor-pointer"
                      onClick={() => setMediaPoint(point)}
                    >
                      Ficheiros
                    </button>
                  )}
                  {canEdit(point) && (
                    <button className="link cursor-pointer" onClick={() => setEditing(point)}>
                      Editar
                    </button>
                  )}
                  {user?.role !== 'STAFF' && (
                    <button
                      className="link ml-3 cursor-pointer"
                      onClick={() =>
                        void setStatus(point, point.status === 'DRAFT' ? 'PUBLISHED' : 'DRAFT')
                      }
                    >
                      {point.status === 'DRAFT' && 'Publicar'}
                      {point.status === 'PUBLISHED' && 'Despublicar'}
                      {point.status === 'ARCHIVED' && 'Recuperar'}
                    </button>
                  )}
                  {user?.role !== 'STAFF' && point.status !== 'ARCHIVED' && (
                    <button className="link ml-3 cursor-pointer" onClick={() => void remove(point)}>
                      Apagar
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
