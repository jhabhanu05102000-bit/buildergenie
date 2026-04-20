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

// Helper function to retry database operations
const retryOperation = async (operation, maxRetries = 3, delay = 1000) => {
  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      return await operation();
    } catch (error) {
      // Check if it's a connection error
      if (error.code === 'P1017' || error.code === 'P1001' || error.message?.includes('Server has closed')) {
        if (attempt < maxRetries) {
          console.warn(`Database connection error (attempt ${attempt}/${maxRetries}), retrying...`);
          // Reset prisma connection
          prisma = null;
          // Wait before retrying
          await new Promise(resolve => setTimeout(resolve, delay * attempt));
          continue;
        }
      }
      throw error;
    }
  }
};

export async function getAllSubcategories() {
  try {
    const client = await getPrisma();
    const subcategories = await client.subcategory.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return subcategories.map((sub) => ({
      ...sub,
      image_url: sub.imageUrl,
      category_id: sub.categoryId,
      category_name: sub.category.name,
    }));
  } catch (error) {
    console.error("Prisma error in getAllSubcategories:", error);
    throw error;
  }
}

export async function getSubcategoryById(id) {
  try {
    const client = await getPrisma();
    const subcategory = await client.subcategory.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    if (!subcategory) return null;
    return {
      ...subcategory,
      image_url: subcategory.imageUrl,
      category_id: subcategory.categoryId,
      category_name: subcategory.category.name,
    };
  } catch (error) {
    console.error("Prisma error in getSubcategoryById:", error);
    throw error;
  }
}

export async function getSubcategoriesByCategory(categoryId) {
  return retryOperation(async () => {
    try {
      const client = await getPrisma();
      const subcategories = await client.subcategory.findMany({
        where: { categoryId },
        orderBy: { createdAt: "desc" },
        include: {
          category: {
            select: {
              name: true,
              slug: true,
            },
          },
        },
      });
      return subcategories.map((sub) => ({
        ...sub,
        image_url: sub.imageUrl,
        category_id: sub.categoryId,
        category_name: sub.category.name,
      }));
    } catch (error) {
      console.error("Prisma error in getSubcategoriesByCategory:", error);
      throw error;
    }
  });
}

export async function createSubcategory({
  name,
  slug,
  description,
  image_url,
  category_id,
  status,
}) {
  try {
    // Check if a subcategory with the same slug exists in the category
    const client = await getPrisma();
    const existingSubcategory = await client.subcategory.findFirst({
      where: {
        categoryId: category_id,
        slug: slug,
      },
    });

    if (existingSubcategory) {
      throw new Error(
        `A subcategory with the slug "${slug}" already exists in this category`
      );
    }

    const subcategory = await client.subcategory.create({
      data: {
        name,
        slug,
        description,
        imageUrl: image_url,
        categoryId: category_id,
        status,
      },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return {
      ...subcategory,
      image_url: subcategory.imageUrl,
      category_id: subcategory.categoryId,
      category_name: subcategory.category.name,
    };
  } catch (error) {
    console.error("Prisma error in createSubcategory:", error);
    if (error.code === "P2002") {
      throw new Error(
        `A subcategory with the slug "${slug}" already exists in this category`
      );
    }
    throw error;
  }
}

export async function updateSubcategory({
  id,
  name,
  slug,
  description,
  image_url,
  category_id,
  status,
}) {
  try {
    // Check if a subcategory with the same slug exists in the category (excluding current subcategory)
    const client = await getPrisma();
    const existingSubcategory = await client.subcategory.findFirst({
      where: {
        categoryId: category_id,
        slug: slug,
        id: { not: id },
      },
    });

    if (existingSubcategory) {
      throw new Error(
        `A subcategory with the slug "${slug}" already exists in this category`
      );
    }

    const subcategory = await client.subcategory.update({
      where: { id },
      data: {
        name,
        slug,
        description,
        imageUrl: image_url,
        categoryId: category_id,
        status,
        updatedAt: new Date(),
      },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return {
      ...subcategory,
      image_url: subcategory.imageUrl,
      category_id: subcategory.categoryId,
      category_name: subcategory.category.name,
    };
  } catch (error) {
    console.error("Prisma error in updateSubcategory:", error);
    if (error.code === "P2002") {
      throw new Error(
        `A subcategory with the slug "${slug}" already exists in this category`
      );
    }
    throw error;
  }
}

export async function deleteSubcategory(id) {
  try {
    const client = await getPrisma();
    const subcategory = await client.subcategory.delete({
      where: { id },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return {
      ...subcategory,
      image_url: subcategory.imageUrl,
      category_id: subcategory.categoryId,
      category_name: subcategory.category.name,
    };
  } catch (error) {
    console.error("Prisma error in deleteSubcategory:", error);
    if (error.code === "P2025") {
      throw new Error("Subcategory not found");
    }
    throw error;
  }
}
