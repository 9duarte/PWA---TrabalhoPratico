import { useState } from 'react';
import type { TrailPoint } from '../api/trails';
import { Select } from './Select';

interface Props {
  /** Todos os pontos que se podem escolher. */
  available: TrailPoint[];
  /** Os escolhidos, pela ordem da visita. */
  value: TrailPoint[];
  onChange: (points: TrailPoint[]) => void;
}

const isVisible = (point: TrailPoint) =>
  point.status === 'PUBLISHED' && point.room.status === 'PUBLISHED';

/** Escolhe e ordena os pontos de um percurso. Usa botões, para funcionar também com teclado. */
export function PointSequence({ available, value, onChange }: Props) {
  const [selected, setSelected] = useState('');
  const options = Object.fromEntries(
    available
      .filter((point) => !value.some((chosen) => chosen.id === point.id))
      .map((point) => [point.id, `${point.title} (${point.room.name})`]),
  );

  function add() {
    const point = available.find((item) => String(item.id) === selected);
    if (point) onChange([...value, point]);
    setSelected('');
  }

  /** Troca o ponto com o vizinho de cima (-1) ou de baixo (1). */
  function move(index: number, step: -1 | 1) {
    const points = [...value];
    [points[index], points[index + step]] = [points[index + step]!, points[index]!];
    onChange(points);
  }

  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">Pontos, pela ordem da visita</legend>
      {value.length === 0 && <p className="text-sm">Ainda não tem pontos.</p>}
      <ol className="space-y-2">
        {value.map((point, index) => (
          <li
            key={point.id}
            className="flex flex-wrap items-center gap-2 rounded-lg border border-stone-200 p-2 text-sm dark:border-stone-800"
          >
            <span className="mr-auto">
              {index + 1}. {point.title}
              {!isVisible(point) && ' (não visível para os visitantes)'}
            </span>
            <button
              type="button"
              className="btn btn-secondary"
              aria-label={`Subir ${point.title}`}
              disabled={index === 0}
              onClick={() => move(index, -1)}
            >
              ↑
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              aria-label={`Descer ${point.title}`}
              disabled={index === value.length - 1}
              onClick={() => move(index, 1)}
            >
              ↓
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              aria-label={`Retirar ${point.title}`}
              onClick={() => onChange(value.filter((item) => item.id !== point.id))}
            >
              Retirar
            </button>
          </li>
        ))}
      </ol>
      <div className="flex items-end gap-2">
        <Select
          aria-label="Ponto a juntar"
          empty="Escolher ponto"
          options={options}
          value={selected}
          onChange={(e) => setSelected(e.target.value)}
        />
        <button type="button" className="btn btn-secondary" disabled={!selected} onClick={add}>
          Juntar
        </button>
      </div>
    </fieldset>
  );
}
