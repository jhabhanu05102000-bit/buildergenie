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

export async function getAllProducts(vendor_id = null) {
  try {
    const client = await getPrisma();
    const products = await client.product.findMany({
      where: vendor_id ? { vendorId: vendor_id } : undefined,
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return products.map((product) => ({
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    }));
  } catch (error) {
    console.error("Prisma error in getAllProducts:", error);
    throw error;
  }
}

export async function getProductById(id) {
  try {
    const client = await getPrisma();
    const product = await client.product.findUnique({
      where: { id },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    if (!product) return null;
    return {
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    };
  } catch (error) {
    console.error("Prisma error in getProductById:", error);
    throw error;
  }
}

export async function getProductsByCategory(categoryId) {
  try {
    const client = await getPrisma();
    const products = await client.product.findMany({
      where: { categoryId },
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return products.map((product) => ({
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    }));
  } catch (error) {
    console.error("Prisma error in getProductsByCategory:", error);
    throw error;
  }
}

export async function getProductsByCategoryAndSubcategory(
  categoryId,
  subcategoryId
) {
  try {
    const client = await getPrisma();
    const products = await client.product.findMany({
      where: {
        categoryId,
        subcategoryId,
      },
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return products.map((product) => ({
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    }));
  } catch (error) {
    console.error(
      "Prisma error in getProductsByCategoryAndSubcategory:",
      error
    );
    throw error;
  }
}

export async function getProductsBySlug(slug) {
  try {
    const client = await getPrisma();
    const products = await client.product.findMany({
      where: { slug },
      orderBy: { createdAt: "desc" },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return products.map((product) => ({
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    }));
  } catch (error) {
    console.error("Prisma error in getProductsBySlug:", error);
    throw error;
  }
}

export async function createProduct(data) {
  try {
    const priceType = data.price_type
      ? data.price_type.toUpperCase().replace(/-/g, "_")
      : "PER_UNIT";

    const status = data.status === false ? "INACTIVE" : "ACTIVE";

    const client = await getPrisma();
    const product = await client.product.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        priceType,
        labourCost: data.labour_cost,
        buildingMaterial: data.building_material,
        shippingCost: data.shipping_cost,
        fixedCost: data.fixed_cost,
        profitMargin: data.profit_margin,
        discount: data.discount,
        imageUrl: data.image_url,
        categoryId: data.category_id,
        subcategoryId: data.subcategory_id,
        status,
        vendorId: data.vendor_id,
        stoneType: data.stone_type,
        kitchenType: data.kitchen_type,
      },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return {
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    };
  } catch (error) {
    console.error("Prisma error in createProduct:", error);
    if (error.code === "P2002") {
      throw new Error(`A product with the slug "${data.slug}" already exists`);
    }
    throw error;
  }
}

export async function updateProduct(id, data) {
  try {
    const client = await getPrisma();
    
    // Convert status from boolean to ProductStatus enum
    let productStatus = data.status;
    if (typeof data.status === 'boolean') {
      productStatus = data.status === false ? "INACTIVE" : "ACTIVE";
    } else if (typeof data.status === 'string') {
      // If it's already a string, ensure it's uppercase
      productStatus = data.status.toUpperCase();
    }
    
    const product = await client.product.update({
      where: { id },
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description,
        price: data.price,
        priceType: data.price_type || "PER_UNIT",
        labourCost: data.labour_cost,
        buildingMaterial: data.building_material,
        shippingCost: data.shipping_cost,
        fixedCost: data.fixed_cost,
        profitMargin: data.profit_margin,
        discount: data.discount,
        imageUrl: data.image_url,
        categoryId: data.category_id,
        subcategoryId: data.subcategory_id,
        status: productStatus,
        vendorId: data.vendor_id,
        stoneType: data.stone_type,
        kitchenType: data.kitchen_type,
        updatedAt: new Date(),
      },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return {
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    };
  } catch (error) {
    console.error("Prisma error in updateProduct:", error);
    if (error.code === "P2002") {
      throw new Error(`A product with the slug "${data.slug}" already exists`);
    }
    throw error;
  }
}

export async function deleteProduct(id) {
  try {
    const client = await getPrisma();
    const product = await client.product.delete({
      where: { id },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        subcategory: {
          select: {
            name: true,
            slug: true,
          },
        },
      },
    });
    return {
      ...product,
      image_url: product.imageUrl,
      category_id: product.categoryId,
      subcategory_id: product.subcategoryId,
      vendor_id: product.vendorId,
      price_type: product.priceType,
      labour_cost: product.labourCost,
      building_material: product.buildingMaterial,
      shipping_cost: product.shippingCost,
      fixed_cost: product.fixedCost,
      profit_margin: product.profitMargin,
      category_name: product.category?.name,
      subcategory_name: product.subcategory?.name,
    };
  } catch (error) {
    console.error("Prisma error in deleteProduct:", error);
    if (error.code === "P2025") {
      throw new Error("Product not found");
    }
    throw error;
  }
}
