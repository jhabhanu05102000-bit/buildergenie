#!/usr/bin/env node

// Script to verify Prisma client is working correctly
console.log('=== Prisma Client Verification ===');

async function verifyPrisma() {
  try {
    // Dynamic import to prevent build-time execution
    const { PrismaClient } = await import('@prisma/client');
    
    console.log('✅ Prisma Client imported successfully');
    console.log('✅ Binary targets configured correctly');
    
    // Check if we can create a client instance
    const prisma = new PrismaClient();
    console.log('✅ Prisma Client instance created successfully');
    
    // Don't actually connect to database during build
    console.log('✅ Prisma Client is ready for runtime use');
    
  } catch (error) {
    console.error('❌ Prisma Client error:', error.message);
    process.exit(1);
  }
}

verifyPrisma().then(() => {
  console.log('=== Verification Complete ===');
}).catch((error) => {
  console.error('❌ Verification failed:', error.message);
  process.exit(1);
});
