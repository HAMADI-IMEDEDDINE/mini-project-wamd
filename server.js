import dns from 'node:dns';

// Fix for Windows / Node.js c-ares DNS resolution for mongodb+srv://
// Windows system DNS frequently refuses SRV queries on port 53.
try {
  dns.setDefaultResultOrder?.('ipv4first');
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch {
  // Ignore if custom servers cannot be set
}

import mongoose from 'mongoose';
import app from './src/app.js';
import { connectDB } from './src/config/db.js';
import { assertRuntimeConfig, env } from './src/config/env.js';

async function start() {
  assertRuntimeConfig();

  // 1. Start the HTTP server FIRST so it is always accessible on port 3000
  const server = app.listen(env.port, () => {
    console.log(
      `[server] TechNest Store API listening on http://localhost:${env.port} (${env.nodeEnv})`
    );
  });

  // 2. Connect to MongoDB in background without crashing the server if Atlas is unreachable
  connectDB(env.mongodbUri).catch((error) => {
    console.warn(
      `\n⚠️  [server] MongoDB is currently unavailable: ${error.message}\n` +
      `   The API server is still running on http://localhost:${env.port}.\n` +
      `   When MongoDB connects, routes will automatically use real database data.\n`
    );
  });

  const shutdown = (signal) => {
    console.log(`[server] ${signal} received. Shutting down gracefully...`);

    server.close(async () => {
      await mongoose.connection.close().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start().catch((error) => {
  console.error(`[server] Fatal startup error: ${error.message}`);
  process.exit(1);
});
