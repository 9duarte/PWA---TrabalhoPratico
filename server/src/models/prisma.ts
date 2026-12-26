import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { env } from '../config/env.js';
import { PrismaClient } from '../generated/prisma/client.js';

const url = new URL(env.DATABASE_URL);
const isLocal = ['localhost', '127.0.0.1'].includes(url.hostname);

const adapter = new PrismaMariaDb({
  host: url.hostname,
  port: Number(url.port || 3306),
  user: decodeURIComponent(url.username),
  password: decodeURIComponent(url.password),
  database: url.pathname.slice(1),
  connectionLimit: 5,
  // O MySQL 8 local precisa disto; alojado exige TLS
  ...(isLocal ? { allowPublicKeyRetrieval: true } : { ssl: true }),
});

export const prisma = new PrismaClient({ adapter });
