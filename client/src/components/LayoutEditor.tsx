import { useState } from 'react';
import type { GuidePoint } from '../api/guide';
import { api } from '../api/http';
import {
  completeSections,
  layoutNames,
  optionalSections,
  sectionNames,
  type Layout,
} from '../api/layouts';
import { useSubmit } from '../hooks/useSubmit';
import { Alert } from './Alert';
import { PointContent } from './PointContent';

interface Props {
  point: GuidePoint & { status: string };
  onSaved: () => void;
  onClose: () => void;
}

/** Escolha do modelo e das secções de um ponto, com pré-visualização antes de guardar. */
export function LayoutEditor({ point, onSaved, onClose }: Props) {
  const [layout, setLayout] = useState<Layout>(point.layout);
  const [sections, setSections] = useState(() => completeSections(point.sections));
  const [mobile, setMobile] = useState(true);
  const { onSubmit, sending, error } = useSubmit(async () => {
    await api(`/points/${point.id}/layout`, 'PUT', { layout, sections });
    onSaved();
  });

  /** Troca a secção com a vizinha de cima (-1) ou de baixo (1). */
  function move(index: number, step: -1 | 1) {
    const next = [...sections];
    [next[index], next[index + step]] = [next[index + step]!, next[index]!];
    setSections(next);
  }

  return (
    <div className="grid gap-4 lg:grid-cols-[20rem_1fr] lg:items-start">
      <form onSubmit={onSubmit} className="card space-y-4">
        <h2 className="font-semibold">{point.title}</h2>

        <fieldset className="space-y-2 text-sm">
          <legend className="font-medium">Modelo</legend>
          {Object.entries(layoutNames).map(([value, name]) => (
            <label key={value} className="flex items-center gap-2">
              <input
                type="radio"
                name="layout"
                checked={layout === value}
                onChange={() => setLayout(value as Layout)}
              />
              {name}
            </label>
          ))}
        </fieldset>

        <fieldset className="space-y-2 text-sm">
          <legend className="font-medium">Secções, pela ordem em que aparecem</legend>
          <ol className="space-y-2">
            {sections.map(({ key, visible }, index) => {
              const name = sectionNames[key]!;
              return (
                <li
                  key={key}
                  className="flex items-center gap-2 rounded-lg border border-stone-200 p-2 dark:border-stone-800"
                >
                  <label className="mr-auto flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={visible}
                      disabled={!optionalSections.includes(key)}
                      onChange={() =>
                        setSections(
                          sections.map((section) =>
                            section.key === key ? { key, visible: !visible } : section,
                          ),
                        )
                      }
                    />
                    {name}
                  </label>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    aria-label={`Subir ${name}`}
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                  >
                    ↑
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    aria-label={`Descer ${name}`}
                    disabled={index === sections.length - 1}
                    onClick={() => move(index, 1)}
                  >
                    ↓
                  </button>
                </li>
              );
            })}
          </ol>
          <p>Uma secção sem conteúdo não aparece. A descrição e os desafios são obrigatórios.</p>
        </fieldset>

        {point.status === 'PUBLISHED' && (
          <p className="text-sm">
            Este ponto está publicado: ao guardar, os visitantes veem logo a alteração.
          </p>
        )}
        <Alert text={error} />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button disabled={sending} className="btn btn-primary">
            Guardar
          </button>
        </div>
      </form>

      <section className="min-w-0 space-y-3" aria-label="Pré-visualização">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="mr-auto font-semibold">Pré-visualização</h2>
          {[true, false].map((option) => (
            <button
              key={String(option)}
              type="button"
              className={`btn text-sm ${mobile === option ? 'btn-primary' : 'btn-secondary'}`}
              aria-pressed={mobile === option}
              onClick={() => setMobile(option)}
            >
              {option ? 'Telemóvel' : 'Computador'}
            </button>
          ))}
        </div>
        {/* inert: é só para ver, as ligações não saem do backoffice */}
        <div inert className={`card p-4 ${mobile ? 'mx-auto max-w-sm' : ''}`}>
          <PointContent point={{ ...point, layout, sections }} />
        </div>
      </section>
    </div>
  );
}
