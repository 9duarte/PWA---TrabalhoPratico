/** Cria uma conta ativa por perfil, para desenvolvimento. Não altera contas que já existam. */
import 'dotenv/config';
import { prisma } from '../src/models/prisma.js';
import { hashPassword } from '../src/services/password.js';

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 8) {
  throw new Error('Definir SEED_PASSWORD (mínimo 8 caracteres) em server/.env');
}

const accounts = [
  { username: 'admin', name: 'Administrador', role: 'ADMIN' },
  { username: 'gestor', name: 'Gestor', role: 'MANAGER' },
  { username: 'utilizador', name: 'Utilizador', role: 'STAFF' },
] as const;

const passwordHash = await hashPassword(password);
for (const account of accounts) {
  await prisma.user.upsert({
    where: { username: account.username },
    update: {},
    create: {
      ...account,
      email: `${account.username}@museu.local`,
      passwordHash,
      status: 'ACTIVE',
    },
  });
}
console.log(`Contas disponíveis: ${accounts.map((a) => a.username).join(', ')}`);
await prisma.$disconnect();
