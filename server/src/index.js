import 'dotenv/config';
import http from 'node:http';
import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { seedDatabase } from './seed.js';
import { initSocket } from './socket.js';

const PORT = Number(process.env.PORT) || 5000;

async function start() {
  await connectDB();
  await seedDatabase();

  const server = http.createServer(app);
  initSocket(server);

  server.listen(PORT, () => {
    console.log(`\n  SwiftRoute API running at http://localhost:${PORT}`);
    console.log(`  Health check: http://localhost:${PORT}/api/health\n`);
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] ${signal} received — shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error('[server] Failed to start:', error);
  process.exit(1);
});
