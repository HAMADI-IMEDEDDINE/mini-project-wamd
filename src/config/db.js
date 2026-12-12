import dns from 'node:dns';
import mongoose from 'mongoose';

// Fix for Windows / Node.js c-ares DNS resolution for mongodb+srv://
// Windows system DNS frequently refuses SRV queries on port 53.
try {
  dns.setServers(['8.8.8.8', '8.8.4.4', '1.1.1.1']);
} catch {
  // Ignore if custom servers cannot be set
}

/**
 * Connects the application to MongoDB using Mongoose.
 * Works with both a local MongoDB server and MongoDB Atlas.
 * Retries up to 3 times with exponential back-off before giving up.
 */
export async function connectDB(uri, { retries = 3, baseDelayMs = 2000 } = {}) {
  mongoose.set('strictQuery', true);

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15_000,
        connectTimeoutMS: 15_000,
      });

      const { host, name } = mongoose.connection;
      console.log(`[db] Connected to MongoDB (${host}/${name})`);
      return;
    } catch (err) {
      const isLast = attempt === retries;
      console.error(`[db] Connection attempt ${attempt}/${retries} failed: ${err.message}`);

      if (err.message.includes('ECONNREFUSED') && err.message.includes('querySrv')) {
        console.error(
          '[db] DNS SRV lookup refused. Common causes:\n' +
          '  1. The MongoDB Atlas cluster is PAUSED — resume it at cloud.mongodb.com\n' +
          '  2. The cluster hostname in MONGODB_URI is incorrect\n' +
          '  3. Network / firewall blocking outbound DNS on port 53'
        );
      }

      if (isLast) throw err;
      const delay = baseDelayMs * 2 ** (attempt - 1);
      console.log(`[db] Retrying in ${delay / 1000}s…`);
      await new Promise((r) => setTimeout(r, delay));
    }
  }
}
