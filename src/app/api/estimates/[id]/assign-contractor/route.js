import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request, { params }) {
  try {
    const estimateId = params.id;
    const { contractorId } = await request.json();

    console.log('Assigning contractor to estimate:', { estimateId, contractorId });

    if (!contractorId) {
      return NextResponse.json(
        { success: false, error: 'Contractor ID is required' },
        { status: 400 }
      );
    }

    // Verify estimate exists
    const estimate = await prisma.estimate.findUnique({
      where: { id: estimateId },
      include: {
        project: true,
        property: {
          select: {
            name: true
          }
        }
      }
    });

    if (!estimate) {
      return NextResponse.json(
        { success: false, error: 'Estimate not found' },
        { status: 404 }
      );
    }

    // Verify contractor exists and has correct role
    const contractor = await prisma.user.findUnique({
      where: { id: contractorId }
    });

    if (!contractor || contractor.userType !== 'CONTRACTOR') {
      return NextResponse.json(
        { success: false, error: 'Invalid contractor selected' },
        { status: 400 }
      );
    }

    // If estimate has a project, update the project's contractor
    if (estimate.project) {
      console.log('Updating existing project contractor...');
      
      // Get assigned manager from EstimateManager table
      const estimateManager = await prisma.estimateManager.findFirst({
        where: { estimateId: estimateId }
      });
      
      await prisma.project.update({
        where: { id: estimate.project.id },
        data: {
          contractorId: contractorId,
          consultantId: estimateManager?.managerId || estimate.project.consultantId // Add manager if not already set
        }
      });
    } else {
      // If estimate doesn't have a project yet, convert it to a project
      console.log('Creating new project for estimate...');
      const projectNumber = `PROJ-${new Date().getFullYear()}-${Math.floor(Math.random() * 1000000)}`;
      
      // Get an admin user to assign as project admin
      const adminUser = await prisma.user.findFirst({
        where: { userType: 'ADMIN' }
      });

      if (!adminUser) {
        return NextResponse.json(
          { success: false, error: 'No admin user found to create project' },
          { status: 500 }
        );
      }

      // Get assigned manager from EstimateManager table
      const estimateManager = await prisma.estimateManager.findFirst({
        where: { estimateId: estimateId }
      });

      // Create project title from estimate and property info
      const propertyName = estimate.property?.name || 'Property';
      const projectTitle = `${propertyName} - ${estimate.estimateNumber}`;
      
      await prisma.project.create({
        data: {
          projectNumber: projectNumber,
          title: projectTitle,
          description: `Project created from estimate ${estimate.estimateNumber}`,
          estimateId: estimateId,
          contractorId: contractorId,
          consultantId: estimateManager?.managerId || null, // Assign manager if exists
          adminId: adminUser.id,
          status: 'PENDING_APPROVAL',
          startDate: new Date(),
          totalAmount: parseFloat(estimate.totalAmount),
          advanceAmount: 0,
          advancePaid: false
        }
      });

      // Mark estimate as converted
      await prisma.estimate.update({
        where: { id: estimateId },
        data: {
          isConvertedToProject: true,
          convertedAt: new Date()
        }
      });
    }

    // Fetch updated estimate with project and contractor
    const updatedEstimate = await prisma.estimate.findUnique({
      where: { id: estimateId },
      include: {
        user: true,
        property: true,
        project: {
          include: {
            contractor: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true
              }
            }
          }
        },
        managers: {
          include: {
            manager: {
              select: {
                id: true,
                name: true,
                email: true,
                phone: true
              }
            }
          }
        }
      }
    });

    console.log('Contractor assigned successfully:', updatedEstimate.project?.contractor);

    return NextResponse.json({
      success: true,
      estimate: updatedEstimate,
      message: 'Contractor assigned successfully'
    });

  } catch (error) {
    console.error('Error assigning contractor to estimate:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { success: false, error: 'Failed to assign contractor', details: error.message },
      { status: 500 }
    );
  }
}
