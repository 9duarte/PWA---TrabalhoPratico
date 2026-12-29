import { Link } from 'react-router';
import type { Order, OrderStatus } from '../../api/orders';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { OrderItems } from '../../components/OrderItems';
import { useApi } from '../../hooks/useApi';
import { useToastRefresh } from '../../hooks/useToastRefresh';

/** O estado, explicado a quem comprou. */
const statusTexts: Record<OrderStatus, string> = {
  CONFIRMED: 'Confirmada: estamos a prepará-la',
  READY: 'Pronta: pode levantá-la na loja do museu',
  DELIVERED: 'Entregue',
};

export default function OrdersPage() {
  const { data, error, reload } = useApi<{ orders: Order[] }>('/visit/orders');
  useToastRefresh('/encomendas', reload);

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>As minhas encomendas</h1>
      <Alert text={error} />
      {!data && !error && <Loading />}
      {data?.orders.length === 0 && <p>Ainda não fez encomendas nesta visita.</p>}
      <ul className="space-y-3">
        {data?.orders.map((order) => (
          <li key={order.id} className="card space-y-2">
            <h2 className="font-semibold">Encomenda #{order.id}</h2>
            <p className="text-sm">
              {new Date(order.createdAt).toLocaleString('pt-PT', {
                dateStyle: 'long',
                timeStyle: 'short',
              })}
            </p>
            <p className="font-medium">{statusTexts[order.status]}</p>
            <OrderItems order={order} />
          </li>
        ))}
      </ul>
      <p className="text-sm">
        As encomendas ficam aqui até a visita terminar, 24 horas depois de começar. Para as levantar
        basta o número.
      </p>
      <Link to="/loja" className="link inline-block">
        Ir para a loja
      </Link>
    </main>
  );
}
