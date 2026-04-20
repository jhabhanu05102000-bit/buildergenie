import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/projects/[id]/assign-manager - Assign a manager to a project
export async function POST(request, { params }) {
  try {
    const projectId = params.id;
    const { managerId } = await request.json();
    
    if (!managerId) {
      return NextResponse.json(
        { success: false, error: 'Manager ID is required' },
        { status: 400 }
      );
    }
    
    // Verify the manager exists
    const manager = await prisma.user.findUnique({
      where: { 
        id: managerId,
        userType: 'CONSULTANT'
      }
    });
    
    if (!manager) {
      return NextResponse.json(
        { success: false, error: 'Manager not found' },
        { status: 404 }
      );
    }
    
    // Update the project
    const project = await prisma.project.update({
      where: { id: projectId },
      data: { consultantId: managerId },
      include: {
        estimate: {
          include: {
            property: true,
            user: true
          }
        },
        consultant: true,
        contractor: true,
        admin: true
      }
    });
    
    return NextResponse.json({ 
      success: true, 
      project 
    });
  } catch (error) {
    console.error('Error assigning manager:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to assign manager' },
      { status: 500 }
    );
  }
}
