#!/usr/bin/env node

import { PrismaClient } from '@prisma/client';
import { awsDb } from '../src/lib/aws-database.js';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

// Migration configuration
const MIGRATION_CONFIG = {
  batchSize: 100,
  enableLogging: true,
  dryRun: false, // Set to true to test without actual migration
};

// Tables to migrate in order (respecting foreign key dependencies)
const MIGRATION_ORDER = [
  'users',
  'categories',
  'subcategories', 
  'vendors',
  'products',
  'product_features',
  'product_specifications',
  'reviews',
  'faqs',
  'related_products',
  'services',
  'providers',
  'customers',
  'bookings',
  'provider_services',
  'addons',
  'addon_products'
];

// Field mappings from Prisma to AWS RDS
const FIELD_MAPPINGS = {
  users: {
    createdAt: 'created_at',
    updatedAt: 'updated_at',
    userType: 'user_type'
  },
  categories: {
    imageUrl: 'image_url',
    imageKey: 'image_key',
    imageFileName: 'image_file_name',
    imageFileType: 'image_file_type',
    imageFileSize: 'image_file_size',
    createdAt: 'created_at',
    updatedAt: 'updated_at'
  },
  products: {
    buildingMaterial: 'building_material',
    categoryId: 'category_id',
    createdAt: 'created_at',
    fixedCost: 'fixed_cost',
    imageFileName: 'image_file_name',
    imageFileSize: 'image_file_size',
    imageFileType: 'image_file_type',
    imageKey: 'image_key',
    imageUrl: 'image_url',
    labourCost: 'labour_cost',
    priceType: 'price_type',
    profitMargin: 'profit_margin',
    shippingCost: 'shipping_cost',
    subcategoryId: 'subcategory_id',
    updatedAt: 'updated_at',
    vendorId: 'vendor_id'
  }
  // Add more mappings as needed
};

