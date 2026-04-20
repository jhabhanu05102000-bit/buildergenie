import { NextResponse } from "next/server";
import { updateCategoryOrder } from "@/backend/models/categoryModel";

export const dynamic = "force-dynamic";

export async function PUT(req) {
  try {
    const { categoryOrders } = await req.json();

    if (!Array.isArray(categoryOrders)) {
      return NextResponse.json(
        { error: "categoryOrders must be an array" },
        { status: 400 }
      );
    }

    await updateCategoryOrder(categoryOrders);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error updating category order:", error);
    return NextResponse.json(
      { error: "Failed to update category order" },
      { status: 500 }
    );
  }
}

