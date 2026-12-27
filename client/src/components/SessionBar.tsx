import { Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';

/** Cabeçalho provisório, até existir o layout do backoffice. */
export function SessionBar() {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="flex items-center justify-end gap-4 border-b border-stone-200 bg-white px-6 py-3 dark:border-stone-800 dark:bg-stone-900">
        <span className="text-sm font-medium">{user?.name}</span>
        <button onClick={() => void logout()} className="btn btn-secondary text-sm">
          Sair
        </button>
      </header>
      <Outlet />
    </>
  );
}
