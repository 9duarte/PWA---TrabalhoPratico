/**
 * Dados de demonstração: museu, conteúdos publicados, loja e um mês de histórico inventado.
 * Só corre com a base de dados sem conteúdos, para nunca misturar nem estragar dados reais.
 */
import 'dotenv/config';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Prisma } from '../src/generated/prisma/client.js';
import { prisma } from '../src/models/prisma.js';
import { defaultSections } from '../src/services/points.js';
import * as demo from './demo-data.js';

const DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const PUBLISHED = 'PUBLISHED' as const;

type Tx = Prisma.TransactionClient;

async function saveImage(tx: Tx, { file, credit }: { file: string; credit: string }) {
  const data = new Uint8Array(await readFile(join(import.meta.dirname, 'demo-images', file)));
  const mimeType = file.endsWith('.png') ? 'image/png' : 'image/jpeg';
  const saved = await tx.file.create({
    data: { kind: 'IMAGE', name: file, mimeType, size: data.length, data, credit },
    select: { id: true },
  });
  return saved.id;
}

async function createContent(tx: Tx) {
  const { image, ...museum } = demo.museum;
  await tx.museum.create({ data: { ...museum, imageId: await saveImage(tx, image) } });

  const roomIds = new Map<string, number>();
  for (const room of demo.rooms) {
    const { id } = await tx.room.create({ data: { ...room, status: PUBLISHED } });
    roomIds.set(room.name, id);
  }

  const pointIds = new Map<string, number>();
  for (const { room, image, ...point } of demo.points) {
    const { id } = await tx.point.create({
      data: {
        ...point,
        status: PUBLISHED,
        sections: defaultSections,
        roomId: roomIds.get(room)!,
        imageId: await saveImage(tx, image),
      },
    });
    pointIds.set(point.code, id);
  }

  const challenges = [];
  for (const [index, { point, options, ...challenge }] of demo.challenges.entries()) {
    // Roda as opções, para a certa não estar sempre no mesmo lugar
    const shift = index % options.length;
    const rotated = [...options.slice(shift), ...options.slice(0, shift)];
    challenges.push(
      await tx.challenge.create({
        data: {
          ...challenge,
          status: PUBLISHED,
          pointId: pointIds.get(point)!,
          options: {
            create: rotated.map((text, position) => ({
              text,
              position,
              isCorrect: text === options[0],
            })),
          },
        },
        include: { options: true },
      }),
    );
  }

  const trails = [];
  for (const { points, ...trail } of demo.trails) {
    const ids = points.map((code) => pointIds.get(code)!);
    const { id } = await tx.trail.create({
      data: {
        ...trail,
        status: PUBLISHED,
        points: { create: ids.map((pointId, position) => ({ pointId, position })) },
      },
    });
    trails.push({ id, pointIds: ids });
  }

  const products = [];
  for (const { image, ...product } of demo.products) {
    products.push(
      await tx.product.create({
        data: { ...product, status: PUBLISHED, imageId: await saveImage(tx, image) },
      }),
    );
  }
  return { challenges, trails, products };
}

