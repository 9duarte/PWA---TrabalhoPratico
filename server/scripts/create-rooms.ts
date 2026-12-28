/** Salas de exemplo para desenvolver os pontos. Só cria se ainda não existir nenhuma sala. */
import 'dotenv/config';
import { prisma } from '../src/models/prisma.js';

if (await prisma.room.count()) {
  console.log('Já existem salas: nada a fazer');
} else {
  await prisma.room.createMany({
    data: ['Sala da Pintura', 'Sala da Escultura', 'Sala de Arqueologia'].map((name) => ({
      name,
      description: 'Sala de exemplo.',
      status: 'PUBLISHED' as const,
    })),
  });
  console.log('3 salas de exemplo criadas');
}
await prisma.$disconnect();
