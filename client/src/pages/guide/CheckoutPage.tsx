import { Link, useLocation, useNavigate } from 'react-router';
import { api } from '../../api/http';
import type { Order } from '../../api/orders';
import { formatPrice } from '../../api/products';
import { Alert } from '../../components/Alert';
import { Field } from '../../components/Field';
import { Loading } from '../../components/Loading';
import { useCart } from '../../hooks/useCart';
import { useCartLines } from '../../hooks/useCartLines';
import { useSubmit } from '../../hooks/useSubmit';

function CheckoutForm({ onDone }: { onDone: (order: Order) => void }) {
  const { items } = useCart();
  const { lines, loaded, error, reload, total, available } = useCartLines();
  const form = useSubmit(async ({ customerName, email }) => {
    try {
      // O total é o que está no ecrã: se os preços mudaram, a API avisa em vez de cobrar outro
      const { order } = await api<{ order: Order }>('/visit/orders', 'POST', {
        customerName,
        email,
        items,
        total: Math.round(total * 100) / 100,
      });
      onDone(order);
    } catch (err) {
      reload();
      throw err;
    }
  });
  if (!loaded) return error ? <Alert text={error} /> : <Loading />;

  return (
    <form onSubmit={form.onSubmit} className="space-y-4">
      <section className="card space-y-2">
        <h2 className="font-semibold">Resumo</h2>
        <ul className="space-y-1">
          {lines.map(({ item, product }) => (
            <li key={item.id} className="flex justify-between gap-4">
              <span>
                {item.quantity} × {product?.name ?? 'Produto indisponível'}
              </span>
              {product && <span>{formatPrice(product.price * item.quantity)}</span>}
            </li>
          ))}
        </ul>
        <p className="flex justify-between text-lg font-semibold">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </p>
        <Link to="/carrinho" className="link inline-block text-sm">
          Alterar o carrinho
        </Link>
      </section>

      <section className="card space-y-4">
        <Field
          label="Nome"
          name="customerName"
          autoComplete="name"
          minLength={2}
          maxLength={150}
          required
        />
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={190}
          required
        />
        <p className="text-sm">
          Pagamento simulado: não é cobrado nada nem são pedidos dados do cartão. A encomenda é
          levantada na loja do museu.
        </p>
        <Alert text={form.error || error} />
        <button className="btn btn-primary w-full" disabled={form.sending || !available}>
          {form.sending ? 'A processar o pagamento…' : `Pagar ${formatPrice(total)}`}
        </button>
      </section>
    </form>
  );
}

function Confirmation({ order }: { order: Order }) {
  return (
    <section className="card space-y-2">
      <p role="status" className="text-lg font-semibold">
        Encomenda #{order.id} confirmada
      </p>
      <p>
        Obrigado, {order.customerName}. Total pago (simulado): {formatPrice(order.total)}.
      </p>
      <p>Guarde o número da encomenda: é com ele que a levanta na loja, depois de estar pronta.</p>
      <Link to="/encomendas" className="link inline-block">
        As minhas encomendas
      </Link>
    </section>
  );
}

export default function CheckoutPage() {
  const { count, clear } = useCart();
  const navigate = useNavigate();
  // Fica no histórico do browser: a confirmação continua lá se a página for recarregada
  const order = (useLocation().state as { order?: Order } | null)?.order;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>Finalizar encomenda</h1>
      {order && <Confirmation order={order} />}
      {!order && count > 0 && (
        <CheckoutForm
          onDone={(created) => {
            clear();
            // A navegação também faz ligar o tempo real, se a visita tiver começado com esta compra
            void navigate('/finalizar', { replace: true, state: { order: created } });
          }}
        />
      )}
      {!order && count === 0 && <p>O carrinho está vazio.</p>}
      {(order || count === 0) && (
        <Link to="/loja" className="link inline-block">
          Voltar à loja
        </Link>
      )}
    </main>
  );
}
