import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET /api/users/check - Check if user exists by phone number
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const phone = searchParams.get('phone');
    
    if (!phone) {
      return NextResponse.json(
        { success: false, error: 'Phone number is required' },
        { status: 400 }
      );
    }
    
    const user = await prisma.user.findUnique({
      where: { phone: phone },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        userType: true,
        profileImage: true,
        address: true,
        city: true,
        state: true,
        pincode: true,
        createdAt: true,
        updatedAt: true
      }
    });
    
    return NextResponse.json({ 
      success: true, 
      user: user || null 
    });
  } catch (error) {
    console.error('Error checking user:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to check user' },
      { status: 500 }
    );
  }
}
