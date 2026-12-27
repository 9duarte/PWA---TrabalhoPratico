import { Link } from 'react-router';

export default function NotFoundPage() {
  return (
    <main className="mx-auto max-w-3xl space-y-3 p-6">
      <h1>Página não encontrada</h1>
      <Link to="/" className="link">
        Voltar ao início
      </Link>
    </main>
  );
}
