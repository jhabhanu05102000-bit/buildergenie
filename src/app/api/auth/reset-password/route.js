import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req) {
  try {
    let { identifier, password, otp } = await req.json();
    
    // Standardize inputs
    identifier = identifier?.trim();
    password = password?.trim();
    otp = otp?.trim();

    if (!identifier || !password || !otp) {

      return NextResponse.json(
        { error: "Identifier, Password and OTP are required" },
        { status: 400 }
      );
    }

    // Verify OTP
    if (otp !== "123456") {
      return NextResponse.json(
        { error: "Invalid Verification OTP" },
        { status: 401 }
      );
    }

    // Determine if identifier is email or phone
    const isEmail = identifier.includes('@');
    const normalizedIdentifier = isEmail ? identifier.toLowerCase() : identifier;
    const phoneIdentifier = !isEmail ? identifier.replace(/\D/g, "").slice(-10) : undefined;

    // Find user
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          ...(isEmail ? [{ email: normalizedIdentifier }] : []),
          ...(!isEmail ? [{ phone: phoneIdentifier }] : [])
        ]
      }
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    // Update password
    await prisma.user.update({
      where: { id: user.id },
      data: { password } // In real app, hash this!
    });

    return NextResponse.json({
      success: true,
      message: "Password reset successfully"
    });

  } catch (error) {
    console.error("Reset Password Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
