import { afterAll, beforeAll, beforeEach } from 'vitest';
import { pool } from '../src/db/pool.js';
import { applySchema } from '../db/apply-schema.js';

beforeAll(async () => {
  await applySchema(pool);
});

beforeEach(async () => {
  await pool.query('truncate registrations, events, users restart identity cascade');
});

afterAll(async () => {
  await pool.end();
});
