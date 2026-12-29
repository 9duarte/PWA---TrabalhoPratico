import { Link } from 'react-router';
import { formatPrice, type ShopProduct } from '../../api/products';
import { Alert } from '../../components/Alert';
import { CartLine } from '../../components/CartLine';
import { Loading } from '../../components/Loading';
import { useApi } from '../../hooks/useApi';
import { useCart } from '../../hooks/useCart';

/** Só se mostra com produtos no carrinho, para não pedir uma lista vazia à API. */
function CartContents() {
  const { items } = useCart();
  // Preço e stock atuais, e não os de quando o produto foi adicionado
  const { data, error } = useApi<{ products: ShopProduct[] }>(
    `/guide/products?ids=${items.map((item) => item.id).join(',')}`,
  );
  if (!data) return error ? <Alert text={error} /> : <Loading />;

  const lines = items.map((item) => ({
    item,
    product: data.products.find((product) => product.id === item.id),
  }));
  const total = lines.reduce(
    (sum, { item, product }) => sum + (product?.price ?? 0) * item.quantity,
    0,
  );
  const available = lines.every(({ item, product }) => product && item.quantity <= product.stock);

  return (
    <>
      <Alert text={error} />
      <ul className="space-y-3">
        {lines.map((line) => (
          <CartLine key={line.item.id} {...line} />
        ))}
      </ul>
      <p className="flex justify-between text-lg font-semibold">
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </p>
      {available ? (
        <Link to="/finalizar" className="btn btn-primary block text-center">
          Finalizar encomenda
        </Link>
      ) : (
        <p>Corrija os produtos assinalados para finalizar a encomenda.</p>
      )}
    </>
  );
}

export default function CartPage() {
  const { count } = useCart();

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>Carrinho</h1>
      {count > 0 ? <CartContents /> : <p>O carrinho está vazio.</p>}
      <Link to="/loja" className="link inline-block">
        Continuar a comprar
      </Link>
    </main>
  );
}
