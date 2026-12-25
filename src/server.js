import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';
// This file is the entry point for the server application. It imports the necessary modules, connects to the database, and starts the Express server on the specified port. If there is an error during startup, it logs the error and exits the process.
const PORT = process.env.PORT || 5000;
// Start the server and connect to the database
const start = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
};

start();
