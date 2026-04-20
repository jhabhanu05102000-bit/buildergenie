import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/estimates/[id]/convert-to-project - Convert an estimate to a project
export async function POST(request, { params }) {
  try {
    const estimateId = params.id;
    
    // Get the estimate
    const estimate = await prisma.estimate.findUnique({
      where: { id: estimateId },
      include: {
        property: true,
        user: true
      }
    });
    
    if (!estimate) {
      return NextResponse.json(
        { success: false, error: 'Estimate not found' },
        { status: 404 }
      );
    }
    
    if (estimate.isConvertedToProject) {
      return NextResponse.json(
        { success: false, error: 'Estimate already converted to project' },
        { status: 400 }
      );
    }
    
    // Generate project number
    const projectCount = await prisma.project.count();
    const projectNumber = `PRJ-${String(projectCount + 1).padStart(4, '0')}`;
    
    // Create the project
    const project = await prisma.project.create({
      data: {
        estimateId: estimateId,
        projectNumber: projectNumber,
        title: `${estimate.property?.name || 'Project'} - ${estimate.estimateNumber}`,
        description: `Project created from estimate ${estimate.estimateNumber}`,
        totalAmount: estimate.totalAmount,
        adminId: estimate.userId, // For now, assign the client as admin
        status: 'PENDING_APPROVAL'
      },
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
    
    // Update the estimate to mark it as converted
    await prisma.estimate.update({
      where: { id: estimateId },
      data: { isConvertedToProject: true }
    });
    
    return NextResponse.json({ 
      success: true, 
      project 
    });
  } catch (error) {
    console.error('Error converting estimate to project:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to convert estimate to project' },
      { status: 500 }
    );
  }
}
