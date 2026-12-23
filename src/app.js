import express from 'express';
import noteRoutes from './routes/noteRoutes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
// Create an Express application
const app = express();
// Middleware to parse JSON request bodies
app.use(express.json());
// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ success: true, status: 'ok', uptime: process.uptime() });
});
// Mount the note routes under /api/notes
app.use('/api/notes', noteRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
