import dotenv from 'dotenv';
import { defineConfig } from 'vitest/config';

dotenv.config({ quiet: true });

const testDb = process.env.TEST_DATABASE_URL;
if (!testDb) {
  // refuse to fall back to DATABASE_URL - the tests truncate every table
  throw new Error('TEST_DATABASE_URL is not set in server/.env');
}

export default defineConfig({
  test: {
    env: {
      DATABASE_URL: testDb,
      JWT_SECRET: 'test-secret',
    },
    setupFiles: ['./tests/setup.ts'],
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
