import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { uploadFile } from '../../../../../utils/uploadFile';

const prisma = new PrismaClient();

// GET /api/chat/[id]/messages - Fetch messages for a project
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
      console.error(`User ID: ${userId}`);
      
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
        console.log('Found estimate instead of project, creating virtual project chat for estimate');
        
        // Get assigned manager and contractor
        const assignedManager = estimate.managers && estimate.managers.length > 0 
          ? estimate.managers[0].manager 
          : null;
        const assignedContractor = estimate.project?.contractor || null;
        
        // Create virtual project context for estimate chat
        const virtualProject = {
          id: projectId,
          title: `Estimate ${estimate.estimateNumber}`,
          estimate: {
            user: estimate.user,
            userId: estimate.userId
          },
          consultant: assignedManager,
          contractor: assignedContractor,
          admin: null,
          consultantId: assignedManager?.id || null,
          contractorId: assignedContractor?.id || null,
          adminId: null
        };
        
        // Check access for estimate chat - client, manager, or contractor
        const hasAccess = 
          userId === estimate.userId || // Client
          (assignedManager && userId === assignedManager.id) || // Assigned Manager
          (assignedContractor && userId === assignedContractor.id); // Assigned Contractor
        
        if (!hasAccess) {
          console.log('GET - Access denied. UserId:', userId);
          console.log('Estimate userId:', estimate.userId);
          console.log('Assigned manager:', assignedManager?.id);
          console.log('Assigned contractor:', assignedContractor?.id);
          return NextResponse.json(
            { success: false, error: 'Access denied to estimate chat' },
            { status: 403 }
          );
        }
        
        // Fetch existing messages for this estimate (if any)
        const messages = await prisma.projectChatMessage.findMany({
          where: {
            projectId: projectId
          },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                userType: true,
                profileImage: true
              }
            }
          },
          orderBy: {
            createdAt: 'asc'
          }
        });
        
        return NextResponse.json({ 
          success: true, 
          messages: messages,
          project: {
            id: virtualProject.id,
            title: virtualProject.title,
            participants: {
              client: estimate.user,
              manager: assignedManager,
              contractor: assignedContractor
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
    
    if (!hasAccess) {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }
    
    const messages = await prisma.projectChatMessage.findMany({
      where: {
        projectId: projectId
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            userType: true,
            profileImage: true
          }
        }
      },
      orderBy: {
        createdAt: 'asc'
      }
    });

    return NextResponse.json({ 
      success: true, 
      messages,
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
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch messages' },
      { status: 500 }
    );
  }
}

// POST /api/chat/[id]/messages - Send a new message
export async function POST(request, { params }) {
  try {
    const projectId = params.id;
    const contentType = request.headers.get('content-type');
    
    let messageData;
    let senderId;
    
    if (contentType?.includes('multipart/form-data')) {
      // Handle file upload
      const formData = await request.formData();
      const file = formData.get('file');
      senderId = formData.get('senderId');
      const type = formData.get('type') || 'IMAGE';
      
      if (!file || !senderId) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields' },
          { status: 400 }
        );
      }
      
      // Upload the file locally
      const fileUrl = await uploadFile(file, 'chat');
      
      messageData = {
        projectId,
        userId: senderId,
        message: fileUrl,
        messageType: type,
        mediaUrl: fileUrl,
        fileName: file.name
      };
    } else {
      // Handle text message
      const body = await request.json();
      const { content, type = 'TEXT', senderId: bodySenderId } = body;
      
      if (!content || !bodySenderId) {
        return NextResponse.json(
          { success: false, error: 'Missing required fields' },
          { status: 400 }
        );
      }
      
      senderId = bodySenderId;
      messageData = {
        projectId,
        userId: senderId,
        message: content,
        messageType: type
      };
    }
    
    // Verify the project exists and user has access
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
      console.error(`Project not found for message: ${projectId}`);
      console.error(`Sender ID: ${senderId}`);
      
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
        console.log('Found estimate instead of project for message');
        
        // Get assigned manager and contractor
        const assignedManager = estimate.managers && estimate.managers.length > 0 
          ? estimate.managers[0].manager 
          : null;
        const assignedContractor = estimate.project?.contractor || null;
        
        // For estimates that haven't been converted to projects yet, we can still allow chat
        const virtualProject = {
          id: projectId,
          estimate: {
            user: estimate.user,
            userId: estimate.userId
          },
          consultantId: assignedManager?.id || null,
          contractorId: assignedContractor?.id || null,
          adminId: estimate.userId
        };
        
        // Check access for estimate chat - client, manager, or contractor
        const hasAccess = 
          senderId === estimate.userId || // Client
          (assignedManager && senderId === assignedManager.id) || // Assigned Manager
          (assignedContractor && senderId === assignedContractor.id); // Assigned Contractor
        
        if (!hasAccess) {
          console.log('Access denied. SenderId:', senderId);
          console.log('Estimate userId:', estimate.userId);
          console.log('Assigned manager:', assignedManager?.id);
          console.log('Assigned contractor:', assignedContractor?.id);
          return NextResponse.json(
            { success: false, error: 'Access denied to estimate chat' },
            { status: 403 }
          );
        }
        
        // For estimate chats, we'll store messages with the estimate ID as projectId
        // This allows us to maintain chat history even before project conversion
        const message = await prisma.projectChatMessage.create({
          data: messageData,
          include: {
            user: {
              select: {
                id: true,
                name: true,
                userType: true,
                profileImage: true
              }
            }
          }
        });
        
        return NextResponse.json({ 
          success: true, 
          message 
        });
      }
      
      return NextResponse.json(
        { success: false, error: 'Project or estimate not found' },
        { status: 404 }
      );
    }
    
    // Check if user has access to this project chat
    const hasAccess = 
      senderId === project.estimate.userId || // Client
      senderId === project.consultantId ||    // Manager
      senderId === project.contractorId ||     // Contractor
      senderId === project.adminId ||         // Admin
      project.adminId === senderId;           // Admin access
    
    if (!hasAccess) {
      return NextResponse.json(
        { success: false, error: 'Access denied' },
        { status: 403 }
      );
    }
    
    // Create the message
    const message = await prisma.projectChatMessage.create({
      data: messageData,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            userType: true,
            profileImage: true
          }
        }
      }
    });
    
    return NextResponse.json({ 
      success: true, 
      message 
    });
  } catch (error) {
    console.error('Error creating message:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send message' },
      { status: 500 }
    );
  }
}
