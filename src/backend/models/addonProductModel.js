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

export const AddonProductModel = {
  async getAllAddonProducts() {
    try {
      const client = await getPrisma();
      return await client.addonProduct.findMany({
        include: {
          addon: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });
    } catch (error) {
      console.error("Error in getAllAddonProducts:", error);
      throw error;
    }
  },

  async getAddonProductsByCategory(categoryId) {
    try {
      const client = await getPrisma();
      return await client.addonProduct.findMany({
        where: {
          addon: {
            categoryId,
          },
        },
        include: {
          addon: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });
    } catch (error) {
      console.error("Error in getAddonProductsByCategory:", error);
      throw error;
    }
  },

  async getAddonProductsByAddon(addonId) {
    try {
      const client = await getPrisma();
      return await client.addonProduct.findMany({
        where: {
          addonId,
        },
        include: {
          addon: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });
    } catch (error) {
      console.error("Error in getAddonProductsByAddon:", error);
      throw error;
    }
  },

  async getAddonProductsBySubcategory(subcategoryId) {
    try {
      const client = await getPrisma();
      // Note: AddonProduct doesn't have subcategoryId field
      // This method may need to be removed or refactored
      return await client.addonProduct.findMany({
        include: {
          addon: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
        orderBy: {
          name: "asc",
        },
      });
    } catch (error) {
      console.error("Error in getAddonProductsBySubcategory:", error);
      throw error;
    }
  },

  async createAddonProduct(data) {
    try {
      const client = await getPrisma();
      return await client.addonProduct.create({
        data: {
          name: data.name,
          description: data.description,
          price: typeof data.price === 'string' ? parseFloat(data.price) : data.price,
          imageUrl: data.imageUrl,
          addonId: data.addonId,
          status: data.status ?? true,
        },
        include: {
          addon: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      console.error("Error in createAddonProduct:", error);
      throw error;
    }
  },

  async updateAddonProduct(id, data) {
    try {
      const client = await getPrisma();
      return await client.addonProduct.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description,
          price: typeof data.price === 'string' ? parseFloat(data.price) : data.price,
          imageUrl: data.imageUrl,
          addonId: data.addonId,
          status: data.status,
        },
        include: {
          addon: {
            select: {
              id: true,
              name: true,
              categoryId: true,
              category: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      console.error("Error in updateAddonProduct:", error);
      throw error;
    }
  },

  async deleteAddonProduct(id) {
    try {
      const client = await getPrisma();
      return await client.addonProduct.delete({
        where: { id },
      });
    } catch (error) {
      console.error("Error in deleteAddonProduct:", error);
      throw error;
    }
  },
}; 