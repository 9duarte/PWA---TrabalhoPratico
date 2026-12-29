import { Link } from 'react-router';
import { formatPrice } from '../../api/products';
import { Alert } from '../../components/Alert';
import { CartLine } from '../../components/CartLine';
import { Loading } from '../../components/Loading';
import { useCart } from '../../hooks/useCart';
import { useCartLines } from '../../hooks/useCartLines';

function CartContents() {
  const { lines, loaded, error, total, available } = useCartLines();
  if (!loaded) return error ? <Alert text={error} /> : <Loading />;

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
