import { Link, useParams } from 'react-router';
import type { GuidePointSummary } from '../../api/guide';
import { Alert } from '../../components/Alert';
import { Loading } from '../../components/Loading';
import { PointCard } from '../../components/PointCard';
import { useApi } from '../../hooks/useApi';
import { usePageMeta } from '../../hooks/usePageMeta';

interface Room {
  name: string;
  description: string;
  points: GuidePointSummary[];
}

export default function RoomPage() {
  const { id } = useParams();
  const { data, error } = useApi<{ room: Room }>(`/guide/rooms/${encodeURIComponent(id!)}`);
  const room = data?.room;
  usePageMeta(room?.name, room?.description);

  return (
    <main className="mx-auto max-w-3xl space-y-4 p-4">
      <Link to="/salas" className="link text-sm">
        ← Todas as salas
      </Link>
      <Alert text={error} />
      {!data && !error && <Loading />}
      {room && (
        <>
          <h1>{room.name}</h1>
          <p className="whitespace-pre-line">{room.description}</p>
          <h2 className="font-semibold">Pontos de interesse</h2>
          {room.points.length === 0 && <p>Esta sala ainda não tem pontos.</p>}
          <ul className="space-y-3">
            {room.points.map((point) => (
              <li key={point.id}>
                <PointCard point={point} />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  );
}
