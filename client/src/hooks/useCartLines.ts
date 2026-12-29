import type { ShopProduct } from '../api/products';
import { useApi } from './useApi';
import { useCart } from './useCart';

/**
 * O carrinho com o preço e o stock atuais, e não os de quando cada produto foi adicionado.
 * Usar só com produtos no carrinho, para não pedir uma lista vazia à API.
 */
export function useCartLines() {
  const { items } = useCart();
  const { data, error, reload } = useApi<{ products: ShopProduct[] }>(
    `/guide/products?ids=${items.map((item) => item.id).join(',')}`,
  );
  const lines = items.map((item) => ({
    item,
    /** undefined se o produto já não estiver à venda. */
    product: data?.products.find((product) => product.id === item.id),
  }));

  return {
    lines,
    loaded: data !== null,
    error,
    reload,
    total: lines.reduce((sum, { item, product }) => sum + (product?.price ?? 0) * item.quantity, 0),
    /** Tudo à venda e com stock que chegue. */
    available: lines.every(({ item, product }) => product && item.quantity <= product.stock),
  };
}
