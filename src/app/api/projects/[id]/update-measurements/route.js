import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// POST /api/projects/[id]/update-measurements - Update project measurements
export async function POST(request, { params }) {
  try {
    const projectId = params.id;
    const { measurements, notes, siteVisitDone, siteVisitDate } = await request.json();
    
    if (!measurements) {
      return NextResponse.json(
        { success: false, error: 'Measurements are required' },
        { status: 400 }
      );
    }
    
    // Update the project with measurements
    const updateData = {
      siteVisitDone: siteVisitDone || true,
      siteVisitDate: siteVisitDate || new Date().toISOString(),
      siteVisitNotes: notes || '',
      finalQuotationAmount: measurements.finalAmount ? parseFloat(measurements.finalAmount) : null
    };
    
    const project = await prisma.project.update({
      where: { id: projectId },
      data: updateData,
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
    
    // Create a project update record
    await prisma.projectUpdate.create({
      data: {
        projectId: projectId,
        updateType: 'SITE_VISIT',
        title: 'Site Visit Completed',
        description: notes || 'Site visit completed and measurements updated',
        createdBy: project.contractorId
      }
    });
    
    return NextResponse.json({ 
      success: true, 
      project 
    });
  } catch (error) {
    console.error('Error updating measurements:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update measurements' },
      { status: 500 }
    );
  }
}
