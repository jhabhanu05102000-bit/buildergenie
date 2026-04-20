import { NextResponse } from "next/server";

export async function GET() {
  try {
    // For now, return an empty array
    return NextResponse.json({ customers: [] });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch customers" },
      { status: 500 }
    );
  }
}
