const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

const prisma = new PrismaClient();

const MODELS_TO_EXPORT = [
  'user',
  'vendor',
  'category',
  'subcategory',
  'product',
  'addon',
  'addonProduct',
  'model',
  'modelProduct',
  'fAQ',
  'productFeature',
  'productSpecification',
  'relatedProduct',
  'review',
  'featuredProduct',
  'property',
  'room',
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

async function exportData() {
  console.log('Starting data export...');
  const exportData = {};

  for (const modelName of MODELS_TO_EXPORT) {
    try {
      console.log(`Exporting ${modelName}...`);
      const data = await prisma[modelName].findMany();
      exportData[modelName] = data;
      console.log(`  Exported ${data.length} records.`);
    } catch (error) {
      console.error(`  Error exporting ${modelName}:`, error.message);
    }
  }

  const outputPath = path.join(process.cwd(), 'current-data.json');
  fs.writeFileSync(outputPath, JSON.stringify(exportData, null, 2));
  console.log(`\nData export complete! Saved to ${outputPath}`);
}

exportData()
  .catch(e => {
    console.error('Export failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
