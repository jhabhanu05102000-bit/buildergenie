import { NextResponse } from "next/server";
import * as AddonModel from "../models/addonModel";

export async function getAddonsHandler(req) {
  try {
    const { searchParams } = new URL(req.url);
    const categoryId = searchParams.get("category_id");

    let addons;
    if (categoryId) {
      addons = await AddonModel.getAddonsByCategory(categoryId);
    } else {
      addons = await AddonModel.getAllAddons();
    }

    return NextResponse.json(addons);
  } catch (error) {
    console.error("Error in getAddonsHandler:", error);
    return NextResponse.json(
      { error: "Failed to fetch addons" },
      { status: 500 }
    );
  }
}

export async function createAddonHandler(req) {
  try {
    const data = await req.json();
    const addon = await AddonModel.createAddon(data);
    return NextResponse.json(addon);
  } catch (error) {
    console.error("Error in createAddonHandler:", error);
    return NextResponse.json(
      { error: "Failed to create addon" },
      { status: 500 }
    );
  }
}

export async function updateAddonHandler(req) {
  try {
    const data = await req.json();
    const { id } = data;
    
    if (!id) {
      return NextResponse.json(
        { error: "Addon ID is required" },
        { status: 400 }
      );
    }

    const addon = await AddonModel.updateAddon(id, data);
    return NextResponse.json(addon);
  } catch (error) {
    console.error("Error in updateAddonHandler:", error);
    return NextResponse.json(
      { error: "Failed to update addon" },
      { status: 500 }
    );
  }
}

export async function deleteAddonHandler(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { error: "Addon ID is required" },
        { status: 400 }
      );
    }

    await AddonModel.deleteAddon(id);
    return NextResponse.json({ message: "Addon deleted successfully" });
  } catch (error) {
    console.error("Error in deleteAddonHandler:", error);
    return NextResponse.json(
      { error: "Failed to delete addon" },
      { status: 500 }
    );
  }
} 