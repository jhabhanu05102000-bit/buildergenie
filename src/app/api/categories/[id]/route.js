import { NextResponse } from 'next/server';
import * as CategoryController from '@/backend/controllers/categoryController';

export async function GET(req, { params }) {
  return CategoryController.getCategoryByIdHandler(req, { params });
}

export async function PUT(req, { params }) {
  return CategoryController.updateCategoryHandler(req, { params });
}

export async function DELETE(req, { params }) {
  return CategoryController.deleteCategoryHandler(req, { params });
} 