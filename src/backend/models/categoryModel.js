// Import the centralized database utility
let prisma = null;

const getPrisma = async () => {
  if (!prisma) {
    // Dynamic import to prevent build-time execution
    const { default: prismaClient } = await import('@/lib/database');
    prisma = prismaClient;
  }
  return prisma;
};

export async function getAllCategories() {
  try {
    const client = await getPrisma();
    return await client.category.findMany({
      orderBy: [
        { displayOrder: "asc" },
        { createdAt: "desc" }
      ],
    });
  } catch (error) {
    console.error("Prisma error in getAllCategories:", error);
    throw error;
  }
}

export async function getCategoryById(id) {
  try {
    const client = await getPrisma();
    return await client.category.findUnique({ where: { id } });
  } catch (error) {
    console.error("Prisma error in getCategoryById:", error);
    throw error;
  }
}

export async function createCategory({
  name,
  slug,
  description,
  image_url,
  status,
}) {
  try {
    const client = await getPrisma();
    return await client.category.create({
      data: {
        name,
        slug,
        description,
        imageUrl: image_url,
        status,
      },
    });
  } catch (error) {
    console.error("Prisma error in createCategory:", error);
    throw error;
  }
}

export async function updateCategory({
  id,
  name,
  slug,
  description,
  image_url,
  status,
}) {
  try {
    const client = await getPrisma();
    return await client.category.update({
      where: { id },
      data: {
        name,
        slug,
        description,
        imageUrl: image_url,
        status,
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Prisma error in updateCategory:", error);
    throw error;
  }
}

export async function deleteCategory(id) {
  try {
    const client = await getPrisma();
    return await client.category.delete({ where: { id } });
  } catch (error) {
    console.error("Prisma error in deleteCategory:", error);
    throw error;
  }
}

export async function updateCategoryOrder(categoryOrders) {
  try {
    const client = await getPrisma();
    // Update multiple categories in a transaction
    const updates = categoryOrders.map(({ id, displayOrder }) =>
      client.category.update({
        where: { id },
        data: { displayOrder },
      })
    );
    await client.$transaction(updates);
    return { success: true };
  } catch (error) {
    console.error("Prisma error in updateCategoryOrder:", error);
    throw error;
  }
}

export async function getAllCategoriesWithSubcategoriesAndProducts() {
  // Fetch all categories with their subcategories and products
  const client = await getPrisma();
  return await client.category.findMany({
    orderBy: [
      { displayOrder: "asc" },
      { createdAt: "desc" }
    ],
    include: {
      subcategories: {
        orderBy: { createdAt: "desc" },
        include: {
          products: {
            orderBy: { createdAt: "desc" },
          },
        },
      },
    },
  });
}
