import { Link, NavLink, Outlet } from 'react-router';
import { useCart } from '../hooks/useCart';
import { Realtime } from './Realtime';
import { ThemeToggle } from './ThemeToggle';

const tabs = [
  { to: '/', text: 'Início' },
  { to: '/percursos', text: 'Percursos' },
  { to: '/qr', text: 'Ler QR' },
  { to: '/visita', text: 'Visita' },
  { to: '/mais', text: 'Mais' },
];

/** Cabeçalho e barra inferior do guia, pensados para usar com o polegar. */
export function GuideLayout() {
  const { count } = useCart();
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center gap-4 border-b border-stone-200 bg-white px-4 py-2 dark:border-stone-800 dark:bg-stone-900">
        <Link to="/" className="mr-auto font-semibold">
          Guia do Museu
        </Link>
        {count > 0 && (
          <Link to="/carrinho" className="link text-sm font-medium">
            Carrinho ({count})
          </Link>
        )}
        <ThemeToggle />
      </header>
      <Realtime as="visitor" />
      <div className="flex-1">
        <Outlet />
      </div>
      <nav
        aria-label="Navegação do guia"
        className="sticky bottom-0 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)] dark:border-stone-800 dark:bg-stone-900"
      >
        <ul className="mx-auto grid max-w-3xl grid-cols-5 gap-1 p-1">
          {tabs.map((tab) => (
            <li key={tab.to}>
              <NavLink
                to={tab.to}
                end={tab.to === '/'}
                className="nav-link flex min-h-12 items-center justify-center px-1 text-center"
              >
                {tab.text}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
