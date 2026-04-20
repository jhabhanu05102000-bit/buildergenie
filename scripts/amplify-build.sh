#!/bin/bash

# Amplify Build Script
# This script ensures environment variables are properly set during build

echo "Starting Amplify build process..."

# Check if we're in production build
if [ "$AWS_EXECUTION_ENV" = "AWS_ECS_FARGATE" ] || [ "$NODE_ENV" = "production" ]; then
    echo "Production build detected"
    
    # Check for required environment variables
    if [ -z "$DBUSER" ] || [ -z "$DBPASS" ] || [ -z "$ENDPOINT" ] || [ -z "$DATABASE_NAME" ]; then
        echo "ERROR: Missing required database environment variables"
        echo "Required: DBUSER, DBPASS, ENDPOINT, DATABASE_NAME"
        echo "Current values:"
        echo "DBUSER: ${DBUSER:-'NOT SET'}"
        echo "DBPASS: ${DBPASS:-'NOT SET'}"
        echo "ENDPOINT: ${ENDPOINT:-'NOT SET'}"
        echo "DATABASE_NAME: ${DATABASE_NAME:-'NOT SET'}"
        echo "DBPORT: ${DBPORT:-'NOT SET'}"
        exit 1
    fi
    
    echo "Database environment variables found:"
    echo "DBUSER: $DBUSER"
    echo "ENDPOINT: $ENDPOINT"
    echo "DATABASE_NAME: $DATABASE_NAME"
    echo "DBPORT: ${DBPORT:-5432}"
fi

# Run the Next.js build
echo "Running Next.js build..."
npm run build

echo "Build completed successfully!"
