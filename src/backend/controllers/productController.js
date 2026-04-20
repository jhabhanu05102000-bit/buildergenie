import { NextResponse } from "next/server";
import * as ProductModel from "../models/productModel";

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

function isUUID(str) {
  return /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/.test(
    str
  );
}

export async function getProductsHandler(req) {
  try {
    const { searchParams } = new URL(req.url);
    let categoryId = searchParams.get("categoryId");
    let subcategoryId = searchParams.get("subcategoryId");
    let slug = searchParams.get("slug");

    const client = await getPrisma();

    // If slug is provided, fetch product by slug
    if (slug) {
      const products = await ProductModel.getProductsBySlug(slug);
      return NextResponse.json({ products });
    }

    // Resolve slugs to IDs if not UUIDs
    if (categoryId && !isUUID(categoryId)) {
      const cat = await client.category.findUnique({
        where: { slug: categoryId },
      });
      categoryId = cat?.id;
    }
    if (subcategoryId && !isUUID(subcategoryId)) {
      // First get the category ID if it's a slug
      let resolvedCategoryId = categoryId;
      if (categoryId && !isUUID(categoryId)) {
        const cat = await client.category.findUnique({
          where: { slug: categoryId },
        });
        resolvedCategoryId = cat?.id;
      }
      
      // Use compound unique constraint: categoryId + slug
      const sub = await client.subcategory.findUnique({
        where: { categoryId_slug: { categoryId: resolvedCategoryId, slug: subcategoryId } },
      });
      subcategoryId = sub?.id;
    }

    let products;
    if (categoryId && subcategoryId) {
      products = await ProductModel.getProductsByCategoryAndSubcategory(
        categoryId,
        subcategoryId
      );
    } else if (categoryId) {
      products = await ProductModel.getProductsByCategory(categoryId);
    } else {
      products = await ProductModel.getAllProducts();
    }

    return NextResponse.json({ products });
  } catch (error) {
    console.error("Error fetching products:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch products" },
      { status: 500 }
    );
  }
}

export async function getProductByIdHandler(req, { params }) {
  try {
    const { id } = params;
    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const product = await ProductModel.getProductById(id);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Error getting product:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function createProductHandler(req) {
  try {
    const {
      name,
      slug,
      description,
      price,
      price_type,
      image_url,
      category_id,
      subcategory_id,
      status,
      vendor_id,
      labour_cost,
      building_material,
      shipping_cost,
      fixed_cost,
      profit_margin,
      discount,
      stone_type,
      kitchen_type,
    } = await req.json();

    // Validate required fields
    if (
      !name ||
      !slug ||
      !description ||
      !price ||
      !category_id ||
      !subcategory_id
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate numeric fields
    if (isNaN(price) || price <= 0) {
      return NextResponse.json(
        { error: "Price must be a positive number" },
        { status: 400 }
      );
    }

    // If vendor_id is present, force status to false
    const productStatus = vendor_id ? false : status;

    const product = await ProductModel.createProduct({
      name,
      slug,
      description,
      price,
      price_type,
      image_url,
      category_id,
      subcategory_id,
      status: productStatus,
      vendor_id,
      labour_cost,
      building_material,
      shipping_cost,
      fixed_cost,
      profit_margin,
      discount,
      stone_type: stone_type || null,
      kitchen_type: kitchen_type || null,
    });

    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    console.error("Error creating product:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create product" },
      { status: 500 }
    );
  }
}

export async function updateProductHandler(req, { params }) {
  try {
    const { id } = params;
    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    // Check if product exists
    const existingProduct = await ProductModel.getProductById(id);
    if (!existingProduct) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const {
      name,
      slug,
      description,
      price,
      price_type,
      image_url,
      category_id,
      subcategory_id,
      status,
      vendor_id,
      labour_cost,
      building_material,
      shipping_cost,
      fixed_cost,
      profit_margin,
      discount,
      stone_type,
      kitchen_type,
    } = await req.json();

    // Validate required fields
    if (
      !name ||
      !slug ||
      !description ||
      !price ||
      !category_id ||
      !subcategory_id
    ) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate numeric fields
    if (isNaN(price) || price <= 0) {
      return NextResponse.json(
        { error: "Price must be a positive number" },
        { status: 400 }
      );
    }

    // If vendor_id is present and matches the existing product's vendor_id,
    // prevent status changes
    let productStatus = status;
    if (vendor_id && vendor_id === existingProduct.vendor_id) {
      productStatus = existingProduct.status;
    }

    const product = await ProductModel.updateProduct(id, {
      name,
      slug,
      description,
      price,
      price_type,
      image_url,
      category_id,
      subcategory_id,
      status: productStatus,
      vendor_id,
      labour_cost,
      building_material,
      shipping_cost,
      fixed_cost,
      profit_margin,
      discount,
      stone_type: stone_type || null,
      kitchen_type: kitchen_type || null,
    });

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Error updating product:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function deleteProductHandler(req, { params }) {
  try {
    const { id } = params;
    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const product = await ProductModel.deleteProduct(id);
    return NextResponse.json({
      message: "Product deleted",
      product,
    });
  } catch (error) {
    console.error("Error deleting product:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete product" },
      { status: 500 }
    );
  }
}
