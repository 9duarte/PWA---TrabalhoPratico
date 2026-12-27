import { Outlet } from 'react-router';
import { useAuth } from '../hooks/useAuth';

/** Cabeçalho provisório, até existir o layout do backoffice. */
export function SessionBar() {
  const { user, logout } = useAuth();

  return (
    <>
      <header>
        {user?.name} <button onClick={() => void logout()}>Sair</button>
      </header>
      <Outlet />
    </>
  );
}
