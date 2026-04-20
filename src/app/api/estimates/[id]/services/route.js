import { NextResponse } from 'next/server';

// Import the centralized database utility
let prisma = null;

const getPrisma = async () => {
  if (!prisma) {
    const { default: prismaClient } = await import('@/lib/database');
    prisma = prismaClient;
  }
  return prisma;
};

// Force dynamic rendering
export const dynamic = 'force-dynamic';

// POST /api/estimates/[id]/services - Add a new service to an estimate
export async function POST(request, { params }) {
  try {
    const { id: estimateId } = params;
    const data = await request.json();

    if (!estimateId) {
      return NextResponse.json({ error: 'Estimate ID is required' }, { status: 400 });
    }

    const {
      categoryId,
      roomId,
      subcategoryId,
      productId,
      sizeId,
      sizeName,
      quantity,
      area,
      areaUnit,
      unitPrice,
      totalPrice,
    } = data;

    // Validate required fields
    if (!categoryId || !subcategoryId || !productId) {
      return NextResponse.json(
        { error: 'Category ID, Subcategory ID, and Product ID are required' },
        { status: 400 }
      );
    }

    const client = await getPrisma();

    // Fetch subcategory and product details
    const subcategory = await client.subcategory.findUnique({
      where: { id: subcategoryId },
    });

    const product = await client.product.findUnique({
      where: { id: productId },
    });

    if (!subcategory || !product) {
      return NextResponse.json(
        { error: 'Subcategory or Product not found' },
        { status: 404 }
      );
    }

    // Check if estimate category exists, if not create it
    let estimateCategory = await client.estimateCategory.findFirst({
      where: {
        estimateId: estimateId,
        categoryId: categoryId,
      },
    });

    if (!estimateCategory) {
      estimateCategory = await client.estimateCategory.create({
        data: {
          estimateId: estimateId,
          categoryId: categoryId,
        },
      });
    }

    // Create the new service
    const newService = await client.estimateService.create({
      data: {
        estimateCategoryId: estimateCategory.id,
        roomId: roomId || null,
        subcategoryId: subcategoryId,
        subcategoryName: subcategory.name,
        productId: productId,
        productName: product.name,
        productDescription: product.description || null,
        productImageUrl: product.imageUrl || null,
        sizeId: sizeId || null,
        sizeName: sizeName || null,
        area: area || 0,
        areaUnit: areaUnit || 'sqft',
        unitPrice: unitPrice || product.labourCost || 0,
        quantity: quantity || 1,
        totalPrice: totalPrice || (unitPrice || product.labourCost || 0) * (quantity || 1),
      },
      include: {
        subcategory: true,
        product: true,
        room: true,
      },
    });

    // Update estimate total amount
    const allServices = await client.estimateService.findMany({
      where: {
        estimateCategory: {
          estimateId: estimateId,
        },
      },
    });

    const newTotalAmount = allServices.reduce(
      (sum, service) => sum + parseFloat(service.totalPrice),
      0
    );

    await client.estimate.update({
      where: { id: estimateId },
      data: {
        totalAmount: newTotalAmount,
        updatedAt: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      service: newService,
      newTotalAmount,
    });
  } catch (error) {
    console.error('Error adding service to estimate:', error);
    return NextResponse.json(
      { error: 'Failed to add service', details: error.message },
      { status: 500 }
    );
  }
}

