import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function POST(req) {
  try {
    let { name, email, phone, password, userType, otp } = await req.json();

    // Standardize inputs
    name = name?.trim();
    email = email?.trim()?.toLowerCase();
    phone = phone?.trim();
    password = password?.trim();

    if (!name || !phone || !password || !otp) {
      return NextResponse.json(
        { error: "Name, Phone, Password and OTP are required" },
        { status: 400 }
      );
    }

    // Verify fixed OTP
    if (otp !== "123456") {
      return NextResponse.json(
        { error: "Invalid Verification OTP" },
        { status: 400 }
      );
    }

    const normalizedPhone = phone.replace(/\D/g, "").slice(-10);

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { phone: normalizedPhone },
          ...(email ? [{ email }] : [])
        ]
      }
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User with this phone or email already exists" },
        { status: 409 }
      );
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email: email || null,
        phone: normalizedPhone,
        password, // In real app, hash this!
        userType: userType || "CUSTOMER"
      }
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        userType: user.userType
      }
    }, { status: 201 });

  } catch (error) {
    console.error("Registration Error:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
