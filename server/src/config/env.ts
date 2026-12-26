import 'dotenv/config';
import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().default(3000),
  CLIENT_URL: z.url().default('http://localhost:5173'),
  DATABASE_URL: z.string().default('mysql://root:@localhost:3306/museu'),
});

export const env = schema.parse(process.env);
