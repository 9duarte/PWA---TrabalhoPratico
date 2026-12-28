import { useState } from 'react';
import { NavLink, Outlet } from 'react-router';
import type { Role } from '../contexts/AuthContext';
import { useAuth } from '../hooks/useAuth';
import { Realtime } from './Realtime';
import { ThemeToggle } from './ThemeToggle';

interface MenuItem {
  to: string;
  text: string;
  /** Perfis que veem a opção; sem isto, todos. Tem de acompanhar o backofficeRoutes. */
  roles?: Role[];
}

const managers: Role[] = ['ADMIN', 'MANAGER'];

const menu: MenuItem[] = [
  { to: '/admin', text: 'Dashboard', roles: managers },
  { to: '/admin/museu', text: 'Museu', roles: ['ADMIN'] },
  { to: '/admin/salas', text: 'Salas' },
  { to: '/admin/pontos', text: 'Pontos de interesse' },
  { to: '/admin/percursos', text: 'Percursos' },
  { to: '/admin/desafios', text: 'Desafios' },
  { to: '/admin/layouts', text: 'Modelos de apresentação' },
  { to: '/admin/produtos', text: 'Produtos', roles: managers },
  { to: '/admin/encomendas', text: 'Encomendas', roles: managers },
  { to: '/admin/conversas', text: 'Conversas' },
  { to: '/admin/satisfacao', text: 'Satisfação', roles: managers },
  { to: '/admin/utilizadores', text: 'Funcionários', roles: ['ADMIN'] },
  { to: '/admin/pedidos', text: 'Pedidos de acesso', roles: ['ADMIN'] },
];

/** Cabeçalho e menu do backoffice. Em ecrãs pequenos, o menu abre com um botão. */
export function BackofficeLayout() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex flex-wrap items-center gap-3 border-b border-stone-200 bg-white px-4 py-3 dark:border-stone-800 dark:bg-stone-900">
        <button
          type="button"
          className="btn btn-secondary text-sm md:hidden"
          aria-expanded={open}
          aria-controls="menu-backoffice"
          onClick={() => setOpen(!open)}
        >
          Menu
        </button>
        <span className="mr-auto font-semibold">Backoffice</span>
        <ThemeToggle />
        <NavLink to="/admin/perfil" className="link text-sm font-medium">
          {user.name}
        </NavLink>
        <button type="button" onClick={() => void logout()} className="btn btn-secondary text-sm">
          Sair
        </button>
      </header>
      <Realtime as="staff" />

      <div className="flex flex-1 flex-col md:flex-row">
        <nav
          id="menu-backoffice"
          aria-label="Menu do backoffice"
          className={`${open ? 'block' : 'hidden'} shrink-0 border-b border-stone-200 bg-white p-3 md:block md:w-60 md:border-r md:border-b-0 dark:border-stone-800 dark:bg-stone-900`}
        >
          <ul className="space-y-1">
            {menu
              .filter((item) => !item.roles || item.roles.includes(user.role))
              .map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.to === '/admin'}
                    onClick={() => setOpen(false)}
                    className="nav-link"
                  >
                    {item.text}
                  </NavLink>
                </li>
              ))}
          </ul>
        </nav>
        {/* min-w-0 deixa as tabelas largas deslizarem em vez de esticarem a página */}
        <div className="min-w-0 flex-1">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
