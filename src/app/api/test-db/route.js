import { NextResponse } from 'next/server';

// This route is only available at runtime, not during build
export async function GET() {
  // Check if we're in a build environment
  if (process.env.NODE_ENV === 'production' && !process.env.DBUSER) {
    return NextResponse.json({
      success: false,
      error: 'Database environment variables not configured',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
      note: 'This API route requires database environment variables to be set in production'
    }, { status: 503 });
  }

  try {
    // Dynamic imports to prevent build-time execution
    const { getDatabaseInfoSafe, getEnvironmentVariablesSafe } = await import('@/lib/database-build-safe');
    const { testDatabaseConnection, getConstructedDatabaseUrl } = await import('@/lib/database');

    // Get database information safely (won't cause build errors)
    const dbInfo = getDatabaseInfoSafe();
    const envVars = getEnvironmentVariablesSafe();
    
    // Check if we're in a build environment or missing config
    if (dbInfo.error || (dbInfo.environment === 'production' && !dbInfo.configured)) {
      return NextResponse.json({
        success: false,
        error: 'Database not configured or not available',
        timestamp: new Date().toISOString(),
        database: dbInfo,
        environment: envVars.NODE_ENV || 'development',
        note: 'This API route requires proper database configuration'
      }, { status: 503 });
    }

    // Only test connection if we have proper configuration
    let connectionTest = null;
    let constructedUrl = null;
    
    try {
      // Test database connection
      connectionTest = await testDatabaseConnection();
      
      // Get constructed database URL (for debugging)
      constructedUrl = getConstructedDatabaseUrl();
    } catch (dbError) {
      connectionTest = {
        success: false,
        error: dbError.message,
        timestamp: new Date().toISOString()
      };
      constructedUrl = `Error: ${dbError.message}`;
    }
    
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      database: dbInfo,
      connection: connectionTest,
      environment: envVars.NODE_ENV || 'development',
      constructedDatabaseUrl: constructedUrl,
      environmentVariables: envVars
    });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error.message,
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development'
    }, { status: 500 });
  }
}
