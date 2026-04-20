import { NextResponse } from "next/server";
import * as ServiceController from "@/backend/controllers/serviceController";

export async function GET(req, { params }) {
  return ServiceController.getServiceByIdHandler(req, params);
}

export async function PUT(req, { params }) {
  return ServiceController.updateServiceByIdHandler(req, params);
}

export async function DELETE(req, { params }) {
  return ServiceController.deleteServiceByIdHandler(req, params);
} 