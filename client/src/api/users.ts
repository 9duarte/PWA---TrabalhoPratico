import type { Role, User } from '../contexts/AuthContext';

export interface Account extends User {
  status: 'PENDING' | 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

export const roleNames: Record<Role, string> = {
  ADMIN: 'Administrador',
  MANAGER: 'Gestor',
  STAFF: 'Utilizador',
};
