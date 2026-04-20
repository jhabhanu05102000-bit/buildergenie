import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Update estimate service quantity or size
export async function PUT(request, { params }) {
  try {
    const { id: estimateId, serviceId } = params;
    const body = await request.json();
    const { quantity, sizeId, sizeName, area } = body;

    // Build update data object
    const updateData = {};
    
    if (quantity !== undefined) {
      updateData.quantity = parseInt(quantity) || 0;
    }
    
    if (sizeId !== undefined) {
      updateData.sizeId = sizeId || null;
    }
    
    if (sizeName !== undefined) {
      updateData.sizeName = sizeName || null;
    }
    
    if (area !== undefined) {
      updateData.area = parseFloat(area) || 0;
    }

    // Update the service
    const service = await prisma.estimateService.update({
      where: { id: serviceId },
      data: updateData
    });

    // Recalculate estimate total
    const allServices = await prisma.estimateService.findMany({
      where: { 
        estimateCategory: {
          estimateId: estimateId
        }
      }
    });

    const newTotal = allServices.reduce((sum, svc) => {
      return sum + (parseFloat(svc.unitPrice) * parseInt(svc.quantity));
    }, 0);

    // Update estimate total
    await prisma.estimate.update({
      where: { id: estimateId },
      data: { totalAmount: newTotal }
    });

    return NextResponse.json({
      success: true,
      service,
      newTotal
    });

  } catch (error) {
    console.error('Error updating service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update service', details: error.message },
      { status: 500 }
    );
  }
}

// Delete estimate service
export async function DELETE(request, { params }) {
  try {
    const { id: estimateId, serviceId } = params;

    // Delete the service
    await prisma.estimateService.delete({
      where: { id: serviceId }
    });

    // Recalculate estimate total
    const allServices = await prisma.estimateService.findMany({
      where: { estimateId }
    });

    const newTotal = allServices.reduce((sum, svc) => {
      return sum + (svc.unitPrice * svc.quantity);
    }, 0);

    // Update estimate total
    await prisma.estimate.update({
      where: { id: estimateId },
      data: { totalAmount: newTotal }
    });

    return NextResponse.json({
      success: true,
      message: 'Service deleted successfully',
      newTotal
    });

  } catch (error) {
    console.error('Error deleting service:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete service', details: error.message },
      { status: 500 }
    );
  }
}

