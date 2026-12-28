import { api } from '../api/http';
import { fileUrl } from '../api/museum';
import type { Point } from '../api/points';
import { useApi } from '../hooks/useApi';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';
import { ImageForm } from './ImageForm';

interface FileInfo {
  id: number;
  kind: 'IMAGE' | 'PDF';
  name: string;
  credit: string | null;
}

export interface Media {
  image: FileInfo | null;
  attachments: FileInfo[];
  videos: { id: number; url: string; title: string | null }[];
}

/** Imagem, galeria, documentos e vídeos de um ponto. */
export function PointMedia({ point, onClose }: { point: Point; onClose: () => void }) {
  const { data, error, reload } = useApi<{ media: Media }>(`/points/${point.id}/media`);
  const path = `/points/${point.id}`;

  const gallery = useSubmit(async (_data, form) => {
    await api(`${path}/gallery`, 'POST', new FormData(form));
    form.reset();
    reload();
  });
  const documents = useSubmit(async (_data, form) => {
    await api(`${path}/documents`, 'POST', new FormData(form));
    form.reset();
    reload();
  });
  const videos = useSubmit(async (values, form) => {
    await api(`${path}/videos`, 'POST', values);
    form.reset();
    reload();
  });

  const remove = useSubmit(async (values) => {
    await api(`${path}/${values.target}`, 'DELETE');
    reload();
  });
  const removeButton = (target: string, name: string) => (
    <form onSubmit={remove.onSubmit} className="inline">
      <input type="hidden" name="target" value={target} />
      <button className="link ml-3 cursor-pointer" aria-label={`Remover ${name}`}>
        Remover
      </button>
    </form>
  );

  const media = data?.media;
  const images = media?.attachments.filter((file) => file.kind === 'IMAGE') ?? [];
  const pdfs = media?.attachments.filter((file) => file.kind === 'PDF') ?? [];

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold">Ficheiros de "{point.title}"</h2>
        <button className="btn btn-secondary" onClick={onClose}>
          Fechar
        </button>
      </div>
      <Alert text={error || remove.error} />

      {media && (
        <ImageForm
          title="Imagem principal"
          path={`${path}/image`}
          image={media.image}
          onSaved={reload}
        />
      )}

      <div className="card space-y-3">
        <h3 className="font-semibold">Galeria</h3>
        <ul className="flex flex-wrap gap-3">
          {images.map((file) => (
            <li key={file.id} className="text-sm">
              <img src={fileUrl(file.id)} alt={file.name} className="h-28 rounded-lg" />
              {removeButton(`files/${file.id}`, file.name)}
            </li>
          ))}
        </ul>
        <form onSubmit={gallery.onSubmit} className="space-y-3">
          <Field
            label="Nova imagem (até 4 MB)"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            required
          />
          <Field label="Fonte e licença" name="credit" maxLength={190} />
          <Alert text={gallery.error} />
          <button disabled={gallery.sending} className="btn btn-primary">
            Juntar à galeria
          </button>
        </form>
      </div>

      <div className="card space-y-3">
        <h3 className="font-semibold">Documentos PDF</h3>
        <ul className="text-sm">
          {pdfs.map((file) => (
            <li key={file.id}>
              <a href={fileUrl(file.id)} target="_blank" rel="noreferrer" className="link">
                {file.name}
              </a>
              {removeButton(`files/${file.id}`, file.name)}
            </li>
          ))}
        </ul>
        <form onSubmit={documents.onSubmit} className="space-y-3">
          <Field
            label="Novo PDF (até 4 MB)"
            name="document"
            type="file"
            accept="application/pdf"
            required
          />
          <Alert text={documents.error} />
          <button disabled={documents.sending} className="btn btn-primary">
            Juntar documento
          </button>
        </form>
      </div>

      <div className="card space-y-3">
        <h3 className="font-semibold">Vídeos</h3>
        <ul className="text-sm">
          {media?.videos.map((video) => (
            <li key={video.id}>
              <a href={video.url} target="_blank" rel="noreferrer" className="link break-all">
                {video.title || video.url}
              </a>
              {removeButton(`videos/${video.id}`, video.title || video.url)}
            </li>
          ))}
        </ul>
        <form onSubmit={videos.onSubmit} className="space-y-3">
          <Field label="Ligação do vídeo" name="url" type="url" required />
          <Field label="Título (opcional)" name="title" maxLength={150} />
          <Alert text={videos.error} />
          <button disabled={videos.sending} className="btn btn-primary">
            Juntar vídeo
          </button>
        </form>
      </div>
    </section>
  );
}
