import { NextResponse } from "next/server";
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET() {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        userType: true,
        address: true,
        city: true,
        state: true,
        pincode: true,
        createdAt: true,
        updatedAt: true,
        status: true
      },
      orderBy: { createdAt: "desc" }
    });
    return NextResponse.json({ users }, { status: 200 });
  } catch (error) {
    console.error("GET /api/users error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    console.log("POST /api/users called");
    const body = await req.json();
    console.log("Request body:", body);

    const { name, email, phone, userType, password, address, city, state, pincode } = body;

    if (!phone) {
      return NextResponse.json({ error: "Phone is required" }, { status: 400 });
    }

    // Normalize phone number
    const normalizedPhone = phone.replace(/\D/g, "").slice(-10);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: normalizedPhone,
        userType: userType ? userType.toUpperCase() : 'CUSTOMER',
        password,
        address,
        city,
        state,
        pincode,
      },
    });

    console.log('User created successfully:', user);
    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    console.error("POST /api/users error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(req) {
  try {
    const body = await req.json();
    const { id, name, email, phone, userType, password, address, city, state, pincode, status } = body;

    if (!id) {
      return NextResponse.json({ error: "User ID is required" }, { status: 400 });
    }

    // Normalize phone number if provided
    const normalizedPhone = phone ? phone.replace(/\D/g, "").slice(-10) : undefined;

    const updateData = {
      name,
      email,
      phone: normalizedPhone,
      userType: userType ? userType.toUpperCase() : undefined,
      address,
      city,
      state,
      pincode,
      status,
      updatedAt: new Date(),
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => 
      updateData[key] === undefined && delete updateData[key]
    );

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ user }, { status: 200 });
  } catch (error) {
    console.error("PUT /api/users error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "User ID is required" },
        { status: 400 }
      );
    }
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ message: "User deleted successfully" }, { status: 200 });
  } catch (error) {
    console.error("DELETE /api/users error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}