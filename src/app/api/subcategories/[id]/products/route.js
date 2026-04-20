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

// GET /api/subcategories/[id]/products - Get products for a subcategory
export async function GET(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'Subcategory ID is required' }, { status: 400 });
    }

    const client = await getPrisma();
    
    // Fetch products for the given subcategory
    const products = await client.product.findMany({
      where: {
        subcategoryId: id,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json({ products });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json(
      { error: 'Failed to fetch products', details: error.message },
      { status: 500 }
    );
  }
}

