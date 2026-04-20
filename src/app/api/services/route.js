import { NextResponse } from "next/server";
import * as ServiceController from "@/backend/controllers/serviceController";

export async function GET(req) {
  return ServiceController.getServicesHandler(req);
}

export async function POST(req) {
  return ServiceController.createServiceHandler(req);
}

export async function PUT(req) {
  return ServiceController.updateServiceHandler(req);
}

export async function DELETE(req) {
  return ServiceController.deleteServiceHandler(req);
}
