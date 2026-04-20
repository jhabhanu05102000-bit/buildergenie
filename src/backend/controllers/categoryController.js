import { NextResponse } from "next/server";
import * as CategoryModel from "../models/categoryModel";

export async function getCategoriesHandler(req) {
  try {
    console.log("GET /api/categories called");
    const result = await CategoryModel.getAllCategories();
    return NextResponse.json({ categories: result });
  } catch (error) {
    console.error("GET /api/categories error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function getCategoryByIdHandler(req, { params }) {
  try {
    const { id } = params;
    console.log("GET /api/categories/", id, "called");
    const result = await CategoryModel.getCategoryById(id);
    if (!result) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ category: result });
  } catch (error) {
    console.error("GET /api/categories/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function createCategoryHandler(req) {
  try {
    console.log("POST /api/categories called");
    const { name, slug, description, image_url, status } = await req.json();
    console.log("Request body:", {
      name,
      slug,
      description,
      image_url,
      status,
    });

    if (!name || !slug || !description) {
      return NextResponse.json(
        { error: "Name, slug, and description are required" },
        { status: 400 }
      );
    }

    const result = await CategoryModel.createCategory({
      name,
      slug,
      description,
      image_url,
      status,
    });
    return NextResponse.json({ category: result }, { status: 201 });
  } catch (error) {
    console.error("POST /api/categories error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function updateCategoryHandler(req, { params }) {
  try {
    const { id } = params;
    console.log("PUT /api/categories/", id, "called");
    const { name, slug, description, image_url, status } = await req.json();
    console.log("Request body:", {
      name,
      slug,
      description,
      image_url,
      status,
    });

    if (!name || !slug || !description) {
      return NextResponse.json(
        { error: "Name, slug, and description are required" },
        { status: 400 }
      );
    }

    const result = await CategoryModel.updateCategory({
      id,
      name,
      slug,
      description,
      image_url,
      status,
    });
    if (!result) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({ category: result });
  } catch (error) {
    console.error("PUT /api/categories/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function deleteCategoryHandler(req, { params }) {
  try {
    const { id } = params;
    console.log("DELETE /api/categories/", id, "called");
    const result = await CategoryModel.deleteCategory(id);
    if (!result) {
      return NextResponse.json(
        { error: "Category not found" },
        { status: 404 }
      );
    }
    return NextResponse.json({
      message: "Category deleted",
      category: result,
    });
  } catch (error) {
    console.error("DELETE /api/categories/[id] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function getCategoriesWithSubcategoriesAndProductsHandler(req) {
  try {
    console.log("GET /api/categories/full called");
    const categories =
      await CategoryModel.getAllCategoriesWithSubcategoriesAndProducts();
    return NextResponse.json({ categories });
  } catch (error) {
    console.error("GET /api/categories/full error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
