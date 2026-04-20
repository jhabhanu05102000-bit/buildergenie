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

// GET /api/categories/[id]/subcategories - Get subcategories for a category
export async function GET(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'Category ID is required' }, { status: 400 });
    }

    const client = await getPrisma();
    
    // Fetch subcategories for the given category
    const subcategories = await client.subcategory.findMany({
      where: {
        categoryId: id,
      },
      orderBy: {
        name: 'asc',
      },
    });

    return NextResponse.json({ subcategories });
  } catch (error) {
    console.error('Error fetching subcategories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch subcategories', details: error.message },
      { status: 500 }
    );
  }
}

