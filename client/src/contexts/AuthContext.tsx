import { createContext, useEffect, useState, type ReactNode } from 'react';
import { api, UNAUTHORIZED_EVENT } from '../api/http';

export type Role = 'ADMIN' | 'MANAGER' | 'STAFF';

export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  role: Role;
}

export interface Auth {
  user: User | null;
  /** Verdadeiro enquanto não se sabe se já existe sessão. */
  loading: boolean;
  login: (identifier: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Atualiza os dados mostrados depois de editar o perfil. */
  setUser: (user: User) => void;
}

export const AuthContext = createContext<Auth | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const forget = () => setUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, forget);

    api<{ user: User }>('/auth/me')
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));

    return () => window.removeEventListener(UNAUTHORIZED_EVENT, forget);
  }, []);

  const login = async (identifier: string, password: string) => {
    const data = await api<{ user: User }>('/auth/login', 'POST', { identifier, password });
    setUser(data.user);
  };

  const logout = async () => {
    await api('/auth/logout', 'POST');
    setUser(null);
  };

  return <AuthContext value={{ user, loading, login, logout, setUser }}>{children}</AuthContext>;
}
