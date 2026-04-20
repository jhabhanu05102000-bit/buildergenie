import { NextResponse } from "next/server";
import * as SubcategoryController from "@/backend/controllers/subcategoryController";

export async function GET(req) {
  return SubcategoryController.getSubcategoriesHandler(req);
}

export async function POST(req) {
  return SubcategoryController.createSubcategoryHandler(req);
}

export async function PUT(req) {
  return SubcategoryController.updateSubcategoryHandler(req);
}

export async function DELETE(req, { params }) {
  return SubcategoryController.deleteSubcategoryHandler(req, { params });
}
