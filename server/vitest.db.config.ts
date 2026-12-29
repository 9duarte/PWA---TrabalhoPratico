import { defineConfig } from 'vitest/config';

/** Testes com a base de dados do .env (npm run test:db). O "npm test" normal não os corre. */
export default defineConfig({ test: { include: ['tests/db/*.db.ts'] } });
