import { api } from '../api/http';
import { fileUrl } from '../api/museum';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { Field } from './Field';

const MAX_SIZE = 4 * 1024 * 1024;

interface Props {
  title: string;
  /** Endereço da API que recebe a imagem, por exemplo "/museum/image". */
  path: string;
  image: { id: number; credit: string | null } | null;
  onSaved: () => void;
}

/** Mostra a imagem atual e permite trocá-la, com a indicação da fonte. */
export function ImageForm({ title, path, image, onSaved }: Props) {
  const { onSubmit, sending, error, success } = useSubmit(async (_data, form) => {
    const input = form.elements.namedItem('image') as HTMLInputElement;
    if (input.files![0]!.size > MAX_SIZE) {
      throw new Error('A imagem não pode ter mais de 4 MB');
    }
    await api(path, 'PUT', new FormData(form));
    form.reset();
    onSaved();
    return 'Imagem guardada';
  });

  return (
    <form onSubmit={onSubmit} className="card space-y-4">
      <h2 className="font-semibold">{title}</h2>
      {image ? (
        <figure>
          <img src={fileUrl(image.id)} alt="Imagem atual" className="max-h-64 rounded-lg" />
          {image.credit && <figcaption className="mt-1 text-sm">{image.credit}</figcaption>}
        </figure>
      ) : (
        <p className="text-sm">Ainda não tem imagem.</p>
      )}
      <Field
        label="Nova imagem (JPEG, PNG ou WebP, até 4 MB)"
        name="image"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        required
      />
      <Field label="Fonte e licença da imagem" name="credit" maxLength={190} />
      <Alert text={error} />
      <Alert kind="success" text={success} />
      <button disabled={sending} className="btn btn-primary">
        {sending ? 'A enviar…' : 'Guardar imagem'}
      </button>
    </form>
  );
}
