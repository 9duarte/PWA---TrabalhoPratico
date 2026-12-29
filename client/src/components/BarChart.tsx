import { useState } from 'react';

export interface Bar {
  /** Texto curto, para o eixo. */
  label: string;
  /** Texto completo, para a leitura e a tabela. */
  name: string;
  value: number;
}

interface Props {
  title: string;
  bars: Bar[];
  /** Título da coluna dos valores na tabela, por exemplo "Visitas". */
  unit: string;
}

const MAX_LABELS = 6;

/** Intervalo redondo (1, 2, 5, 10, 20…) para o eixo ter no máximo 4 divisões. */
function tickStep(max: number) {
  for (let power = 1; ; power *= 10) {
    for (const base of [1, 2, 5]) if (max <= base * power * 4) return base * power;
  }
}

/** Gráfico de barras de uma só série. Os mesmos valores estão na tabela por baixo. */
export function BarChart({ title, bars, unit }: Props) {
  const [activeName, setActiveName] = useState('');
  // Procura-se nas barras atuais: ao mudar o período, a que estava escolhida pode já não existir
  const active = bars.find((bar) => bar.name === activeName);
  const max = Math.max(...bars.map((bar) => bar.value), 1);
  const step = tickStep(max);
  const top = Math.ceil(max / step) * step;
  const ticks = Array.from({ length: top / step + 1 }, (_, i) => i * step);
  const labelEvery = Math.ceil(bars.length / MAX_LABELS);

  return (
    <section className="card space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">{title}</h2>
        <p className="text-sm" aria-hidden="true">
          {active ? (
            <>
              <strong>{active.value}</strong> · {active.name}
            </>
          ) : (
            'Passe por uma barra para ver o valor'
          )}
        </p>
      </div>

      <div aria-hidden="true" className="flex gap-2 pt-2 pb-6 text-xs">
        <div className="relative h-48 w-8 tabular-nums">
          {ticks.map((tick) => (
            <span
              key={tick}
              className="absolute right-0 translate-y-1/2"
              style={{ bottom: `${(tick / top) * 100}%` }}
            >
              {tick}
            </span>
          ))}
        </div>
        <div className="relative h-48 min-w-0 flex-1">
          {ticks.map((tick) => (
            <div
              key={tick}
              className="absolute inset-x-0 border-t border-stone-200 dark:border-stone-800"
              style={{ bottom: `${(tick / top) * 100}%` }}
            />
          ))}
          <div className="absolute inset-0 flex" onPointerLeave={() => setActiveName('')}>
            {bars.map((bar, index) => (
              // A coluna inteira reage ao rato, e não só a barra, que pode ser minúscula
              <div
                key={bar.name}
                data-bar={bar.value}
                className="relative flex min-w-0 flex-1 items-end justify-center px-px"
                onPointerEnter={() => setActiveName(bar.name)}
              >
                <div
                  className={`w-full max-w-6 rounded-t bg-amber-700 dark:bg-amber-600 ${
                    active && active.name !== bar.name ? 'opacity-50' : ''
                  }`}
                  style={{ height: `${(bar.value / top) * 100}%` }}
                />
                {index % labelEvery === 0 && (
                  <span className="absolute top-full mt-1 whitespace-nowrap">{bar.label}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <details>
        <summary className="link cursor-pointer text-sm">Ver os valores em tabela</summary>
        <div className="mt-2 max-h-64 overflow-y-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr>
                <th className="p-1">Período</th>
                <th className="p-1">{unit}</th>
              </tr>
            </thead>
            <tbody>
              {bars.map((bar) => (
                <tr key={bar.name}>
                  <td className="p-1">{bar.name}</td>
                  <td className="p-1 tabular-nums">{bar.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  );
}
