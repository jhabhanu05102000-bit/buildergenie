import { NextResponse } from "next/server";

export async function GET() {
  try {
    // For now, return an empty array
    return NextResponse.json({ bookings: [] });
  } catch (error) {
    return NextResponse.json(
      { error: "Failed to fetch bookings" },
      { status: 500 }
    );
  }
}
