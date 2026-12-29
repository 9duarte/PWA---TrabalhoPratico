import 'dotenv/config';
import { z } from 'zod';

// Os dias dos filtros são os do museu, mesmo que o servidor esteja noutro fuso horário
process.env.TZ ??= 'Europe/Lisbon';

const DEV_SECRET = 'segredo-apenas-para-desenvolvimento';

const schema = z
  .object({
    NODE_ENV: z.string().default('development'),
    PORT: z.coerce.number().default(3000),
    CLIENT_URL: z.url().default('http://localhost:5173'),
    DATABASE_URL: z.string().default('mysql://root:@localhost:3306/museu'),
    JWT_SECRET: z.string().min(16).default(DEV_SECRET),
  })
  .refine((e) => e.NODE_ENV !== 'production' || e.JWT_SECRET !== DEV_SECRET, {
    message: 'JWT_SECRET é obrigatório em produção',
    path: ['JWT_SECRET'],
  });

export const env = schema.parse(process.env);
