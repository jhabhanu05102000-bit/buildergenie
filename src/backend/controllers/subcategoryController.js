import { NextResponse } from "next/server";
import * as SubcategoryModel from "../models/subcategoryModel";

export async function getSubcategoriesHandler(req) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("category_id");

    let result;
    if (categoryId) {
      result = await SubcategoryModel.getSubcategoriesByCategory(categoryId);
    } else {
      result = await SubcategoryModel.getAllSubcategories();
    }

    return NextResponse.json({ subcategories: result });
  } catch (error) {
    console.error("Error in getSubcategoriesHandler:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function getSubcategoryByIdHandler(req, { params }) {
  try {
    const { id } = params;
    const result = await SubcategoryModel.getSubcategoryById(id);
    if (!result) {
      return NextResponse.json(
        { error: "Subcategory not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ subcategory: result });
  } catch (error) {
    console.error("Error in getSubcategoryByIdHandler:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function createSubcategoryHandler(req) {
  try {
    const { name, slug, description, image_url, category_id, status } =
      await req.json();
    const result = await SubcategoryModel.createSubcategory({
      name,
      slug,
      description,
      image_url,
      category_id,
      status,
    });
    return NextResponse.json({ subcategory: result }, { status: 201 });
  } catch (error) {
    console.error("Error in createSubcategoryHandler:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function updateSubcategoryHandler(req, { params }) {
  try {
    const { id } = params;
    const { name, slug, description, image_url, category_id, status } =
      await req.json();
    const result = await SubcategoryModel.updateSubcategory({
      id,
      name,
      slug,
      description,
      image_url,
      category_id,
      status,
    });
    if (!result) {
      return NextResponse.json(
        { error: "Subcategory not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ subcategory: result });
  } catch (error) {
    console.error("Error in updateSubcategoryHandler:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function deleteSubcategoryHandler(req, { params }) {
  try {
    const { id } = params;
    const result = await SubcategoryModel.deleteSubcategory(id);
    if (!result) {
      return NextResponse.json(
        { error: "Subcategory not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      message: "Subcategory deleted",
      subcategory: result,
    });
  } catch (error) {
    console.error("Error in deleteSubcategoryHandler:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
