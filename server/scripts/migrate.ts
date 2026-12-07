import { sequelize } from '../src/db/sequelize.js';
import '../src/models/index.js';

// creates any missing tables and indexes from the models, existing data is left alone
await sequelize.sync();
console.log('tables are up to date');
await sequelize.close();
