import type { ContentStatus } from './content';

export const productCategoryNames = {
  BOOKS: 'Livros',
  STATIONERY: 'Papelaria',
  DECORATION: 'Decoração',
  OTHER: 'Outros',
};

export interface Product {
  id: number;
  name: string;
  description: string;
  category: keyof typeof productCategoryNames;
  price: number;
  stock: number;
  status: ContentStatus;
  image: { id: number; name: string; credit: string | null } | null;
}

const euros = new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' });
export const formatPrice = (value: number) => euros.format(value);
