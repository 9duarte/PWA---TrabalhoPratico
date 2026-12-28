/** Conteúdo de um ponto, pela ordem e visibilidade das secções e no modelo escolhido. */
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { GuidePoint } from '../api/guide';
import { fileUrl } from '../api/museum';

export function PointContent({ point }: { point: GuidePoint }) {
  const gallery = point.attachments.filter((file) => file.kind === 'IMAGE');
  const pdfs = point.attachments.filter((file) => file.kind === 'PDF');

  const sections: Record<string, ReactNode> = {
    challenges: point.challenges.length > 0 && (
      <section>
        <h2 className="mb-2 font-semibold">Desafios</h2>
        <ul>
          {point.challenges.map((challenge) => (
            <li key={challenge.id}>
              <Link to={`/desafios/${challenge.id}`} className="link">
                {challenge.title}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    ),
    image: point.image && (
      <figure>
        <img src={fileUrl(point.image.id)} alt={point.title} className="w-full rounded-xl" />
        {point.image.credit && (
          <figcaption className="mt-1 text-xs">{point.image.credit}</figcaption>
        )}
      </figure>
    ),
    description: <p className="whitespace-pre-line">{point.description}</p>,
    gallery: gallery.length > 0 && (
      <section>
        <h2 className="mb-2 font-semibold">Galeria</h2>
        <ul className="grid grid-cols-2 gap-2">
          {gallery.map((file) => (
            <li key={file.id}>
              <img src={fileUrl(file.id)} alt={file.name} loading="lazy" className="rounded-lg" />
              {file.credit && <span className="text-xs">{file.credit}</span>}
            </li>
          ))}
        </ul>
      </section>
    ),
    video: point.videos.length > 0 && (
      <section>
        <h2 className="mb-2 font-semibold">Vídeos</h2>
        <ul>
          {point.videos.map((video) => (
            <li key={video.id}>
              <a href={video.url} target="_blank" rel="noreferrer" className="link break-all">
                {video.title || video.url}
              </a>
            </li>
          ))}
        </ul>
      </section>
    ),
    documents: pdfs.length > 0 && (
      <section>
        <h2 className="mb-2 font-semibold">Documentos</h2>
        <ul>
          {pdfs.map((file) => (
            <li key={file.id}>
              <a href={fileUrl(file.id)} target="_blank" rel="noreferrer" className="link">
                {file.name}
              </a>
            </li>
          ))}
        </ul>
      </section>
    ),
  };

  return (
    <div
      className={
        point.layout === 'SIDE_BY_SIDE' ? 'grid gap-4 sm:grid-cols-2 sm:items-start' : 'space-y-4'
      }
    >
      {point.sections
        .filter((section) => section.visible && sections[section.key])
        .map((section) => (
          <div key={section.key}>{sections[section.key]}</div>
        ))}
    </div>
  );
}
