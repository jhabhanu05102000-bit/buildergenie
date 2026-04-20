import { NextResponse } from "next/server";
import * as AddonController from "@/backend/controllers/addonController";

export async function GET(req) {
  return AddonController.getAddonsHandler(req);
}

export async function POST(req) {
  return AddonController.createAddonHandler(req);
}

export async function PUT(req) {
  return AddonController.updateAddonHandler(req);
}

export async function DELETE(req) {
  return AddonController.deleteAddonHandler(req);
} 