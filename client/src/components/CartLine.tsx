import { Link } from 'react-router';
import { formatPrice, type ShopProduct } from '../api/products';
import type { CartItem } from '../contexts/CartContext';
import { useCart } from '../hooks/useCart';

interface Props {
  item: CartItem;
  /** undefined se o produto já não estiver à venda. */
  product?: ShopProduct;
}

/** Uma linha do carrinho: quantidade, subtotal e aviso se já não houver stock que chegue. */
export function CartLine({ item, product }: Props) {
  const { setQuantity } = useCart();
  const remove = (name: string) => (
    <button
      type="button"
      className="link cursor-pointer text-sm"
      aria-label={`Remover ${name}`}
      onClick={() => setQuantity(item.id, 0)}
    >
      Remover
    </button>
  );

  if (!product) {
    return (
      <li className="card flex items-center justify-between gap-4 py-4">
        <p role="alert">Este produto já não está à venda.</p>
        {remove('produto indisponível')}
      </li>
    );
  }

  const { name, price, stock } = product;
  return (
    <li className="card space-y-3 py-4">
      <div className="flex justify-between gap-4">
        <Link to={`/loja/${product.id}`} className="font-medium hover:underline">
          {name}
        </Link>
        <span className="whitespace-nowrap">{formatPrice(price * item.quantity)}</span>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn btn-secondary"
          aria-label={`Menos um ${name}`}
          disabled={item.quantity <= 1}
          onClick={() => setQuantity(item.id, item.quantity - 1)}
        >
          −
        </button>
        <span aria-label={`Quantidade de ${name}`} role="status">
          {item.quantity}
        </span>
        <button
          type="button"
          className="btn btn-secondary"
          aria-label={`Mais um ${name}`}
          disabled={item.quantity >= stock}
          onClick={() => setQuantity(item.id, item.quantity + 1)}
        >
          +
        </button>
        <span className="mr-auto text-sm">{formatPrice(price)} cada</span>
        {remove(name)}
      </div>
      {item.quantity > stock && (
        <p role="alert" className="text-sm text-red-700 dark:text-red-300">
          {stock === 0 ? 'Esgotou. Remova-o para continuar.' : `Só há ${stock} em stock.`}{' '}
          {stock > 0 && (
            <button
              type="button"
              className="link cursor-pointer"
              onClick={() => setQuantity(item.id, stock)}
            >
              Ficar com {stock}
            </button>
          )}
        </p>
      )}
    </li>
  );
}
