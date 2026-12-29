import { Link } from 'react-router';
import { fileUrl, type Museum } from '../../api/museum';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { useApi } from '../../hooks/useApi';
import { usePageMeta } from '../../hooks/usePageMeta';

const links = [
  { to: '/percursos', title: 'Percursos', text: 'Visitas sugeridas, com distinção no fim' },
  { to: '/salas', title: 'Salas', text: 'O que há em cada espaço' },
  { to: '/pontos', title: 'Pontos de interesse', text: 'Pesquisar todas as peças' },
  { to: '/qr', title: 'Ler QR Code', text: 'Abrir a peça que tem à frente' },
];

export default function HomePage() {
  const { data, error } = useApi<{ museum: Museum | null }>('/museum');
  const museum = data?.museum;
  usePageMeta(museum?.name, museum?.description);

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      {museum?.image && (
        <figure>
          <img
            src={fileUrl(museum.image.id)}
            alt={museum.name}
            className="h-56 w-full rounded-xl object-cover sm:h-80"
          />
          {museum.image.credit && (
            <figcaption className="mt-1 text-xs">{museum.image.credit}</figcaption>
          )}
        </figure>
      )}
      <h1>{museum?.name ?? 'Museu'}</h1>
      <Alert text={error} />
      {!data && !error && <Loading />}
      {museum && <p className="whitespace-pre-line">{museum.description}</p>}

      <ul className="grid gap-3 sm:grid-cols-2">
        {links.map((link) => (
          <li key={link.to}>
            <Link to={link.to} className="card block h-full py-4">
              <span className="block font-medium">{link.title}</span>
              <span className="text-sm">{link.text}</span>
            </Link>
          </li>
        ))}
      </ul>

      {museum && (
        <section className="card space-y-2 text-sm">
          <h2 className="text-base font-semibold">Informações</h2>
          <p>Horário: {museum.openingHours}</p>
          <p>
            Telefone:{' '}
            <a className="link" href={`tel:${museum.phone.replaceAll(' ', '')}`}>
              {museum.phone}
            </a>
          </p>
          <p>
            Email:{' '}
            <a className="link break-all" href={`mailto:${museum.email}`}>
              {museum.email}
            </a>
          </p>
        </section>
      )}
    </main>
  );
}
