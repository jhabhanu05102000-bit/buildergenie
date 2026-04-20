import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const dynamic = 'force-dynamic';

// GET /api/projects/manager - Get projects assigned to a manager
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const managerId = searchParams.get('managerId');
    
    if (!managerId) {
      return NextResponse.json(
        { success: false, error: 'Manager ID is required' },
        { status: 400 }
      );
    }
    
    const projects = await prisma.project.findMany({
      where: {
        consultantId: managerId
      },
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
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    return NextResponse.json({ 
      success: true, 
      projects 
    });
  } catch (error) {
    console.error('Error fetching manager projects:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch projects' },
      { status: 500 }
    );
  }
}
