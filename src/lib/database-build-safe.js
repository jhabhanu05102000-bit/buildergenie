// Build-safe database utilities that won't cause build-time errors
// These functions only execute when called, not during build

// Check if we're in a build environment
export const isBuildEnvironment = () => {
  return typeof window === 'undefined' && process.env.NODE_ENV === 'production' && !process.env.DBUSER;
};

// Check if environment variables are available
export const hasDatabaseConfig = () => {
  if (typeof window !== 'undefined') return false;
  
  const isProduction = process.env.NODE_ENV === 'production';
  console.log(isProduction);
  if (isProduction) {
    console.log(process.env.DBUSER && process.env.DBPASS && process.env.ENDPOINT && process.env.DATABASE_NAME);
    return !!(process.env.DBUSER && process.env.DBPASS && process.env.ENDPOINT && process.env.DATABASE_NAME);
  } else {
    console.log(process.env.DATABASE_URL);
    return !!process.env.DATABASE_URL;
  }
};

// Get database info without throwing errors
export const getDatabaseInfoSafe = () => {
  if (typeof window !== 'undefined') {
    return {
      environment: 'client',
      database: 'Not available on client',
      error: 'Database functions cannot be called on the client side'
    };
  }
  
  const isProduction = process.env.NODE_ENV === 'production';
  
  if (isProduction) {
    console.log('production');
    const hasConfig = hasDatabaseConfig();
    return {
      environment: 'production',
      database: hasConfig ? 'AWS RDS PostgreSQL' : 'Not configured',
      host: process.env.ENDPOINT || 'Not configured',
      port: process.env.DBPORT || '5432',
      user: process.env.DBUSER ? '***' : 'Not configured',
      databaseName: process.env.DATABASE_NAME || 'Not configured',
      nodeEnv: process.env.NODE_ENV || 'development',
      configured: hasConfig
    };
  } else {
    console.log('development');
    const dbUrl = process.env.DATABASE_URL || 'Not configured';
    return {
      environment: 'development',
      database: 'Prisma Cloud',
      url: dbUrl !== 'Not configured' ? dbUrl.replace(/\/\/.*@/, '//***:***@') : 'Not configured',
      nodeEnv: process.env.NODE_ENV || 'development',
      configured: !!process.env.DATABASE_URL
    };
  }
};

// Get environment variables safely
export const getEnvironmentVariablesSafe = () => {
  if (typeof window !== 'undefined') {
    return {
      error: 'Environment variables not available on client side'
    };
  }
  
  return {
    DBUSER: process.env.DBUSER ? '***' : 'Not set',
    DBPASS: process.env.DBPASS ? '***' : 'Not set',
    DBPORT: process.env.DBPORT || 'Not set',
    ENDPOINT: process.env.ENDPOINT || 'Not set',
    DATABASE_NAME: process.env.DATABASE_NAME || 'Not set',
    DATABASE_URL: process.env.DATABASE_URL ? 
      process.env.DATABASE_URL.replace(/\/\/.*@/, '//***:***@') : 
      'Not set',
    NODE_ENV: process.env.NODE_ENV || 'development'
  };
};
