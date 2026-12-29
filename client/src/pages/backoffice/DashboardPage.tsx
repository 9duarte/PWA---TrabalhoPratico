import { useState } from 'react';
import { formatPrice } from '../../api/products';
import { groupNames, type Group, type Stats } from '../../api/stats';
import { Alert } from '../../components/Alert';
import { BarChart } from '../../components/BarChart';
import { Field } from '../../components/Field';
import { Loading } from '../../components/Loading';
import { Select } from '../../components/Select';
import { useApi } from '../../hooks/useApi';

const PRESETS = [7, 30, 90];

/** Os últimos dias, a contar com hoje, em AAAA-MM-DD (o formato da data sueca). */
function lastDays(days: number) {
  const from = new Date();
  from.setDate(from.getDate() - days + 1);
  return {
    from: from.toLocaleDateString('sv-SE'),
    to: new Date().toLocaleDateString('sv-SE'),
  };
}

function toBar({ start, count }: Stats['visits'][number], group: Group) {
  const date = new Date(`${start}T00:00:00`);
  const format = (options: Intl.DateTimeFormatOptions) => date.toLocaleDateString('pt-PT', options);
  if (group === 'month') {
    return {
      label: format({ month: 'short' }),
      name: format({ month: 'long', year: 'numeric' }),
      value: count,
    };
  }
  const day = format({ day: 'numeric', month: 'long', year: 'numeric' });
  return {
    label: format({ day: '2-digit', month: '2-digit' }),
    name: group === 'week' ? `Semana de ${day}` : day,
    value: count,
  };
}

const average = (value: number) =>
  value.toLocaleString('pt-PT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

function Tile({
  label,
  value,
  detail,
}: {
  label: string;
  value: string | number;
  detail?: string;
}) {
  return (
    <div className="card p-4">
      <dt className="text-sm">{label}</dt>
      <dd className="text-2xl font-semibold">{value}</dd>
      {detail && <dd className="text-sm">{detail}</dd>}
    </div>
  );
}

export default function DashboardPage() {
  const [period, setPeriod] = useState(() => lastDays(30));
  const [group, setGroup] = useState<Group>('day');
  const { data, error } = useApi<Stats>(`/stats?${new URLSearchParams({ ...period, group })}`);

  // Uma data apagada a meio da escrita não conta: a API precisa das duas
  const setDate = (name: 'from' | 'to', value: string) =>
    value && setPeriod({ ...period, [name]: value });

  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <h1>Dashboard</h1>
      <div className="flex flex-wrap items-end gap-2">
        {PRESETS.map((days) => (
          <button
            key={days}
            type="button"
            className="btn btn-secondary text-sm"
            onClick={() => setPeriod(lastDays(days))}
          >
            {days} dias
          </button>
        ))}
        <Field
          label="De"
          type="date"
          value={period.from}
          max={period.to}
          onChange={(e) => setDate('from', e.target.value)}
        />
        <Field
          label="Até"
          type="date"
          value={period.to}
          min={period.from}
          onChange={(e) => setDate('to', e.target.value)}
        />
        <label className="block text-sm font-medium">
          Gráfico
          <Select
            options={groupNames}
            value={group}
            onChange={(e) => setGroup(e.target.value as Group)}
          />
        </label>
      </div>

      <Alert text={error} />
      {!data && !error && <Loading />}
      {data && !error && (
        <>
          <dl className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            <Tile label="Visitas" value={data.totals.visits} />
            <Tile label="Pontos vistos" value={data.totals.pointViews} />
            <Tile label="Percursos concluídos" value={data.totals.completions} />
            <Tile label="Respostas a desafios" value={data.totals.answers} />
            <Tile
              label="Encomendas"
              value={data.totals.orders}
              detail={`${formatPrice(data.totals.sales)} em vendas`}
            />
            <Tile
              label="Satisfação média"
              value={
                data.satisfaction.overall === null
                  ? '—'
                  : `${average(data.satisfaction.overall)} de 5`
              }
              detail={
                data.satisfaction.clarity === null
                  ? 'Sem avaliações'
                  : `Clareza ${average(data.satisfaction.clarity)} · avaliações: ${data.satisfaction.count}`
              }
            />
          </dl>
          <BarChart
            title="Visitas iniciadas"
            unit="Visitas"
            bars={data.visits.map((interval) => toBar(interval, group))}
          />
        </>
      )}
    </main>
  );
}
