import dns from 'node:dns/promises';
import mongoose from 'mongoose';
import { env } from './src/config/env.js';

console.log('--- MongoDB Atlas Connection Diagnostic ---');
console.log('URI:', env.mongodbUri.replace(/:([^:@]+)@/, ':****@'));

// Test 1: Try SRV resolution using system DNS
console.log('\n[1/3] Testing SRV DNS resolution with System DNS...');
try {
  const srv = await dns.resolveSrv('_mongodb._tcp.cluster0.ewhm907.mongodb.net');
  console.log('✅ System DNS resolved SRV records successfully:', srv);
} catch (err) {
  console.log('❌ System DNS failed:', err.code || err.message);
}

// Test 2: Try SRV resolution using Google DNS (8.8.8.8)
console.log('\n[2/3] Testing SRV DNS resolution with Google DNS (8.8.8.8)...');
try {
  const resolver = new (await import('node:dns')).Resolver();
  resolver.setServers(['8.8.8.8', '1.1.1.1']);
  const srvGoogle = await new Promise((resolve, reject) => {
    resolver.resolveSrv('_mongodb._tcp.cluster0.ewhm907.mongodb.net', (err, addresses) => {
      if (err) reject(err);
      else resolve(addresses);
    });
  });
  console.log('✅ Google DNS resolved SRV records successfully!');
  srvGoogle.forEach((s) => console.log(`   -> ${s.name}:${s.port}`));
} catch (err) {
  console.log('❌ Google DNS failed:', err.code || err.message);
}

// Test 3: Test Mongoose Connection
console.log('\n[3/3] Attempting Mongoose connect...');
try {
  await mongoose.connect(env.mongodbUri, { serverSelectionTimeoutMS: 8000 });
  console.log('✅ Connected successfully to MongoDB Atlas!');
  console.log(`   Host: ${mongoose.connection.host}`);
  console.log(`   Database: ${mongoose.connection.name}`);
  await mongoose.connection.close();
  process.exit(0);
} catch (err) {
  console.error('❌ Mongoose connection failed:', err.message);
  process.exit(1);
}
