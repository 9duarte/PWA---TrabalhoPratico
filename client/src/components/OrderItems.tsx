import type { Order } from '../api/orders';
import { formatPrice } from '../api/products';

/** Produtos e total de uma encomenda, com os preços do momento da compra. */
export function OrderItems({ order }: { order: Order }) {
  return (
    <>
      <ul className="space-y-1">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4">
            <span>
              {item.quantity} × {item.name}
            </span>
            <span className="whitespace-nowrap">{formatPrice(item.unitPrice * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="flex justify-between font-semibold">
        <span>Total</span>
        <span>{formatPrice(order.total)}</span>
      </p>
    </>
  );
}
