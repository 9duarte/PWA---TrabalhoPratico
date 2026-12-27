import { api } from '../../api/http';
import type { Museum } from '../../api/museum';
import { Alert } from '../../components/Alert';
import { Field } from '../../components/Field';
import { ImageForm } from '../../components/ImageForm';
import { Loading } from '../../components/Loading';
import { TextArea } from '../../components/TextArea';
import { useApi } from '../../hooks/useApi';
import { useSubmit } from '../../hooks/useSubmit';

export default function MuseumPage() {
  const { data, error, reload } = useApi<{ museum: Museum | null }>('/museum');
  const details = useSubmit(async (values) => {
    await api('/museum', 'PUT', values);
    reload();
    return 'Dados guardados';
  });
  const museum = data?.museum;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-6">
      <h1>Configuração do museu</h1>
      <Alert text={error} />
      {!data && !error && <Loading />}

      {data && (
        <form onSubmit={details.onSubmit} className="card grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field
              label="Nome"
              name="name"
              defaultValue={museum?.name}
              minLength={2}
              maxLength={150}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <TextArea
              label="Descrição"
              name="description"
              defaultValue={museum?.description}
              maxLength={5000}
              required
            />
          </div>
          <Field
            label="Email"
            name="email"
            type="email"
            defaultValue={museum?.email}
            maxLength={190}
            required
          />
          <Field
            label="Telefone"
            name="phone"
            type="tel"
            defaultValue={museum?.phone}
            pattern="\+?[0-9 ]{9,20}"
            title="Pelo menos 9 algarismos; pode ter espaços e indicativo (+351)"
            required
          />
          <div className="sm:col-span-2">
            <Field
              label="Horário"
              name="openingHours"
              defaultValue={museum?.openingHours}
              placeholder="Terça a domingo, das 10h às 18h"
              maxLength={190}
              required
            />
          </div>
          <div className="space-y-4 sm:col-span-2">
            <Alert text={details.error} />
            <Alert kind="success" text={details.success} />
            <button disabled={details.sending} className="btn btn-primary">
              Guardar
            </button>
          </div>
        </form>
      )}

      {museum && (
        <ImageForm
          title="Imagem de apresentação"
          path="/museum/image"
          image={museum.image}
          onSaved={reload}
        />
      )}
    </main>
  );
}
