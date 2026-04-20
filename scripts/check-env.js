#!/usr/bin/env node

// Simple script to check environment variables
console.log('=== Environment Variables Check ===');
console.log('DBUSER:', process.env.DBUSER ? 'SET' : 'NOT SET');
console.log('DBPASS:', process.env.DBPASS ? 'SET' : 'NOT SET');
console.log('ENDPOINT:', process.env.ENDPOINT ? 'SET' : 'NOT SET');
console.log('DATABASE_NAME:', process.env.DATABASE_NAME ? 'SET' : 'NOT SET');
console.log('DBPORT:', process.env.DBPORT ? 'SET' : 'NOT SET');
console.log('process.env.NODE_ENV ', process.env.NODE_ENV);
if (!process.env.DBUSER || !process.env.DBPASS || !process.env.ENDPOINT || !process.env.DATABASE_NAME) {
  console.log('❌ Missing required database environment variables');
  process.exit(1);
} else {
  console.log('✅ All required environment variables are set');
}