/** Visitas do último mês, sempre iguais: contas simples em vez de números ao acaso. */
async function createHistory(tx: Tx, content: Awaited<ReturnType<typeof createContent>>) {
  const { challenges, trails, products } = content;
  let n = 0;
  for (let daysAgo = DAYS - 1; daysAgo >= 1; daysAgo--) {
    const day = new Date();
    day.setDate(day.getDate() - daysAgo);
    // Fechado à segunda; mais gente ao fim de semana
    const weekday = day.getDay();
    if (weekday === 1) continue;
    const visitors = 2 + (daysAgo % 3) + (weekday === 0 || weekday === 6 ? 4 : 0);

    for (let visitor = 0; visitor < visitors; visitor++) {
      n++;
      const start = new Date(day);
      start.setHours(10 + (n % 7), (n * 13) % 60, 0, 0);
      const after = (minutes: number) => new Date(start.getTime() + minutes * 60_000);

      const trail = trails[n % trails.length]!;
      // Dois em cada três fazem o percurso todo
      const complete = n % 3 !== 0;
      const seen = complete ? trail.pointIds : trail.pointIds.slice(0, 2);
      const answered = challenges.filter((challenge) => seen.includes(challenge.pointId));
      const buys = n % 4 === 0;
      const product = products[n % 3]!;
      const quantity = 1 + (n % 2);
      const status = daysAgo > 5 ? 'DELIVERED' : daysAgo > 2 ? 'READY' : 'CONFIRMED';
      const customerName = demo.customers[n % demo.customers.length]!;

      await tx.visitorSession.create({
        data: {
          createdAt: start,
          expiresAt: new Date(start.getTime() + DAY_MS),
          activeTrailId: trail.id,
          visits: {
            create: seen.map((pointId, i) => ({ pointId, createdAt: after(5 + i * 8) })),
          },
          answers: {
            create: answered.map((challenge, i) => {
              // Uma em cada quatro respostas está errada
              const correct = (n + i) % 4 !== 0;
              const option = challenge.options.find((o) => o.isCorrect === correct)!;
              return {
                challengeId: challenge.id,
                optionId: option.id,
                correct,
                pointsAwarded: correct ? challenge.score : 0,
                createdAt: after(8 + i * 8),
              };
            }),
          },
          completions: complete
            ? { create: { trailId: trail.id, completedAt: after(40) } }
            : undefined,
          survey:
            n % 2 === 0
              ? {
                  create: {
                    overall: 3 + (n % 5 === 0 ? 0 : 1 + (n % 3 === 0 ? 0 : 1)),
                    clarity: 4 + (n % 3 === 0 ? 0 : 1) - (n % 7 === 0 ? 2 : 0),
                    comment: n % 6 === 0 ? demo.comments[(n / 6) % demo.comments.length] : null,
                    createdAt: after(45),
                  },
                }
              : undefined,
          orders: buys
            ? {
                create: {
                  customerName,
                  email: `cliente${n}@example.com`,
                  total: product.price.times(quantity),
                  status,
                  createdAt: after(50),
                  items: {
                    create: {
                      productId: product.id,
                      name: product.name,
                      unitPrice: product.price,
                      quantity,
                    },
                  },
                },
              }
            : undefined,
          conversation:
            n % 25 === 0
              ? {
                  create: {
                    createdAt: after(20),
                    messages: {
                      create: [
                        {
                          sender: 'VISITOR',
                          body: 'Boa tarde! Pode-se fotografar as peças?',
                          createdAt: after(20),
                        },
                        {
                          sender: 'STAFF',
                          body: 'Boa tarde! Sim, desde que sem flash.',
                          createdAt: after(23),
                        },
                      ],
                    },
                  },
                }
              : undefined,
        },
      });
    }
  }
  return n;
}

const existing = await Promise.all([
  prisma.museum.count(),
  prisma.room.count(),
  prisma.product.count(),
  prisma.trail.count(),
  prisma.visitorSession.count(),
]);

if (existing.some((count) => count > 0)) {
  console.log(
    'A base de dados já tem conteúdos: nada foi alterado.\n' +
      'Para começar do zero (APAGA TUDO): npx prisma migrate reset, na pasta server',
  );
  process.exitCode = 1;
} else {
  // Tudo ou nada: se falhar a meio, pode voltar a correr-se
  const visits = await prisma.$transaction(
    async (tx) => createHistory(tx, await createContent(tx)),
    { timeout: 120_000 },
  );
  console.log(
    `Museu de demonstração criado: ${demo.rooms.length} salas, ${demo.points.length} pontos, ` +
      `${demo.trails.length} percursos, ${demo.challenges.length} desafios, ` +
      `${demo.products.length} produtos e ${visits} visitas`,
  );
}
await prisma.$disconnect();
