import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/estimates/[id]/assign-manager - Assign a manager to an estimate
export async function POST(request, { params }) {
  try {
    const estimateId = params.id;
    const { managerId } = await request.json();

    if (!managerId) {
      return NextResponse.json(
        { success: false, error: 'Manager ID is required' },
        { status: 400 }
      );
    }

    // Verify the estimate exists
    const estimate = await prisma.estimate.findUnique({
      where: { id: estimateId },
      include: {
        user: true,
        property: true
      }
    });

    if (!estimate) {
      return NextResponse.json(
        { success: false, error: 'Estimate not found' },
        { status: 404 }
      );
    }

    // Verify the manager exists and is a CONSULTANT
    const manager = await prisma.user.findUnique({
      where: { id: managerId }
    });

    if (!manager || manager.userType !== 'CONSULTANT') {
      return NextResponse.json(
        { success: false, error: 'Invalid manager selected' },
        { status: 400 }
      );
    }

    console.log('About to delete existing assignments for estimate:', estimateId);
    
    // Remove any existing manager assignments for this estimate
    await prisma.estimateManager.deleteMany({
      where: { estimateId: estimateId }
    });

    console.log('Deleted existing assignments. Now creating new assignment...');
    
    // Get an admin user ID (we'll use the first admin user found)
    const adminUser = await prisma.user.findFirst({
      where: { userType: 'ADMIN' }
    });

    if (!adminUser) {
      return NextResponse.json(
        { success: false, error: 'No admin user found to assign ownership' },
        { status: 500 }
      );
    }

    console.log('Data to create:', { estimateId, managerId, assignedBy: adminUser.id });

    // Create new manager assignment
    const assignment = await prisma.estimateManager.create({
      data: {
        estimateId: estimateId,
        managerId: managerId,
        assignedBy: adminUser.id // Use actual admin user ID
      },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            userType: true
          }
        }
      }
    });

    console.log(`Manager ${managerId} assigned to estimate ${estimateId}:`, assignment);

    // Get the updated estimate with manager information
    const updatedEstimate = await prisma.estimate.findUnique({
      where: { id: estimateId },
      include: {
        user: true,
        property: true,
        managers: {
          include: {
            manager: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                userType: true
              }
            }
          }
        }
      }
    });

    return NextResponse.json({
      success: true,
      estimate: updatedEstimate,
      message: 'Manager assigned successfully'
    });

  } catch (error) {
    console.error('Error assigning manager to estimate:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { success: false, error: 'Failed to assign manager', details: error.message },
      { status: 500 }
    );
  }
}
