import { errorResponse, jsonExample, queryParam, staffErrors } from './helpers.js';

const required = { required: true };

export const statsPaths = {
  '/stats': {
    get: {
      summary: 'Números do dashboard num período (Admin e Gestor)',
      description:
        'visits tem uma entrada por intervalo (até 100), incluindo os vazios; start é o primeiro dia de cada um. As médias são null sem avaliações.',
      tags: ['Dashboard'],
      security: [{ session: [] }],
      parameters: [
        { ...queryParam('from', 'Desde este dia (AAAA-MM-DD)'), ...required },
        { ...queryParam('to', 'Até este dia, inclusive (AAAA-MM-DD)'), ...required },
        queryParam('group', 'Agrupamento do gráfico', ['day', 'week', 'month']),
      ],
      responses: {
        '200': {
          description: 'Sucesso',
          ...jsonExample({
            totals: {
              visits: 42,
              pointViews: 180,
              answers: 65,
              completions: 12,
              orders: 9,
              sales: 187.5,
            },
            satisfaction: { count: 15, overall: 4.4, clarity: 4.1 },
            visits: [
              { start: '2027-01-04', count: 20 },
              { start: '2027-01-11', count: 22 },
            ],
          }),
        },
        '400': errorResponse(
          'Datas inválidas, trocadas ou com intervalos a mais',
          'Período demasiado longo. Agrupe por semana ou por mês',
        ),
        ...staffErrors,
      },
    },
  },
};
