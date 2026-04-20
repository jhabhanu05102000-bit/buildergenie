import { NextResponse } from "next/server";
import * as ProductController from "@/backend/controllers/productController";

export async function GET(req, { params }) {
  return ProductController.getProductByIdHandler(req, { params });
}

export async function PUT(req, { params }) {
  return ProductController.updateProductHandler(req, { params });
}

export async function DELETE(req, { params }) {
  return ProductController.deleteProductHandler(req, { params });
} 