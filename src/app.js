import express from 'express';
import noteRoutes from './routes/noteRoutes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok', uptime: process.uptime() });
});

app.use('/api/notes', noteRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
