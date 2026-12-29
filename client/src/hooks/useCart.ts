import { useContext } from 'react';
import { CartContext } from '../contexts/CartContext';

export function useCart() {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart tem de ser usado dentro de CartProvider');
  return cart;
}
