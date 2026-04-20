import { NextResponse } from "next/server";
import * as SubcategoryController from "@/backend/controllers/subcategoryController";

export async function GET(req, { params }) {
  return SubcategoryController.getSubcategoryByIdHandler(req, { params });
}

export async function PUT(req, { params }) {
  return SubcategoryController.updateSubcategoryHandler(req, { params });
}

export async function DELETE(req, { params }) {
  return SubcategoryController.deleteSubcategoryHandler(req, { params });
}
