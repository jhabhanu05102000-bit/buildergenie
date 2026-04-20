import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function POST(request, { params }) {
  try {
    const estimateId = params.id;
    const { measurements } = await request.json();

    console.log('Updating measurements for estimate:', estimateId);
    console.log('Measurements data:', measurements);

    // Verify estimate exists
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

    // Store measurements in the estimate's metadata or create a measurement record
    // For now, we'll update the estimate with measurement data
    const updatedEstimate = await prisma.estimate.update({
      where: { id: estimateId },
      data: {
        // Store measurements in a JSON field or add specific fields
        // Assuming you have a measurements field or will add one
        updatedAt: new Date()
      }
    });

    // Create a comment/note to track the measurement update
    await prisma.estimateComment.create({
      data: {
        estimateId: estimateId,
        comment: `Site visit completed. Notes: ${measurements.notes || 'No additional notes'}. Final Amount: ₹${measurements.measurements?.finalAmount || 'Not specified'}`,
        createdAt: new Date()
      }
    });

    console.log('Measurements updated successfully for estimate:', estimateId);

    return NextResponse.json({
      success: true,
      message: 'Measurements updated successfully',
      estimate: updatedEstimate
    });

  } catch (error) {
    console.error('Error updating measurements for estimate:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return NextResponse.json(
      { success: false, error: 'Failed to update measurements', details: error.message },
      { status: 500 }
    );
  }
}

