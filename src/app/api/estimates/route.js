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

// GET /api/estimates - Get all estimates for a user or property, or all estimates for admin
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const propertyId = searchParams.get('propertyId');
    const adminAccess = searchParams.get('adminAccess'); // New parameter for admin access

    // If no parameters provided and not admin access, return error
    if (!userId && !propertyId && !adminAccess) {
      return NextResponse.json({ error: 'User ID, Property ID, or admin access is required' }, { status: 400 });
    }

    const where = {};
    if (userId) where.userId = userId;
    if (propertyId) where.propertyId = propertyId;
    // If adminAccess is true, where remains empty to fetch all estimates

    const client = await getPrisma();
    const estimates = await client.estimate.findMany({
      where,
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
        configurations: true,
        attachments: true,
        comments: true,
        project: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ estimates });
  } catch (error) {
    console.error('Error fetching estimates:', error);
    return NextResponse.json({ error: 'Failed to fetch estimates' }, { status: 500 });
  }
}

// POST /api/estimates - Create a new estimate
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      propertyId, 
      userId, 
      totalAmount, 
      currency, 
      validUntil, 
      notes,
      categories,
      configurations 
    } = body;

    console.log('Creating estimate with data:', { propertyId, userId, totalAmount, categories });

    if (!propertyId || !userId) {
      return NextResponse.json({ 
        error: 'Property ID and User ID are required' 
      }, { status: 400 });
    }

    // Verify property and user exist
    const client = await getPrisma();
    const property = await client.property.findUnique({
      where: { id: propertyId },
      include: { rooms: true }
    });

    if (!property) {
      return NextResponse.json({ error: 'Property not found' }, { status: 404 });
    }

    const user = await client.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Generate estimate number
    const estimateNumber = `EST-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

    // Create estimate
    const estimate = await client.estimate.create({
      data: {
        propertyId,
        userId,
        estimateNumber,
        totalAmount: parseFloat(totalAmount) || 0,
        currency: currency || 'INR',
        validUntil: validUntil ? new Date(validUntil) : null,
        notes
      }
    });

    console.log('Estimate created:', estimate.id);

    // Create estimate categories and services
    if (categories && Array.isArray(categories)) {
      for (const category of categories) {
        console.log('Processing category:', category.categoryName);
        
        const estimateCategory = await client.estimateCategory.create({
          data: {
            estimateId: estimate.id,
            categoryId: category.categoryId,
            categoryName: category.categoryName,
            totalArea: category.totalArea ? parseFloat(category.totalArea) : null,
            areaUnit: category.areaUnit || 'sqft'
          }
        });

        console.log('Estimate category created:', estimateCategory.id);

        // Create services for this category
        if (category.services && Array.isArray(category.services)) {
          for (const service of category.services) {
            console.log('Processing service:', service.productName);
            
            // Find or create room based on roomKey
            let room = property.rooms.find(r => r.roomKey === service.roomId);
            
            if (!room) {
              // Create room if it doesn't exist
              room = await client.room.create({
                data: {
                  propertyId: property.id,
                  roomKey: service.roomId,
                  roomName: service.roomId.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()),
                  roomType: service.roomId.includes('kitchen') ? 'kitchen' : 
                           service.roomId.includes('living') ? 'living' : 'bedroom',
                  roomOrder: property.rooms.length + 1
                }
              });
              console.log('Room created:', room.id);
            }

            await client.estimateService.create({
              data: {
                estimateCategoryId: estimateCategory.id,
                roomId: room.id, // Use the actual room ID, not roomKey
                subcategoryId: service.subcategoryId,
                subcategoryName: service.subcategoryName,
                productId: service.productId || null,
                productName: service.productName,
                productDescription: service.productDescription,
                productImageUrl: service.productImageUrl,
                modelId: service.modelId || null,
                sizeId: service.sizeId,
                sizeName: service.sizeName,
                width: service.width ? parseFloat(service.width) : null,
                height: service.height ? parseFloat(service.height) : null,
                thickness: service.thickness ? parseFloat(service.thickness) : null,
                area: parseFloat(service.area) || 0,
                areaUnit: service.areaUnit || 'sqft',
                unitPrice: parseFloat(service.unitPrice) || 0,
                quantity: parseInt(service.quantity) || 1,
                totalPrice: parseFloat(service.totalPrice) || 0,
                customNotes: service.customNotes || ''
              }
            });
            
            console.log('Estimate service created for room:', room.id);
          }
        }
      }
    }

    // Create configurations
    if (configurations && Array.isArray(configurations)) {
      for (const config of configurations) {
        await client.estimateConfiguration.create({
          data: {
            estimateId: estimate.id,
            roomId: config.roomId,
            categoryId: config.categoryId,
            wardrobeLengthType: config.wardrobeLengthType,
            tvUnitLengthType: config.tvUnitLengthType,
            kitchenType: config.kitchenType,
            wallSurface: config.wallSurface,
            doorCount: config.doorCount ? parseInt(config.doorCount) : 1,
            bathroomArea: config.bathroomArea ? parseFloat(config.bathroomArea) : null,
            bathroomAreaUnit: config.bathroomAreaUnit || 'sqft'
          }
        });
      }
    }

    // Fetch complete estimate
    const completeEstimate = await client.estimate.findUnique({
      where: { id: estimate.id },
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
      estimate: completeEstimate,
      message: 'Estimate created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating estimate:', error);
    console.error('Error details:', {
      message: error.message,
      code: error.code,
      meta: error.meta,
      stack: error.stack
    });
    
    // Return more specific error messages
    if (error.code === 'P2002') {
      return NextResponse.json({ error: 'Estimate number already exists' }, { status: 400 });
    } else if (error.code === 'P2003') {
      return NextResponse.json({ error: 'Foreign key constraint failed - check property and user IDs' }, { status: 400 });
    } else if (error.code === 'P2025') {
      return NextResponse.json({ error: 'Record not found' }, { status: 404 });
    }
    
    return NextResponse.json({ 
      error: 'Failed to create estimate',
      details: error.message 
    }, { status: 500 });
  }
}

// PUT /api/estimates/[id] - Update an estimate
export async function PUT(request) {
  try {
    const body = await request.json();
    const { 
      id, 
      totalAmount, 
      currency, 
      validUntil, 
      notes,
      isConvertedToProject 
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Estimate ID is required' }, { status: 400 });
    }

    const updateData = {
      totalAmount: totalAmount ? parseFloat(totalAmount) : undefined,
      currency,
      validUntil: validUntil ? new Date(validUntil) : undefined,
      notes
    };

    if (isConvertedToProject !== undefined) {
      updateData.isConvertedToProject = isConvertedToProject;
      if (isConvertedToProject) {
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
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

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
