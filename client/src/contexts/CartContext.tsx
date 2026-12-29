import { createContext, useEffect, useMemo, useState, type ReactNode } from 'react';

/** Só o produto e a quantidade: o nome, o preço e o stock pedem-se sempre à API. */
export interface CartItem {
  id: number;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  /** Número total de unidades. */
  count: number;
  /** Junta o produto ou muda-lhe a quantidade; com 0, retira-o. */
  setQuantity: (id: number, quantity: number) => void;
  clear: () => void;
}

const STORAGE_KEY = 'cart';

export const CartContext = createContext<Cart | null>(null);

const isPositive = (value: unknown) => Number.isInteger(value) && (value as number) > 0;

/** Lê o carrinho guardado; ignora o que não for válido, porque o visitante pode alterá-lo. */
function readCart(): CartItem[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved
      .filter((item) => isPositive(item?.id) && isPositive(item?.quantity))
      .map(({ id, quantity }) => ({ id, quantity }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(readCart);

  // O evento "storage" só chega aos outros separadores: mantém-nos com o mesmo carrinho
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setItems(readCart());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const value = useMemo(() => {
    function save(next: CartItem[]) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setItems(next);
    }
    return {
      items,
      count: items.reduce((total, item) => total + item.quantity, 0),
      setQuantity: (id: number, quantity: number) => {
        const exists = items.some((item) => item.id === id);
        const next = exists
          ? items.map((item) => (item.id === id ? { id, quantity } : item))
          : [...items, { id, quantity }];
        save(next.filter((item) => item.quantity > 0));
      },
      clear: () => save([]),
    };
  }, [items]);

  return <CartContext value={value}>{children}</CartContext>;
}
