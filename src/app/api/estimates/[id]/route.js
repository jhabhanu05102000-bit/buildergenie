import { NextResponse } from 'next/server';

// Import the centralized database utility
let prisma = null;

const getPrisma = async () => {
  if (!prisma) {
    // Dynamic import to prevent build-time execution
    const { default: prismaClient } = await import('@/lib/database');
    prisma = prismaClient;
  }
  return prisma;
};

// GET /api/estimates/[id] - Get a specific estimate
export async function GET(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'Estimate ID is required' }, { status: 400 });
    }

    const client = await getPrisma();
    const estimate = await client.estimate.findUnique({
      where: { id },
      include: {
        property: {
          include: {
            rooms: true
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            userType: true
          }
        },
        categories: {
          include: {
            category: true,
            services: {
              include: {
                room: true,
                subcategory: true,
                product: true,
                addons: {
                  include: {
                    addonProduct: true
                  }
                }
              }
            }
          }
        },
        configurations: true,
        attachments: true,
        comments: true,
        project: true
      }
    });

    if (!estimate) {
      return NextResponse.json({ error: 'Estimate not found' }, { status: 404 });
    }

    return NextResponse.json({ estimate });
  } catch (error) {
    console.error('Error fetching estimate:', error);
    return NextResponse.json({ error: 'Failed to fetch estimate' }, { status: 500 });
  }
}

// PUT /api/estimates/[id] - Update an estimate
export async function PUT(request, { params }) {
  try {
    const { id } = params;
    const body = await request.json();

    if (!id) {
      return NextResponse.json({ error: 'Estimate ID is required' }, { status: 400 });
    }

    const updateData = {};
    
    // Only allow specific fields to be updated
    if (body.totalAmount !== undefined) {
      updateData.totalAmount = parseFloat(body.totalAmount);
    }
    if (body.currency !== undefined) {
      updateData.currency = body.currency;
    }
    if (body.validUntil !== undefined) {
      updateData.validUntil = body.validUntil ? new Date(body.validUntil) : null;
    }
    if (body.notes !== undefined) {
      updateData.notes = body.notes;
    }
    if (body.status !== undefined) {
      updateData.status = body.status;
    }
    if (body.isConvertedToProject !== undefined) {
      updateData.isConvertedToProject = body.isConvertedToProject;
      if (body.isConvertedToProject) {
        updateData.convertedAt = new Date();
      }
    }

    const client = await getPrisma();
    const updatedEstimate = await client.estimate.update({
      where: { id },
      data: updateData,
      include: {
        property: {
          include: {
            rooms: true
          }
        },
        categories: {
          include: {
            services: {
              include: {
                room: true,
                subcategory: true,
                product: true,
                addons: true
              }
            }
          }
        },
        configurations: true
      }
    });

    return NextResponse.json({ 
      estimate: updatedEstimate,
      message: 'Estimate updated successfully'
    });
  } catch (error) {
    console.error('Error updating estimate:', error);
    return NextResponse.json({ error: 'Failed to update estimate' }, { status: 500 });
  }
}

// DELETE /api/estimates/[id] - Delete an estimate
export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'Estimate ID is required' }, { status: 400 });
    }

    const client = await getPrisma();
    await client.estimate.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Estimate deleted successfully' });
  } catch (error) {
    console.error('Error deleting estimate:', error);
    return NextResponse.json({ error: 'Failed to delete estimate' }, { status: 500 });
  }
}
