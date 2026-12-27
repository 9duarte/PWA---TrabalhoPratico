import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const folder = join(import.meta.dirname, '../prisma/migrations');
const migrations = readdirSync(folder).filter((name) => statSync(join(folder, name)).isDirectory());

describe('migrações', () => {
  // Sem InnoDB, o MySQL do WAMP ignora em silêncio as chaves estrangeiras e as transações
  it.each(migrations)('%s não cria tabelas sem forçar InnoDB', (name) => {
    const sql = readFileSync(join(folder, name, 'migration.sql'), 'utf8');
    if (sql.includes('CREATE TABLE')) {
      expect(sql).toContain('SET default_storage_engine=InnoDB;');
    }
  });
});
