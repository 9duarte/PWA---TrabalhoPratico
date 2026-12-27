import { Outlet, useRoutes } from 'react-router';
import { backofficeRoutes } from './backofficeRoutes';
import { AuthProvider } from './contexts/AuthContext';
import { guideRoutes } from './guideRoutes';
import NotFoundPage from './pages/NotFoundPage';

// Só o backoffice tem contas; o guia do visitante não pergunta pela sessão
const backoffice = {
  element: (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  ),
  children: backofficeRoutes,
};

export default function App() {
  return useRoutes([...guideRoutes, backoffice, { path: '*', element: <NotFoundPage /> }]);
}
