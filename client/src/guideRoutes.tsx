import type { RouteObject } from 'react-router';
import HomePage from './pages/guide/HomePage';
import RoomsPage from './pages/guide/RoomsPage';
import RoomPage from './pages/guide/RoomPage';
import PointsPage from './pages/guide/PointsPage';
import PointPage from './pages/guide/PointPage';
import TrailsPage from './pages/guide/TrailsPage';
import TrailPage from './pages/guide/TrailPage';
import QrReaderPage from './pages/guide/QrReaderPage';
import VisitPage from './pages/guide/VisitPage';
import ChallengePage from './pages/guide/ChallengePage';
import MorePage from './pages/guide/MorePage';
import ShopPage from './pages/guide/ShopPage';
import ProductPage from './pages/guide/ProductPage';
import CartPage from './pages/guide/CartPage';
import CheckoutPage from './pages/guide/CheckoutPage';
import OrdersPage from './pages/guide/OrdersPage';
import ChatPage from './pages/guide/ChatPage';
import SurveyPage from './pages/guide/SurveyPage';

export const guideRoutes: RouteObject[] = [
  { path: '/', element: <HomePage /> },
  { path: '/salas', element: <RoomsPage /> },
  { path: '/salas/:id', element: <RoomPage /> },
  { path: '/pontos', element: <PointsPage /> },
  { path: '/p/:code', element: <PointPage /> },
  { path: '/percursos', element: <TrailsPage /> },
  { path: '/percursos/:id', element: <TrailPage /> },
  { path: '/qr', element: <QrReaderPage /> },
  { path: '/visita', element: <VisitPage /> },
  { path: '/desafios/:id', element: <ChallengePage /> },
  { path: '/mais', element: <MorePage /> },
  { path: '/loja', element: <ShopPage /> },
  { path: '/loja/:id', element: <ProductPage /> },
  { path: '/carrinho', element: <CartPage /> },
  { path: '/finalizar', element: <CheckoutPage /> },
  { path: '/encomendas', element: <OrdersPage /> },
  { path: '/chat', element: <ChatPage /> },
  { path: '/avaliar', element: <SurveyPage /> },
];
