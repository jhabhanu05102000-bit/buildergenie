import { NextResponse } from "next/server";
import { getCategoriesWithSubcategoriesAndProductsHandler } from "@/backend/controllers/categoryController";

export const dynamic = "force-dynamic";

export async function GET(req) {
  return getCategoriesWithSubcategoriesAndProductsHandler(req);
}
