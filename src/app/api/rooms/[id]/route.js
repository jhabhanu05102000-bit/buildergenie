import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Update room
export async function PUT(request, { params }) {
  try {
    const roomId = params.id;
    const body = await request.json();
    const { name, length, width, height } = body;

    const room = await prisma.room.update({
      where: { id: roomId },
      data: {
        ...(name && { name }),
        ...(length !== undefined && { length: parseFloat(length) }),
        ...(width !== undefined && { width: parseFloat(width) }),
        ...(height !== undefined && { height: parseFloat(height) })
      }
    });

    return NextResponse.json({
      success: true,
      room
    });

  } catch (error) {
    console.error('Error updating room:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update room', details: error.message },
      { status: 500 }
    );
  }
}

// Delete room
export async function DELETE(request, { params }) {
  try {
    const roomId = params.id;

    await prisma.room.delete({
      where: { id: roomId }
    });

    return NextResponse.json({
      success: true,
      message: 'Room deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting room:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete room', details: error.message },
      { status: 500 }
    );
  }
}

