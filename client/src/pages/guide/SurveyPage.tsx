import { api } from '../../api/http';
import type { Survey } from '../../api/surveys';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { Rating, RatingInput } from '../../components/Rating';
import { TextArea } from '../../components/TextArea';
import { useApi } from '../../hooks/useApi';
import { useSubmit } from '../../hooks/useSubmit';

export default function SurveyPage() {
  const { data, error, reload } = useApi<{ survey: Survey | null }>('/visit/survey');
  const form = useSubmit(async ({ overall, clarity, comment }) => {
    await api('/visit/survey', 'POST', {
      overall: Number(overall),
      clarity: Number(clarity),
      comment,
    });
    reload();
  });
  const survey = data?.survey;

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <h1>Avaliar a visita</h1>
      <Alert text={error} />
      {!data && !error && <Loading />}

      {survey && (
        <section className="card space-y-2">
          <p role="status" className="font-medium">
            Obrigado pela sua avaliação!
          </p>
          <p>
            Visita em geral: <Rating value={survey.overall} />
          </p>
          <p>
            Clareza da informação: <Rating value={survey.clarity} />
          </p>
          {survey.comment && <p className="break-words whitespace-pre-line">{survey.comment}</p>}
        </section>
      )}

      {data && !survey && (
        <form onSubmit={form.onSubmit} className="card space-y-5">
          <RatingInput label="Como avalia a visita em geral?" name="overall" />
          <RatingInput label="A informação das peças foi clara?" name="clarity" />
          <TextArea label="Comentário (opcional)" name="comment" maxLength={1000} />
          <p className="text-sm">Só pode avaliar uma vez, e a resposta não se altera depois.</p>
          <Alert text={form.error} />
          <button className="btn btn-primary w-full" disabled={form.sending}>
            Enviar avaliação
          </button>
        </form>
      )}
    </main>
  );
}
