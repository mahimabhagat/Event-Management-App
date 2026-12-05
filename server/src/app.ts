import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import apiRoutes from './routes/index.js';

export const app = express();

app.use(express.json({ limit: '100kb' }));

app.use('/api', apiRoutes);
app.use('/api', notFoundHandler);

app.use(errorHandler);
