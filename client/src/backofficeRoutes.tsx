import type { RouteObject } from 'react-router';
import { BackofficeLayout } from './components/BackofficeLayout';
import { RequireAuth } from './components/RequireAuth';
import type { Role } from './contexts/AuthContext';
import LoginPage from './pages/backoffice/LoginPage';
import LoginQrPage from './pages/backoffice/LoginQrPage';
import RegisterPage from './pages/backoffice/RegisterPage';
import DashboardPage from './pages/backoffice/DashboardPage';
import MuseumPage from './pages/backoffice/MuseumPage';
import RoomsPage from './pages/backoffice/RoomsPage';
import PointsPage from './pages/backoffice/PointsPage';
import TrailsPage from './pages/backoffice/TrailsPage';
import ChallengesPage from './pages/backoffice/ChallengesPage';
import LayoutsPage from './pages/backoffice/LayoutsPage';
import ProductsPage from './pages/backoffice/ProductsPage';
import OrdersPage from './pages/backoffice/OrdersPage';
import ConversationsPage from './pages/backoffice/ConversationsPage';
import SurveysPage from './pages/backoffice/SurveysPage';
import UsersPage from './pages/backoffice/UsersPage';
import AccessRequestsPage from './pages/backoffice/AccessRequestsPage';
import ProfilePage from './pages/backoffice/ProfilePage';

/** Páginas só para alguns perfis. */
const only = (roles: Role[], children: RouteObject[]): RouteObject => ({
  element: <RequireAuth roles={roles} />,
  children,
});

export const backofficeRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/login/qr', element: <LoginQrPage /> },
  { path: '/registo', element: <RegisterPage /> },
  {
    element: <RequireAuth />,
    children: [
      {
        element: <BackofficeLayout />,
        children: [
          { path: '/admin/salas', element: <RoomsPage /> },
          { path: '/admin/pontos', element: <PointsPage /> },
          { path: '/admin/percursos', element: <TrailsPage /> },
          { path: '/admin/desafios', element: <ChallengesPage /> },
          { path: '/admin/layouts', element: <LayoutsPage /> },
          { path: '/admin/conversas', element: <ConversationsPage /> },
          { path: '/admin/perfil', element: <ProfilePage /> },
          only(
            ['ADMIN', 'MANAGER'],
            [
              { path: '/admin', element: <DashboardPage /> },
              { path: '/admin/produtos', element: <ProductsPage /> },
              { path: '/admin/encomendas', element: <OrdersPage /> },
              { path: '/admin/satisfacao', element: <SurveysPage /> },
            ],
          ),
          only(
            ['ADMIN'],
            [
              { path: '/admin/museu', element: <MuseumPage /> },
              { path: '/admin/utilizadores', element: <UsersPage /> },
              { path: '/admin/pedidos', element: <AccessRequestsPage /> },
            ],
          ),
        ],
      },
    ],
  },
];
