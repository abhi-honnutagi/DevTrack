import app from './app.js';
import { connectDB } from './config/db.js';
import env, { validateEnv } from './config/env.js';

async function startServer() {
  try {
    validateEnv();
    await connectDB(env.mongodbUri);
    console.log('MongoDB connected successfully');

    app.listen(env.port, () => {
      console.log(`DevTrack API server listening on port ${env.port} (${env.nodeEnv})`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
