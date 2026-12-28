import { useParams } from 'react-router';
import type { GuidePoint } from '../../api/guide';
import { categoryNames } from '../../api/points';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { PointContent } from '../../components/PointContent';
import { useApi } from '../../hooks/useApi';

export default function PointPage() {
  const { code } = useParams();
  // Mudar de ponto recomeça a página, sem mostrar dados do anterior
  return <Point key={code} code={code!} />;
}

function Point({ code }: { code: string }) {
  const { data, error } = useApi<{ point: GuidePoint; visited: boolean }>(
    `/guide/points/${encodeURIComponent(code)}`,
  );

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Alert text={error} />
      {!data && !error && <Loading />}
      {data && (
        <>
          <header>
            <h1>{data.point.title}</h1>
            <p className="text-sm">
              {categoryNames[data.point.category]} · {data.point.room.name}
            </p>
          </header>
          <PointContent point={data.point} />
        </>
      )}
    </main>
  );
}
