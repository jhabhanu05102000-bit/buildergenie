import { NextResponse } from "next/server";
import { AddonProductModel } from "@/backend/models/addonProductModel";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("category_id");
    const addonId = searchParams.get("addon_id");

    let products;
    if (categoryId) {
      products = await AddonProductModel.getAddonProductsByCategory(categoryId);
    } else if (addonId) {
      products = await AddonProductModel.getAddonProductsByAddon(addonId);
    } else {
      products = await AddonProductModel.getAllAddonProducts();
    }

    return NextResponse.json(products);
  } catch (error) {
    console.error("Error in GET /api/addon-products:", error);
    return NextResponse.json(
      { error: "Failed to fetch addon products" },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const product = await AddonProductModel.createAddonProduct(data);
    return NextResponse.json(product);
  } catch (error) {
    console.error("Error in POST /api/addon-products:", error);
    return NextResponse.json(
      { error: "Failed to create addon product" },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    const data = await request.json();
    const product = await AddonProductModel.updateAddonProduct(id, data);
    return NextResponse.json(product);
  } catch (error) {
    console.error("Error in PUT /api/addon-products:", error);
    return NextResponse.json(
      { error: "Failed to update addon product" },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Product ID is required" },
        { status: 400 }
      );
    }

    await AddonProductModel.deleteAddonProduct(id);
    return NextResponse.json({ message: "Addon product deleted successfully" });
  } catch (error) {
    console.error("Error in DELETE /api/addon-products:", error);
    return NextResponse.json(
      { error: "Failed to delete addon product" },
      { status: 500 }
    );
  }
} 