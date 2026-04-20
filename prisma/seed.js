const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL
    }
  }
});

async function main() {
  console.log("Starting to seed the database...");

  // Clean up existing data in reverse order of dependencies
  await prisma.modelProduct.deleteMany();
  await prisma.model.deleteMany();
  await prisma.estimateAddon.deleteMany();
  await prisma.addonProduct.deleteMany();
  await prisma.addon.deleteMany();
  await prisma.estimateService.deleteMany();
  await prisma.estimateCategory.deleteMany();
  await prisma.estimateVersion.deleteMany();
  await prisma.estimateAttachment.deleteMany();
  await prisma.estimateComment.deleteMany();
  await prisma.estimateConfiguration.deleteMany();
  await prisma.projectUpdateMedia.deleteMany();
  await prisma.projectUpdate.deleteMany();
  await prisma.projectChatMessage.deleteMany();
  await prisma.projectDocument.deleteMany();
  await prisma.projectPayment.deleteMany();
  await prisma.projectMilestone.deleteMany();
  await prisma.project.deleteMany();
  await prisma.estimate.deleteMany();
  await prisma.room.deleteMany();
  await prisma.property.deleteMany();
  await prisma.review.deleteMany();
  await prisma.fAQ.deleteMany();
  await prisma.productSpecification.deleteMany();
  await prisma.productFeature.deleteMany();
  await prisma.product.deleteMany();
  await prisma.subcategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.providerService.deleteMany();
  await prisma.service.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.user.deleteMany();

  console.log("Cleaned up existing data");

  // Create basic admin user
  const admin = await prisma.user.create({
    data: {
      name: "Admin User",
      email: "admin@buildergenie.com",
      phone: "9876543210",
      userType: "ADMIN",
      password: "hashed_password_here",
    },
  });

  console.log("Created admin user");

  // Define Category Data
  const categoryData = [
    { name: "Painting", slug: "painting", img: "/images/categories/painting.png", desc: "Interior and exterior painting services" },
    { name: "False Ceiling", slug: "false-ceiling", img: "/images/categories/false-ceiling.png", desc: "Modern false ceiling designs" },
    { name: "Flooring", slug: "flooring", img: "/images/categories/flooring.png", desc: "Premium flooring solutions" },
    { name: "Door", slug: "door", img: "/images/categories/doorUnitCategory.webp", desc: "Custom door designs and installation" },
    { name: "Wardrobe", slug: "wardrobe", img: "/images/categories/wardroveCategory.webp", desc: "Modular and custom wardrobes" },
    { name: "TV Unit", slug: "tv-unit", img: "/images/categories/tvunitCategory.webp", desc: "Modern entertainment units" },
    { name: "Window", slug: "window", img: "/images/categories/livingroomCategory.webp", desc: "Premium window solutions" },
    { name: "Kitchen Work", slug: "kitchen-work", img: "/images/categories/kitchen.png", desc: "Complete modular kitchen solutions" },
    { name: "Wall Decor", slug: "wall-decor", img: "/images/categories/painCategory.webp", desc: "Creative wall treatments and decor" },
    { name: "Bathroom Work", slug: "bathroom-work", img: "/images/categories/bathroom.png", desc: "Complete bathroom renovation" },
    { name: "Electrical Work", slug: "electrical-work", img: "/images/categories/electricianCategory.webp", desc: "Professional electrical services" }
  ];

  // Create Categories
  const categories = {};
  for (const cat of categoryData) {
    categories[cat.slug] = await prisma.category.create({
      data: {
        name: cat.name,
        slug: cat.slug,
        description: cat.desc,
        imageUrl: cat.img,
        status: true,
      },
    });
  }

  console.log("Created 11 categories");

  // Create Subcategories and Products for each
  for (const cat of categoryData) {
    const subcat = await prisma.subcategory.create({
      data: {
        name: `Standard ${cat.name}`,
        slug: `standard-${cat.slug}`,
        description: `High quality ${cat.name.toLowerCase()} services`,
        imageUrl: cat.img,
        categoryId: categories[cat.slug].id,
        status: true,
      },
    });

    const product = await prisma.product.create({
      data: {
        name: `Premium ${cat.name} Package`,
        slug: `premium-${cat.slug}-pkg`,
        description: `Complete ${cat.name.toLowerCase()} solution with top-tier materials`,
        imageUrl: cat.img,
        price: 1500.00,
        priceType: "PER_SQ_FT",
        categoryId: categories[cat.slug].id,
        subcategoryId: subcat.id,
        status: "ACTIVE",
        buildingMaterial: 1000.00,
        labourCost: 500.00,
        profitMargin: 20.0,
        shippingCost: 5.0,
        discount: 10.0
      },
    });

    // Also add to featured products
    await prisma.featuredProduct.create({
      data: {
        productId: product.id,
        displayOrder: 0,
        isPremium: true,
        collection: "EXCLUSIVE COLLECTION"
      }
    });
  }

  console.log("Created subcategories and products for all categories");
  console.log("Seed data created successfully!");
}

main()
  .catch((e) => {
    console.error("Error during seeding:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

