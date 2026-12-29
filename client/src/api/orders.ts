export interface Order {
  id: number;
  customerName: string;
  email: string;
  total: number;
  status: 'CONFIRMED' | 'READY' | 'DELIVERED';
  createdAt: string;
  items: { id: number; name: string; unitPrice: number; quantity: number }[];
}
