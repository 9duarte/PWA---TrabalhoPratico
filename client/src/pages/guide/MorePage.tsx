import { Link } from 'react-router';

const links = [
  { to: '/salas', text: 'Salas' },
  { to: '/pontos', text: 'Pontos de interesse' },
  { to: '/loja', text: 'Loja do museu' },
  { to: '/carrinho', text: 'Carrinho' },
  { to: '/encomendas', text: 'As minhas encomendas' },
  { to: '/chat', text: 'Falar com o museu' },
  { to: '/avaliar', text: 'Avaliar a visita' },
];

export default function MorePage() {
  return (
    <main className="mx-auto max-w-3xl space-y-3 p-6">
      <h1>Mais</h1>
      <ul className="card divide-y divide-stone-200 py-2 dark:divide-stone-800">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="block py-3 hover:underline">
              {link.text}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
