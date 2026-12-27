import { Navigate, Outlet, useLocation } from 'react-router';
import type { Role } from '../contexts/AuthContext';
import { useAuth } from '../hooks/useAuth';

/** Protege as rotas filhas. A API volta sempre a verificar as permissões. */
export function RequireAuth({ roles }: { roles?: Role[] }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <p>A carregar…</p>;
  if (!user) return <Navigate to="/login" state={{ from: pathname }} replace />;
  if (roles && !roles.includes(user.role)) {
    // O Utilizador não tem dashboard: entra nos pontos de interesse
    if (pathname === '/admin') return <Navigate to="/admin/pontos" replace />;
    return (
      <main className="mx-auto max-w-3xl space-y-3 p-6">
        <h1>Sem permissão</h1>
        <p>O seu perfil não tem acesso a esta página.</p>
      </main>
    );
  }
  return <Outlet />;
}
