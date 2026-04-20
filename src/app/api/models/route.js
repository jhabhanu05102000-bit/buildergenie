import { NextResponse } from "next/server";
import { ModelModel } from "@/backend/models/modelModel";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryId = searchParams.get("categoryId");
    const subcategoryId = searchParams.get("subcategoryId");
    let models;
    if (subcategoryId) {
      models = await ModelModel.getModelsBySubcategory(subcategoryId);
    } else if (categoryId) {
      models = await ModelModel.getModelsByCategory(categoryId);
    } else {
      models = await ModelModel.getAllModels();
    }
    return NextResponse.json(models);
  } catch (error) {
    console.error("Error in GET /api/models:", error);
    return NextResponse.json({ error: "Failed to fetch models" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const data = await request.json();
    const model = await ModelModel.createModel(data);
    return NextResponse.json(model);
  } catch (error) {
    console.error("Error in POST /api/models:", error);
    return NextResponse.json({ error: "Failed to create model" }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Model ID is required" }, { status: 400 });
    }
    const data = await request.json();
    const model = await ModelModel.updateModel(id, data);
    return NextResponse.json(model);
  } catch (error) {
    console.error("Error in PUT /api/models:", error);
    return NextResponse.json({ error: "Failed to update model" }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json({ error: "Model ID is required" }, { status: 400 });
    }
    await ModelModel.deleteModel(id);
    return NextResponse.json({ message: "Model deleted successfully" });
  } catch (error) {
    console.error("Error in DELETE /api/models:", error);
    return NextResponse.json({ error: "Failed to delete model" }, { status: 500 });
  }
} 