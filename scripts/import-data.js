const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

// Import order to respect foreign key constraints
const IMPORT_ORDER = [
  'user',
  'vendor',
  'category',
  'subcategory',
  'property',
  'room',
  'addon',
  'model',
  'product',
  'addonProduct',
  'modelProduct',
  'fAQ',
  'productFeature',
  'productSpecification',
  'relatedProduct',
  'review',
  'featuredProduct',
  'estimate',
  'estimateCategory',
  'estimateService',
  'estimateConfiguration',
  'estimateAddon',
  'estimateAttachment',
  'estimateComment',
  'estimateVersion',
  'estimateManager',
  'project',
  'projectMilestone',
  'projectPayment',
  'projectUpdate',
  'projectUpdateMedia',
  'projectChatMessage',
  'projectDocument',
  'notification'
];

async function importData() {
  const dataPath = path.join(process.cwd(), 'current-data.json');
  if (!fs.existsSync(dataPath)) {
    console.error('current-data.json not found. Run export-data.js first.');
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
  console.log('Starting data import into remote database...');

  for (const modelName of IMPORT_ORDER) {
    const records = data[modelName];
    if (!records || records.length === 0) {
      console.log(`Skipping ${modelName} (no data).`);
      continue;
    }

    console.log(`Importing ${records.length} records for ${modelName}...`);
    
    // We use createMany for speed if supported, otherwise loop
    // Note: Some models might have complex relations that require individual creation
    try {
      await prisma[modelName].createMany({
        data: records,
        skipDuplicates: true,
      });
      console.log(`  Successfully imported ${modelName}.`);
    } catch (error) {
      console.log(`  createMany failed for ${modelName}, falling back to individual creates...`);
      let successCount = 0;
      let errorCount = 0;
      for (const record of records) {
        try {
          await prisma[modelName].create({ data: record });
          successCount++;
        } catch (innerError) {
          errorCount++;
          // Silence duplicate errors if skipDuplicates is intended
          if (!innerError.message.includes('Unique constraint failed')) {
            console.error(`    Error in ${modelName} record:`, innerError.message);
          }
        }
      }
      console.log(`  Imported ${successCount} records, ${errorCount} errors/duplicates.`);
    }
  }

  console.log('\nData import complete!');
}

importData()
  .catch(e => {
    console.error('Import failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
