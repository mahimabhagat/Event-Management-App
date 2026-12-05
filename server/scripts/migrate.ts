import { pool } from '../src/db/pool.js';
import { applySchema } from '../db/apply-schema.js';

await applySchema(pool);
console.log('schema is up to date');
await pool.end();
