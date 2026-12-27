import { Link, Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';

/** Cabeçalho provisório, até existir o layout do backoffice. */
export function SessionBar() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="flex flex-wrap items-center justify-end gap-4 border-b border-stone-200 bg-white px-6 py-3 dark:border-stone-800 dark:bg-stone-900">
        <Link to="/admin/pontos" className="link text-sm">
          Pontos
        </Link>
        {user?.role === 'ADMIN' && (
          <>
            <Link to="/admin/utilizadores" className="link text-sm">
              Funcionários
            </Link>
            <Link to="/admin/pedidos" className="link text-sm">
              Pedidos de acesso
            </Link>
          </>
        )}
        <Link to="/admin/perfil" className="link text-sm font-medium">
          {user?.name}
        </Link>
        <button onClick={() => void logout()} className="btn btn-secondary text-sm">
          Sair
        </button>
      </header>
      <Outlet />
    </>
  );
}
