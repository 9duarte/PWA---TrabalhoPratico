import type { RouteObject } from 'react-router';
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

export const backofficeRoutes: RouteObject[] = [
  { path: '/login', element: <LoginPage /> },
  { path: '/login/qr', element: <LoginQrPage /> },
  { path: '/registo', element: <RegisterPage /> },
  { path: '/admin', element: <DashboardPage /> },
  { path: '/admin/museu', element: <MuseumPage /> },
  { path: '/admin/salas', element: <RoomsPage /> },
  { path: '/admin/pontos', element: <PointsPage /> },
  { path: '/admin/percursos', element: <TrailsPage /> },
  { path: '/admin/desafios', element: <ChallengesPage /> },
  { path: '/admin/layouts', element: <LayoutsPage /> },
  { path: '/admin/produtos', element: <ProductsPage /> },
  { path: '/admin/encomendas', element: <OrdersPage /> },
  { path: '/admin/conversas', element: <ConversationsPage /> },
  { path: '/admin/satisfacao', element: <SurveysPage /> },
  { path: '/admin/utilizadores', element: <UsersPage /> },
  { path: '/admin/pedidos', element: <AccessRequestsPage /> },
  { path: '/admin/perfil', element: <ProfilePage /> },
];
