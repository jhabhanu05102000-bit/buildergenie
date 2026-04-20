#!/usr/bin/env node

// Script to help set up Neon database for local development
console.log('=== Neon Database Setup ===');

const fs = require('fs');
const path = require('path');

// Neon connection string
const neonConnectionString = 'postgresql://neondb_owner:npg_xUit0D4nAurJ@ep-empty-sky-a1uylysg-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

// Create .env.local file
const envContent = `# Neon Database Configuration
DATABASE_URL="${neonConnectionString}"

# Environment
NODE_ENV=development
`;

const envPath = path.join(process.cwd(), '.env.local');

try {
  // Check if .env.local already exists
  if (fs.existsSync(envPath)) {
    console.log('⚠️  .env.local already exists');
    console.log('Please manually add the following to your .env.local file:');
    console.log('');
    console.log('DATABASE_URL="' + neonConnectionString + '"');
  } else {
    // Create .env.local file
    fs.writeFileSync(envPath, envContent);
    console.log('✅ Created .env.local with Neon database configuration');
  }
  
  console.log('');
  console.log('Next steps:');
  console.log('1. Run: npx prisma migrate deploy');
  console.log('2. Run: npx prisma db seed');
  console.log('3. Run: npm run dev');
  
} catch (error) {
  console.error('❌ Error setting up environment:', error.message);
  console.log('');
  console.log('Please manually create .env.local with:');
  console.log('DATABASE_URL="' + neonConnectionString + '"');
}

console.log('');
console.log('=== Setup Complete ===');
