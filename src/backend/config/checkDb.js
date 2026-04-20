import { checkConnection, setupSchema } from './database.js';

async function checkDatabase() {
  try {
    // Check database connection
    const isConnected = await checkConnection();
    if (!isConnected) {
      console.error('Database connection failed');
      process.exit(1);
    }
    console.log('Database connection successful');

    // Setup schema
    await setupSchema();
    console.log('Schema setup completed');

    process.exit(0);
  } catch (error) {
    console.error('Error checking database:', error);
    process.exit(1);
  }
}

checkDatabase(); 