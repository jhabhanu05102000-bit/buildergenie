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

export const ModelModel = {
  async getAllModels() {
    const client = await getPrisma();
    return client.model.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        categoryId: true,
        subcategoryId: true,
        category: { select: { id: true, name: true } },
        subcategory: { select: { id: true, name: true } },
        modelProducts: {
          include: {
            product: {
              select: { id: true, name: true, description: true, imageUrl: true }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  },

  async getModelById(id) {
    const client = await getPrisma();
    return client.model.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        description: true,
        categoryId: true,
        subcategoryId: true,
        category: { select: { id: true, name: true } },
        subcategory: { select: { id: true, name: true } },
        modelProducts: {
          include: {
            product: {
              select: { id: true, name: true, description: true, imageUrl: true }
            }
          }
        }
      }
    });
  },

  async createModel(data) {
    // data: { name, description, categoryId, subcategoryId, productIds: [] }
    const client = await getPrisma();
    
    // Validate required fields
    if (!data.name || !data.categoryId || !data.subcategoryId) {
      throw new Error("Name, categoryId, and subcategoryId are required");
    }
    
    // Ensure productIds is an array
    const productIds = Array.isArray(data.productIds) ? data.productIds : [];
    
    return client.model.create({
      data: {
        name: data.name,
        description: data.description || "",
        categoryId: data.categoryId,
        subcategoryId: data.subcategoryId,
        modelProducts: productIds.length > 0 ? {
          create: productIds.map(productId => ({ productId }))
        } : undefined
      },
      select: {
        id: true,
        name: true,
        description: true,
        category: { select: { name: true } },
        subcategory: { select: { name: true } },
        modelProducts: {
          include: {
            product: {
              select: { id: true, name: true, description: true, imageUrl: true }
            }
          }
        }
      }
    });
  },

  async updateModel(id, data) {
    // data: { name, description, categoryId, subcategoryId, productIds: [] }
    // Remove all old ModelProduct and add new
    const client = await getPrisma();
    await client.modelProduct.deleteMany({ where: { modelId: id } });
    return client.model.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        categoryId: data.categoryId,
        subcategoryId: data.subcategoryId,
        modelProducts: {
          create: data.productIds.map(productId => ({ productId }))
        }
      },
      select: {
        id: true,
        name: true,
        description: true,
        category: { select: { name: true } },
        subcategory: { select: { name: true } },
        modelProducts: {
          include: {
            product: {
              select: { id: true, name: true, description: true, imageUrl: true }
            }
          }
        }
      }
    });
  },

  async deleteModel(id) {
    const client = await getPrisma();
    await client.modelProduct.deleteMany({ where: { modelId: id } });
    return client.model.delete({ where: { id } });
  },

  async getModelsBySubcategory(subcategoryId) {
    const client = await getPrisma();
    return client.model.findMany({
      where: { subcategoryId },
      select: {
        id: true,
        name: true,
        description: true,
        categoryId: true,
        subcategoryId: true,
        category: { select: { id: true, name: true } },
        subcategory: { select: { id: true, name: true } },
        modelProducts: {
          include: {
            product: {
              select: { 
                id: true, 
                name: true, 
                description: true, 
                imageUrl: true,
                price: true,
                buildingMaterial: true,
                labourCost: true,
                discount: true,
                profitMargin: true,
                shippingCost: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  },

  async getModelsByCategory(categoryId) {
    const client = await getPrisma();
    return client.model.findMany({
      where: { categoryId },
      select: {
        id: true,
        name: true,
        description: true,
        categoryId: true,
        subcategoryId: true,
        category: { select: { id: true, name: true } },
        subcategory: { select: { id: true, name: true } },
        modelProducts: {
          include: {
            product: {
              select: { 
                id: true, 
                name: true, 
                description: true, 
                imageUrl: true,
                price: true,
                buildingMaterial: true,
                labourCost: true,
                discount: true,
                profitMargin: true,
                shippingCost: true
              }
            }
          }
        }
      },
      orderBy: { createdAt: "desc" }
    });
  }
}; 