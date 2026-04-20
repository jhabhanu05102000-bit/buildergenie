import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// GET /api/chat/[id]/access - Check if user has access to project chat
export async function GET(request, { params }) {
  try {
    const projectId = params.id;
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    
    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'User ID is required' },
        { status: 400 }
      );
    }
    
    // Get project details to verify access
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        estimate: {
          include: {
            user: true
          }
        },
        consultant: true,
        contractor: true,
        admin: true
      }
    });
    
    if (!project) {
      console.error(`Project not found: ${projectId}`);
      
      // Check if it's an estimate ID instead
      const estimate = await prisma.estimate.findUnique({
        where: { id: projectId },
        include: {
          user: true,
          property: true,
          managers: {
            include: {
              manager: true
            }
          },
          project: {
            include: {
              contractor: true
            }
          }
        }
      });
      
      if (estimate) {
        // For estimates that haven't been converted to projects yet
        const assignedManager = estimate.managers[0]?.manager || null;
        const assignedContractor = estimate.project?.contractor || null;
        
        const hasAccess = 
          userId === estimate.userId || // Client
          (assignedManager && userId === assignedManager.id) || // Assigned manager
          (assignedContractor && userId === assignedContractor.id); // Assigned contractor
        
        return NextResponse.json({ 
          success: true, 
          hasAccess,
          project: {
            id: projectId,
            title: `Estimate Chat - ${estimate.estimateNumber}`,
            participants: {
              client: estimate.user,
              manager: assignedManager,
              contractor: assignedContractor,
              admin: estimate.user
            }
          }
        });
      }
      
      return NextResponse.json(
        { success: false, error: 'Project or estimate not found' },
        { status: 404 }
      );
    }
    
    // Check if user has access to this project chat
    const hasAccess = 
      userId === project.estimate.userId || // Client
      userId === project.consultantId ||    // Manager
      userId === project.contractorId ||     // Contractor
      userId === project.adminId ||         // Admin
      project.adminId === userId;           // Admin access
    
    return NextResponse.json({ 
      success: true, 
      hasAccess,
      project: {
        id: project.id,
        title: project.title,
        participants: {
          client: project.estimate.user,
          manager: project.consultant,
          contractor: project.contractor,
          admin: project.admin
        }
      }
    });
  } catch (error) {
    console.error('Error checking chat access:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to check access' },
      { status: 500 }
    );
  }
}
