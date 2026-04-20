import { Pool } from "pg";

// Database configuration
const dbConfig = {
  development: {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  },
  production: {
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false },
  },
};

// Get environment
const env = process.env.NODE_ENV || "development";
const config = dbConfig[env];

// Create pool
const pool = new Pool(config);

// Database connection check
export async function checkConnection() {
  const client = await pool.connect();
  try {
    await client.query("SELECT NOW()");
    console.log("Database connection successful");
    return true;
  } catch (error) {
    console.error("Database connection failed:", error);
    return false;
  } finally {
    client.release();
  }
}

// Query execution with error handling
export async function query(text, params) {
  const client = await pool.connect();
  try {
    const res = await client.query(text, params);
    return res;
  } catch (error) {
    console.error("Database Error:", error);
    throw new Error("Failed to fetch data.");
  } finally {
    client.release();
  }
}

// Initialize database connection
export async function initialize() {
  try {
    await checkConnection();
    console.log("Database connection initialized successfully");
  } catch (error) {
    console.error("Database initialization failed:", error);
    throw error;
  }
}

// Export pool for direct access if needed
export { pool };
