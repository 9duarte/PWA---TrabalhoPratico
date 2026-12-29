import { useState } from 'react';
import { orderStatusNames, type Order } from '../../api/orders';
import { formatPrice } from '../../api/products';
import { DataTable, type Column, type Filter } from '../../components/DataTable';
import { OrderDetails } from '../../components/OrderDetails';
import { useList } from '../../hooks/useList';
import { useToastRefresh } from '../../hooks/useToastRefresh';

const filters: Filter[] = [
  { name: 'status', label: 'Estado', empty: 'Todos os estados', options: orderStatusNames },
  { name: 'from', label: 'De', type: 'date' },
  { name: 'to', label: 'Até', type: 'date' },
];

export default function OrdersPage() {
  const list = useList<Order>('/orders', 'createdAt', 'desc');
  useToastRefresh('/admin/encomendas', list.reload);
  const [open, setOpen] = useState<Order | null>(null);

  const columns: Column<Order>[] = [
    { title: 'Número', render: (order) => `#${order.id}` },
    {
      title: 'Data',
      sort: 'createdAt',
      render: (order) => (
        <span className="whitespace-nowrap">
          {new Date(order.createdAt).toLocaleString('pt-PT', {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </span>
      ),
    },
    { title: 'Cliente', sort: 'customerName', render: (order) => order.customerName },
    {
      title: 'Total',
      sort: 'total',
      render: (order) => <span className="whitespace-nowrap">{formatPrice(order.total)}</span>,
    },
    { title: 'Estado', sort: 'status', render: (order) => orderStatusNames[order.status] },
    {
      title: 'Ações',
      render: (order) => (
        <button
          type="button"
          className="link cursor-pointer"
          aria-label={`Consultar encomenda ${order.id}`}
          onClick={() => setOpen(order)}
        >
          Consultar
        </button>
      ),
    },
  ];

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <h1>Encomendas</h1>
      {open && (
        <OrderDetails
          key={open.id}
          order={open}
          onClose={() => setOpen(null)}
          onChanged={(order) => {
            setOpen(order);
            list.reload();
          }}
        />
      )}
      <DataTable
        list={list}
        columns={columns}
        filters={filters}
        searchPlaceholder="Número, nome ou email"
      />
    </main>
  );
}
