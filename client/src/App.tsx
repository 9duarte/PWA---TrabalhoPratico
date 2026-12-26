import { useRoutes } from 'react-router';
import { backofficeRoutes } from './backofficeRoutes';
import { guideRoutes } from './guideRoutes';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return useRoutes([...guideRoutes, ...backofficeRoutes, { path: '*', element: <NotFoundPage /> }]);
}
