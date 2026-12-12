import 'dotenv/config';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './utils/seedData.js';

const PORT = Number(process.env.PORT) || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cloudpulse';

let server;
let memoryServer;

const startServer = async () => {
  try {
    try {
      await connectDB(MONGO_URI);
      console.log('Connected to MongoDB');
    } catch (dbErr) {
      if (process.env.NODE_ENV === 'production') {
        throw dbErr;
      }
      // Development convenience fallback when local MongoDB is not running
      console.warn(`Local MongoDB unreachable (${dbErr.message}). Starting in-memory MongoDB for dev...`);
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      await connectDB(memoryServer.getUri());
      await seedDatabase();
      console.log('Connected to in-memory MongoDB with seeded demo data');
    }

    server = app.listen(PORT, () => {
      console.log(`CloudPulse API running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start CloudPulse server:', err.message);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  const cleanup = async () => {
    await disconnectDB();
    if (memoryServer) {
      await memoryServer.stop();
    }
    process.exit(0);
  };

  if (server) {
    server.close(cleanup);
  } else {
    await cleanup();
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
