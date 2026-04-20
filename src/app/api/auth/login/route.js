import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req) {
  try {
    let { identifier, password } = await req.json();
    identifier = identifier?.trim();
    password = password?.trim();

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Email/Phone and Password are required" },
        { status: 400 }
      );
    }

    // Determine if identifier is email or phone
    const isEmail = identifier.includes('@');
    const normalizedIdentifier = isEmail ? identifier.toLowerCase() : identifier;
    const phoneIdentifier = !isEmail ? identifier.replace(/\D/g, "").slice(-10) : undefined;

    const query = isEmail 
      ? { email: normalizedIdentifier } 
      : { phone: phoneIdentifier };


    // Find user
    const user = await prisma.user.findUnique({
      where: query
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Verify Password
    if (user.password !== password) {
      return NextResponse.json(
        { error: "Invalid password" },
        { status: 401 }
      );
    }

    // OTP is no longer required for basic login
    
    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        userType: user.userType
      }
    });

  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
