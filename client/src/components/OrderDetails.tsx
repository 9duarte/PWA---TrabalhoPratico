import { useState } from 'react';
import { api } from '../api/http';
import { orderStatusNames, type Order, type OrderStatus } from '../api/orders';
import { ConfirmDialog } from './ConfirmDialog';
import { OrderItems } from './OrderItems';

/** Passo seguinte de cada estado; uma encomenda entregue já não avança. */
const nextSteps: Partial<Record<OrderStatus, { status: OrderStatus; text: string }>> = {
  CONFIRMED: { status: 'READY', text: 'Marcar como pronta' },
  READY: { status: 'DELIVERED', text: 'Marcar como entregue' },
};

interface Props {
  order: Order;
  onChanged: (order: Order) => void;
  onClose: () => void;
}

export function OrderDetails({ order, onChanged, onClose }: Props) {
  const [asking, setAsking] = useState(false);
  const next = nextSteps[order.status];

  return (
    <section aria-labelledby="encomenda" className="card space-y-4">
      <h2 id="encomenda" className="font-semibold">
        Encomenda #{order.id}: {orderStatusNames[order.status].toLowerCase()}
      </h2>
      <p>
        {order.customerName} ·{' '}
        <a href={`mailto:${order.email}`} className="link break-all">
          {order.email}
        </a>
      </p>
      <OrderItems order={order} />
      <div className="flex justify-end gap-2">
        <button type="button" className="btn btn-secondary" onClick={onClose}>
          Fechar
        </button>
        {next && (
          <button type="button" className="btn btn-primary" onClick={() => setAsking(true)}>
            {next.text}
          </button>
        )}
      </div>
      {asking && next && (
        <ConfirmDialog
          title={`${next.text}?`}
          text={`A encomenda #${order.id} de ${order.customerName} não volta ao estado anterior.`}
          confirmText="Confirmar"
          onConfirm={async () => {
            const result = await api<{ order: Order }>(`/orders/${order.id}/status`, 'PATCH', {
              status: next.status,
            });
            onChanged(result.order);
          }}
          onClose={() => setAsking(false)}
        />
      )}
    </section>
  );
}