function log(message, level = 'info') {
  if (MIGRATION_CONFIG.enableLogging) {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`);
  }
}

function transformFields(data, tableName) {
  if (!FIELD_MAPPINGS[tableName]) return data;
  
  const transformed = { ...data };
  const mappings = FIELD_MAPPINGS[tableName];
  
  Object.entries(mappings).forEach(([oldField, newField]) => {
    if (transformed[oldField] !== undefined) {
      transformed[newField] = transformed[oldField];
      delete transformed[oldField];
    }
  });
  
  return transformed;
}

async function migrateTable(tableName) {
  log(`Starting migration for table: ${tableName}`);
  
  try {
    // Get total count
    const totalCount = await prisma[tableName].count();
    log(`Found ${totalCount} records in ${tableName}`);
    
    if (totalCount === 0) {
      log(`No records to migrate for ${tableName}`);
      return;
    }
    
    let migrated = 0;
    let offset = 0;
    
    while (offset < totalCount) {
      // Fetch batch from Prisma
      const batch = await prisma[tableName].findMany({
        skip: offset,
        take: MIGRATION_CONFIG.batchSize
      });
      
      log(`Processing batch ${Math.floor(offset / MIGRATION_CONFIG.batchSize) + 1} for ${tableName} (${batch.length} records)`);
      
      // Transform and insert batch
      for (const record of batch) {
        const transformedRecord = transformFields(record, tableName);
        
        if (!MIGRATION_CONFIG.dryRun) {
          try {
            await awsDb.create(tableName, transformedRecord);
            migrated++;
          } catch (error) {
            log(`Error migrating record ${record.id || record.name}: ${error.message}`, 'error');
          }
        } else {
          log(`DRY RUN: Would migrate record ${record.id || record.name}`);
          migrated++;
        }
      }
      
      offset += MIGRATION_CONFIG.batchSize;
      log(`Progress: ${Math.min(offset, totalCount)}/${totalCount} processed`);
    }
    
    log(`Completed migration for ${tableName}: ${migrated} records migrated`);
    
    return {
      table: tableName,
      total: totalCount,
      migrated: migrated,
      success: true
    };
    
  } catch (error) {
    log(`Error migrating table ${tableName}: ${error.message}`, 'error');
    return {
      table: tableName,
      total: 0,
      migrated: 0,
      success: false,
      error: error.message
    };
  }
}

async function setupAWSSchema() {
  log('Setting up AWS RDS schema...');
  
  try {
    const schemaPath = path.join(process.cwd(), 'src/database/aws-schema.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    
    // Split by semicolon and execute each statement
    const statements = schemaSql
      .split(';')
      .map(s => s.trim())
      .filter(s => s.length > 0 && !s.startsWith('--'));
    
    for (const statement of statements) {
      if (!MIGRATION_CONFIG.dryRun) {
        await awsDb.executeStatement(statement);
      } else {
        log(`DRY RUN: Would execute: ${statement.substring(0, 100)}...`);
      }
    }
    
    log('AWS RDS schema setup completed');
    return true;
  } catch (error) {
    log(`Error setting up AWS schema: ${error.message}`, 'error');
    return false;
  }
}

async function validateMigration() {
  log('Validating migration...');
  
  const results = [];
  
  for (const tableName of MIGRATION_ORDER) {
    try {
      const prismaCount = await prisma[tableName].count();
      const awsResults = await awsDb.findMany(tableName);
      const awsCount = awsResults.length;
      
      const isValid = prismaCount === awsCount;
      
      results.push({
        table: tableName,
        prismaCount,
        awsCount,
        isValid
      });
      
      log(`${tableName}: Prisma(${prismaCount}) vs AWS(${awsCount}) - ${isValid ? 'VALID' : 'INVALID'}`);
    } catch (error) {
      log(`Error validating ${tableName}: ${error.message}`, 'error');
      results.push({
        table: tableName,
        prismaCount: 0,
        awsCount: 0,
        isValid: false,
        error: error.message
      });
    }
  }
  
  return results;
}

async function main() {
  log('Starting Prisma to AWS migration...');
  
  if (MIGRATION_CONFIG.dryRun) {
    log('Running in DRY RUN mode - no actual changes will be made');
  }
  
  const startTime = Date.now();
  const migrationResults = [];
  
  // Step 1: Setup AWS schema
  const schemaSetup = await setupAWSSchema();
  if (!schemaSetup && !MIGRATION_CONFIG.dryRun) {
    log('Schema setup failed. Exiting.', 'error');
    process.exit(1);
  }
  
  // Step 2: Migrate data
  for (const tableName of MIGRATION_ORDER) {
    const result = await migrateTable(tableName);
    migrationResults.push(result);
  }
  
  // Step 3: Validate migration
  const validationResults = await validateMigration();
  
  // Step 4: Generate report
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  
  log('\n=== MIGRATION REPORT ===');
  log(`Duration: ${duration}s`);
  log(`Mode: ${MIGRATION_CONFIG.dryRun ? 'DRY RUN' : 'LIVE'}`);
  
  log('\nMigration Results:');
  migrationResults.forEach(result => {
    log(`${result.table}: ${result.migrated}/${result.total} (${result.success ? 'SUCCESS' : 'FAILED'})`);
    if (result.error) {
      log(`  Error: ${result.error}`, 'error');
    }
  });
  
  log('\nValidation Results:');
  let allValid = true;
  validationResults.forEach(result => {
    if (!result.isValid) allValid = false;
    log(`${result.table}: ${result.isValid ? 'VALID' : 'INVALID'} (P:${result.prismaCount} vs A:${result.awsCount})`);
  });
  
  log(`\nOverall Status: ${allValid ? 'SUCCESS' : 'VALIDATION ERRORS'}`);
  
  // Cleanup
  await prisma.$disconnect();
  
  process.exit(allValid ? 0 : 1);
}

// Handle command line arguments
const args = process.argv.slice(2);
if (args.includes('--dry-run')) {
  MIGRATION_CONFIG.dryRun = true;
}
if (args.includes('--batch-size')) {
  const batchIndex = args.indexOf('--batch-size');
  if (args[batchIndex + 1]) {
    MIGRATION_CONFIG.batchSize = parseInt(args[batchIndex + 1]);
  }
}

main().catch(error => {
  log(`Migration failed: ${error.message}`, 'error');
  console.error(error);
  process.exit(1);
}); 