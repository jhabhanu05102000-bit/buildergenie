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

// GET /api/properties - Get all properties for a user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    const client = await getPrisma();
    const properties = await client.property.findMany({
      where: { userId },
      include: {
        rooms: true,
        estimates: {
          include: {
            project: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ properties });
  } catch (error) {
    console.error('Error fetching properties:', error);
    return NextResponse.json({ error: 'Failed to fetch properties' }, { status: 500 });
  }
}

// POST /api/properties - Create a new property
export async function POST(request) {
  try {
    const body = await request.json();
    const { userId, name, address, totalArea, areaUnit, bhkCount, propertyType } = body;

    // Debug: Log the received data
    console.log('Property creation request body:', body);
    console.log('User ID received:', userId);
    console.log('User ID type:', typeof userId);

    if (!userId || !name || !totalArea || !bhkCount) {
      console.log('Missing required fields:', { userId, name, totalArea, bhkCount });
      return NextResponse.json({ 
        error: 'User ID, name, total area, and BHK count are required' 
      }, { status: 400 });
    }

    // Get database client
    const client = await getPrisma();

    // Verify user exists before creating property
    try {
      const user = await client.user.findUnique({
        where: { id: userId }
      });
      
      if (!user) {
        console.log('User not found with ID:', userId);
        return NextResponse.json({ 
          error: 'User not found' 
        }, { status: 404 });
      }
      
      console.log('User found:', { id: user.id, name: user.name });
    } catch (userError) {
      console.error('Error checking user:', userError);
      return NextResponse.json({ 
        error: 'Error verifying user' 
      }, { status: 500 });
    }

    // Create property
    const property = await client.property.create({
      data: {
        userId,
        name,
        address,
        totalArea: parseFloat(totalArea),
        areaUnit: areaUnit || 'sqft',
        bhkCount: parseInt(bhkCount),
        propertyType
      },
      include: {
        rooms: true
      }
    });

    // Generate default rooms based on BHK count
    const defaultRooms = [];
    
    // Add bedrooms
    for (let i = 1; i <= bhkCount; i++) {
      defaultRooms.push({
        propertyId: property.id,
        roomKey: `room_${i}`,
        roomName: `Room ${i}`,
        roomType: 'bedroom',
        roomOrder: i
      });
    }

    // Add common areas
    defaultRooms.push({
      propertyId: property.id,
      roomKey: 'living_area',
      roomName: 'Living Area',
      roomType: 'living',
      roomOrder: bhkCount + 1
    });

    defaultRooms.push({
      propertyId: property.id,
      roomKey: 'kitchen',
      roomName: 'Kitchen',
      roomType: 'kitchen',
      roomOrder: bhkCount + 2
    });

    // Create rooms
    await client.room.createMany({
      data: defaultRooms
    });

    // Fetch property with rooms
    const propertyWithRooms = await client.property.findUnique({
      where: { id: property.id },
      include: {
        rooms: {
          orderBy: { roomOrder: 'asc' }
        }
      }
    });

    return NextResponse.json({ 
      property: propertyWithRooms,
      message: 'Property created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating property:', error);
    return NextResponse.json({ error: 'Failed to create property' }, { status: 500 });
  }
}

// PUT /api/properties/[id] - Update a property
export async function PUT(request) {
  try {
    const body = await request.json();
    const { id, name, address, totalArea, areaUnit, bhkCount, propertyType } = body;

    if (!id) {
      return NextResponse.json({ error: 'Property ID is required' }, { status: 400 });
    }

    const client = await getPrisma();
    const updatedProperty = await client.property.update({
      where: { id },
      data: {
        name,
        address,
        totalArea: totalArea ? parseFloat(totalArea) : undefined,
        areaUnit,
        bhkCount: bhkCount ? parseInt(bhkCount) : undefined,
        propertyType
      },
      include: {
        rooms: {
          orderBy: { roomOrder: 'asc' }
        }
      }
    });

    return NextResponse.json({ 
      property: updatedProperty,
      message: 'Property updated successfully'
    });
  } catch (error) {
    console.error('Error updating property:', error);
    return NextResponse.json({ error: 'Failed to update property' }, { status: 500 });
  }
}

// DELETE /api/properties/[id] - Delete a property
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Property ID is required' }, { status: 400 });
    }

    const client = await getPrisma();
    await client.property.delete({
      where: { id }
    });

    return NextResponse.json({ message: 'Property deleted successfully' });
  } catch (error) {
    console.error('Error deleting property:', error);
    return NextResponse.json({ error: 'Failed to delete property' }, { status: 500 });
  }
}
