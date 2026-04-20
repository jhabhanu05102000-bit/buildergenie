import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Create new room
export async function POST(request) {
  try {
    const body = await request.json();
    const { propertyId, name, length, width, height } = body;

    if (!propertyId || !name) {
      return NextResponse.json(
        { success: false, error: 'Property ID and room name are required' },
        { status: 400 }
      );
    }

    const room = await prisma.room.create({
      data: {
        propertyId,
        name,
        length: parseFloat(length) || 0,
        width: parseFloat(width) || 0,
        height: parseFloat(height) || 0
      }
    });

    return NextResponse.json({
      success: true,
      room
    });

  } catch (error) {
    console.error('Error creating room:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create room', details: error.message },
      { status: 500 }
    );
  }
}

// Get all rooms (optional, for future use)
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const propertyId = searchParams.get('propertyId');

    if (!propertyId) {
      return NextResponse.json(
        { success: false, error: 'Property ID is required' },
        { status: 400 }
      );
    }

    const rooms = await prisma.room.findMany({
      where: { propertyId }
    });

    return NextResponse.json({
      success: true,
      rooms
    });

  } catch (error) {
    console.error('Error fetching rooms:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch rooms' },
      { status: 500 }
    );
  }
}

