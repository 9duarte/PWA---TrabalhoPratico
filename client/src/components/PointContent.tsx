import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { GuidePoint } from '../api/guide';
import { fileUrl } from '../api/museum';
import { categoryNames } from '../api/points';

function Heading({ point }: { point: GuidePoint }) {
  return (
    <header>
      <h1>{point.title}</h1>
      <p className="text-sm">
        {categoryNames[point.category]} · {point.room.name}
      </p>
    </header>
  );
}

const Credit = ({ text }: { text: string | null }) =>
  text && <figcaption className="mt-1 text-xs">{text}</figcaption>;

/** Modelo "imagem em destaque": a imagem ocupa a largura toda, com o título por cima. */
function HeroTop({ point }: { point: GuidePoint }) {
  if (!point.image) return <Heading point={point} />;
  return (
    <figure>
      <div className="relative overflow-hidden rounded-xl">
        <img
          src={fileUrl(point.image.id)}
          alt={point.title}
          className="h-72 w-full object-cover @lg:h-96"
        />
        {/* O fundo escurecido garante que o título se lê sobre qualquer imagem */}
        <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 to-transparent p-4 pt-16 text-white">
          <Heading point={point} />
        </div>
      </div>
      <Credit text={point.image.credit} />
    </figure>
  );
}

/** Modelo "lado a lado": imagem e texto em duas colunas, ou empilhados num ecrã pequeno. */
function ImageAndText({ point }: { point: GuidePoint }) {
  const text = <p className="whitespace-pre-line">{point.description}</p>;
  if (!point.image) return text;
  return (
    <div className="grid gap-4 @lg:grid-cols-2 @lg:items-start">
      <figure>
        <img src={fileUrl(point.image.id)} alt={point.title} className="w-full rounded-xl" />
        <Credit text={point.image.credit} />
      </figure>
      {text}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/**
 * Conteúdo de um ponto, no modelo escolhido e pela ordem e visibilidade das secções.
 * Usado na página do visitante e na pré-visualização do backoffice, para serem sempre iguais.
 */
export function PointContent({ point }: { point: GuidePoint }) {
  const gallery = point.attachments.filter((file) => file.kind === 'IMAGE');
  const pdfs = point.attachments.filter((file) => file.kind === 'PDF');
  const sideBySide = point.layout === 'SIDE_BY_SIDE';

  // A imagem principal não é uma secção: o lugar dela depende do modelo
  const sections: Record<string, ReactNode> = {
    description: sideBySide ? (
      <ImageAndText point={point} />
    ) : (
      <p className="whitespace-pre-line">{point.description}</p>
    ),
    gallery: gallery.length > 0 && (
      <Section title="Galeria">
        <ul className="grid grid-cols-2 gap-2 @lg:grid-cols-3">
          {gallery.map((file) => (
            <li key={file.id}>
              <img src={fileUrl(file.id)} alt={file.name} loading="lazy" className="rounded-lg" />
              {file.credit && <span className="text-xs">{file.credit}</span>}
            </li>
          ))}
        </ul>
      </Section>
    ),
    video: point.videos.length > 0 && (
      <Section title="Vídeos">
        <ul>
          {point.videos.map((video) => (
            <li key={video.id}>
              <a href={video.url} target="_blank" rel="noreferrer" className="link break-all">
                {video.title || video.url}
              </a>
            </li>
          ))}
        </ul>
      </Section>
    ),
    documents: pdfs.length > 0 && (
      <Section title="Documentos">
        <ul>
          {pdfs.map((file) => (
            <li key={file.id}>
              <a href={fileUrl(file.id)} target="_blank" rel="noreferrer" className="link">
                {file.name}
              </a>
            </li>
          ))}
        </ul>
      </Section>
    ),
    challenges: point.challenges.length > 0 && (
      <Section title="Desafios">
        <ul>
          {point.challenges.map((challenge) => (
            <li key={challenge.id}>
              <Link to={`/desafios/${challenge.id}`} className="link">
                {challenge.title}
              </Link>
            </li>
          ))}
        </ul>
      </Section>
    ),
  };

  return (
    // @container: as colunas dependem da largura deste bloco e não da do ecrã
    <article className="@container space-y-4">
      {sideBySide ? <Heading point={point} /> : <HeroTop point={point} />}
      {point.sections
        .filter((section) => section.visible && sections[section.key])
        .map((section) => (
          <div key={section.key}>{sections[section.key]}</div>
        ))}
    </article>
  );
}
