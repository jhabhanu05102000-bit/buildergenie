const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const fs = require('fs');

async function main() {
  const categories = await prisma.category.findMany({ include: { subcategories: { include: { products: true } } } });
  const allProducts = await prisma.product.findMany({ include: { category: true, subcategory: true } });
  const allSubcategories = await prisma.subcategory.findMany({ include: { category: true, products: true } });
  const featuredProducts = await prisma.featuredProduct.findMany({ include: { product: true } });

  let output = `# DB Investigation Results\n\n`;
  output += `## SummaryCounts\n`;
  output += `- Categories: ${categories.length}\n`;
  output += `- Subcategories: ${allSubcategories.length}\n`;
  output += `- Products: ${allProducts.length}\n`;
  output += `- Featured Products: ${featuredProducts.length}\n\n`;

  output += `## Detached / Incomplete Data\n`;
  const productsWithoutSubcat = allProducts.filter(p => !p.subcategoryId);
  output += `- Products without Subcategory: ${productsWithoutSubcat.length}\n`;
  productsWithoutSubcat.forEach(p => output += `  - ${p.name} (Cat: ${p.category?.name})\n`);

  const productsWithoutCat = allProducts.filter(p => !p.categoryId);
  output += `- Products without Category: ${productsWithoutCat.length}\n`;
  productsWithoutCat.forEach(p => output += `  - ${p.name}\n`);

  const subcatsWithoutProducts = allSubcategories.filter(s => s.products.length === 0);
  output += `- Subcategories without Products: ${subcatsWithoutProducts.length}\n`;
  subcatsWithoutProducts.forEach(s => output += `  - ${s.name} (Cat: ${s.category?.name})\n`);

  output += `\n## Featured Products Check\n`;
  if (featuredProducts.length === 0) {
    output += `WARNING: No featured products found. The 'Featured Products' section on the home page will be HIDDEN.\n`;
  } else {
    featuredProducts.forEach(f => output += `- ${f.product?.name} (Order: ${f.displayOrder})\n`);
  }

  output += `\n## Category Status Check\n`;
  categories.forEach(c => {
    if (!c.status) output += `- Category '${c.name}' is INACTIVE (status: false)\n`;
  });

  fs.writeFileSync('scratch/db_comprehensive_check.md', output, 'utf8');
}

main()
  .catch(e => console.error(e))
  .finally(async () => {
    await prisma.$disconnect();
  });
