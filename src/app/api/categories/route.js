import { NextResponse } from "next/server";
import * as CategoryController from "@/backend/controllers/categoryController";
import { getAllCategories } from "@/backend/models/categoryModel";
import {
  getCategoriesHandler,
  createCategoryHandler,
  updateCategoryHandler,
  deleteCategoryHandler,
} from "@/backend/controllers/categoryController";

export const dynamic = "force-dynamic";

export async function GET(req) {
  console.log("GET /api/categories handler reached");
  return getCategoriesHandler(req);
}

export async function POST(req) {
  console.log("POST /api/categories handler reached");
  return createCategoryHandler(req);
}

export async function PUT(req) {
  console.log("PUT /api/categories handler reached");
  return CategoryController.updateCategoryHandler(req);
}

export async function DELETE(req) {
  console.log("DELETE /api/categories handler reached");
  return CategoryController.deleteCategoryHandler(req);
}
