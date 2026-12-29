import { Outlet, useRoutes } from 'react-router';
import { backofficeRoutes } from './backofficeRoutes';
import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ToastHost } from './components/ToastHost';
import { GuideLayout } from './components/GuideLayout';
import { ThemeProvider } from './contexts/ThemeContext';
import { useRouteMeta } from './hooks/usePageMeta';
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

const guide = {
  element: (
    <CartProvider>
      <GuideLayout />
    </CartProvider>
  ),
  children: guideRoutes,
};

export default function App() {
  useRouteMeta();
  const page = useRoutes([guide, backoffice, { path: '*', element: <NotFoundPage /> }]);
  return (
    <ThemeProvider>
      {page}
      <ToastHost />
    </ThemeProvider>
  );
}
