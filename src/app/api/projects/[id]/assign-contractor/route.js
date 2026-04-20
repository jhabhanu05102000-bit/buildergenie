import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/projects/[id]/assign-contractor - Assign a contractor to a project
export async function POST(request, { params }) {
  try {
    const projectId = params.id;
    const { contractorId } = await request.json();
    
    if (!contractorId) {
      return NextResponse.json(
        { success: false, error: 'Contractor ID is required' },
        { status: 400 }
      );
    }
    
    // Verify the contractor exists
    const contractor = await prisma.user.findUnique({
      where: { 
        id: contractorId,
        userType: 'CONTRACTOR'
      }
    });
    
    if (!contractor) {
      return NextResponse.json(
        { success: false, error: 'Contractor not found' },
        { status: 404 }
      );
    }
    
    // Update the project
    const project = await prisma.project.update({
      where: { id: projectId },
      data: { contractorId: contractorId },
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
    console.error('Error assigning contractor:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to assign contractor' },
      { status: 500 }
    );
  }
}
