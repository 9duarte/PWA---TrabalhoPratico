import { Link } from 'react-router';
import type { GuidePointSummary } from '../api/guide';
import { fileUrl } from '../api/museum';
import { categoryNames } from '../api/points';

interface Props {
  point: GuidePointSummary;
  /** Número de ordem, dentro de um percurso. */
  position?: number;
  visited?: boolean;
}

/** Ligação para um ponto, usada nas listas do guia. */
export function PointCard({ point, position, visited }: Props) {
  return (
    <Link to={`/p/${point.code}`} className="card flex items-center gap-4 py-3">
      {point.imageId && (
        <img
          src={fileUrl(point.imageId)}
          alt=""
          loading="lazy"
          className="size-16 rounded-lg object-cover"
        />
      )}
      <span>
        <span className="block font-medium">
          {position && `${position}. `}
          {point.title}
        </span>
        <span className="block text-sm">
          {categoryNames[point.category]} · {point.room.name}
        </span>
        {visited && <span className="block text-sm font-medium">✓ Visitado</span>}
      </span>
    </Link>
  );
}
