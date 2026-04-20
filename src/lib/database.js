import { PrismaClient } from '@prisma/client'

// Global variable to prevent multiple Prisma instances in development
const globalForPrisma = globalThis

// Construct database URL based on environment
const getDatabaseUrl = () => {
  // Only execute this function when actually called, not during build
  if (typeof window !== 'undefined') {
    throw new Error('Database functions cannot be called on the client side')
  }
  
  // Use local database
  const dbUrl = process.env.DATABASE_URL
  
  if (!dbUrl) {
    console.warn('Missing DATABASE_URL environment variable')
    // Return a placeholder URL to prevent build failures
    return 'postgresql://placeholder:placeholder@placeholder:5432/placeholder'
  }
  
  return dbUrl
}

// Database configuration based on environment
const getDatabaseConfig = () => {
  // Only execute this function when actually called, not during build
  if (typeof window !== 'undefined') {
    throw new Error('Database functions cannot be called on the client side')
  }
  
  const isProduction = process.env.NODE_ENV === 'production'
  
  // Use local database for both local and production
  return {
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
    log: isProduction ? ['error', 'warn'] : ['query', 'error', 'warn'],
    errorFormat: 'pretty',
  }
}

// Create Prisma client with environment-specific configuration
let prisma = null

const getPrismaClient = () => {
  if (typeof window !== 'undefined') {
    throw new Error('Prisma client cannot be used on the client side')
  }
  
  if (!prisma) {
    const config = getDatabaseConfig()
    const dbUrl = config.datasources.db.url
    // Add connection pool settings to prevent connection exhaustion
    const enhancedUrl = dbUrl + (dbUrl.includes('?') ? '&' : '?') + 
      'connection_limit=10&pool_timeout=20&connect_timeout=10'
    
    const prismaConfig = {
      ...config,
      datasources: {
        db: {
          url: enhancedUrl
        }
      }
    }
    
    prisma = globalForPrisma.prisma || new PrismaClient(prismaConfig)
    
    // In development, save the instance to global scope
    if (process.env.NODE_ENV !== 'production') {
      globalForPrisma.prisma = prisma
    }
  }
  
  return prisma
}

export default getPrismaClient()

// Helper function to get database info
export const getDatabaseInfo = () => {
  // Only execute this function when actually called, not during build
  if (typeof window !== 'undefined') {
    throw new Error('Database functions cannot be called on the client side')
  }
  
  const isProduction = process.env.NODE_ENV === 'production'
  const dbUrl = process.env.DATABASE_URL
  
  return {
    environment: isProduction ? 'production' : 'development',
    database: 'Local PostgreSQL',
    url: dbUrl ? '***configured***' : 'Not configured',
    nodeEnv: process.env.NODE_ENV || 'development'
  }
}

// Helper function to test database connection
export const testDatabaseConnection = async () => {
  try {
    const client = getPrismaClient()
    await client.$queryRaw`SELECT 1`
    return {
      success: true,
      message: 'Database connection successful',
      timestamp: new Date().toISOString()
    }
  } catch (error) {
    return {
      success: false,
      error: error.message,
      timestamp: new Date().toISOString()
    }
  }
}

// Helper function to get constructed database URL (for debugging)
export const getConstructedDatabaseUrl = () => {
  try {
    return getDatabaseUrl()
  } catch (error) {
    return `Error: ${error.message}`
  }
}
