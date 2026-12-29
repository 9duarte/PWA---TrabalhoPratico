export type OrderStatus = 'CONFIRMED' | 'READY' | 'DELIVERED';

export const orderStatusNames: Record<OrderStatus, string> = {
  CONFIRMED: 'Confirmada',
  READY: 'Pronta',
  DELIVERED: 'Entregue',
};

export interface Order {
  id: number;
  customerName: string;
  email: string;
  total: number;
  status: OrderStatus;
  createdAt: string;
  items: { id: number; name: string; unitPrice: number; quantity: number }[];
}
