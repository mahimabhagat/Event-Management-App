import { afterAll, beforeAll, beforeEach } from 'vitest';
import { sequelize } from '../src/db/sequelize.js';
import '../src/models/index.js';

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

beforeEach(async () => {
  await sequelize.truncate({ cascade: true, restartIdentity: true });
});

afterAll(async () => {
  await sequelize.close();
});
