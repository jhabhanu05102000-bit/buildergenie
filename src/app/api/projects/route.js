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

// GET /api/projects - Get all projects for a user
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const userType = searchParams.get('userType');

    if (!userId) {
      return NextResponse.json({ error: 'User ID is required' }, { status: 400 });
    }

    let where = {};
    
    // Filter based on user type
    if (userType === 'CONSULTANT') {
      where.consultantId = userId;
    } else if (userType === 'CONTRACTOR') {
      where.contractorId = userId;
    } else if (userType === 'ADMIN') {
      where.adminId = userId;
    } else {
      // For customers, get projects where they are the property owner
      where.estimate = {
        property: {
          userId: userId
        }
      };
    }

    const client = await getPrisma();
    const projects = await client.project.findMany({
      where,
      include: {
        estimate: {
          include: {
            property: {
              include: {
                rooms: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true
                  }
                }
              }
            },
            categories: {
              include: {
                services: {
                  include: {
                    room: true,
                    subcategory: true,
                    product: true
                  }
                }
              }
            }
          }
        },
        consultant: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        contractor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        admin: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        milestones: {
          orderBy: { order: 'asc' }
        },
        payments: {
          orderBy: { createdAt: 'desc' }
        },
        updates: {
          orderBy: { createdAt: 'desc' },
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            },
            media: true
          }
        },
        chatMessages: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: {
            user: {
              select: {
                id: true,
                name: true
              }
            }
          }
        },
        documents: {
          orderBy: { createdAt: 'desc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error('Error fetching projects:', error);
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 });
  }
}

// POST /api/projects - Create a new project from estimate
export async function POST(request) {
  try {
    const body = await request.json();
    const { 
      estimateId, 
      title, 
      description, 
      startDate, 
      endDate,
      consultantId,
      contractorId,
      adminId,
      totalAmount,
      advanceAmount
    } = body;

    if (!estimateId || !title || !adminId) {
      return NextResponse.json({ 
        error: 'Estimate ID, title, and admin ID are required' 
      }, { status: 400 });
    }

    // Check if estimate exists and is not already converted
    const client = await getPrisma();
    const estimate = await client.estimate.findUnique({
      where: { id: estimateId },
      include: {
        property: true
      }
    });

    if (!estimate) {
      return NextResponse.json({ error: 'Estimate not found' }, { status: 404 });
    }

    if (estimate.isConvertedToProject) {
      return NextResponse.json({ error: 'Estimate is already converted to project' }, { status: 400 });
    }

    // Generate project number
    const projectNumber = `PRJ-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

    // Create project
    const project = await client.project.create({
      data: {
        estimateId,
        projectNumber,
        title,
        description,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        consultantId: consultantId || null,
        contractorId: contractorId || null,
        adminId,
        totalAmount: parseFloat(totalAmount) || estimate.totalAmount,
        advanceAmount: advanceAmount ? parseFloat(advanceAmount) : null
      },
      include: {
        estimate: {
          include: {
            property: {
              include: {
                rooms: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true
                  }
                }
              }
            }
          }
        },
        consultant: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        contractor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        admin: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    // Mark estimate as converted
    await client.estimate.update({
      where: { id: estimateId },
      data: {
        isConvertedToProject: true,
        convertedAt: new Date()
      }
    });

    // Create default milestones
    const defaultMilestones = [
      {
        projectId: project.id,
        title: 'Project Initiation',
        description: 'Project setup and planning',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
        order: 1,
        amount: parseFloat(advanceAmount) || 0
      },
      {
        projectId: project.id,
        title: 'Site Visit & Final Quotation',
        description: 'Contractor site visit and quotation approval',
        dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days from now
        order: 2,
        amount: 0
      },
      {
        projectId: project.id,
        title: 'Work Commencement',
        description: 'Actual work begins on site',
        dueDate: new Date(Date.now() + 21 * 24 * 60 * 60 * 1000), // 21 days from now
        order: 3,
        amount: 0
      },
      {
        projectId: project.id,
        title: 'Project Completion',
        description: 'All work completed and handed over',
        dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 90 days from now
        order: 4,
        amount: 0
      }
    ];

    await client.projectMilestone.createMany({
      data: defaultMilestones
    });

    // Fetch complete project with milestones
    const completeProject = await client.project.findUnique({
      where: { id: project.id },
      include: {
        estimate: {
          include: {
            property: {
              include: {
                rooms: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true
                  }
                }
              }
            }
          }
        },
        consultant: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        contractor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        admin: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        milestones: {
          orderBy: { order: 'asc' }
        }
      }
    });

    return NextResponse.json({ 
      project: completeProject,
      message: 'Project created successfully'
    }, { status: 201 });
  } catch (error) {
    console.error('Error creating project:', error);
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 });
  }
}

// PUT /api/projects/[id] - Update a project
export async function PUT(request) {
  try {
    const body = await request.json();
    const { 
      id, 
      title, 
      description, 
      startDate, 
      endDate,
      consultantId,
      contractorId,
      status,
      advanceAmount,
      advancePaid,
      advancePaymentMethod,
      siteVisitDone,
      siteVisitDate,
      siteVisitNotes,
      finalQuotationAmount,
      quotationApproved
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 });
    }

    const updateData = {
      title,
      description,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
      consultantId,
      contractorId,
      status,
      advanceAmount: advanceAmount ? parseFloat(advanceAmount) : undefined,
      advancePaid,
      advancePaymentMethod,
      siteVisitDone,
      siteVisitDate: siteVisitDate ? new Date(siteVisitDate) : undefined,
      siteVisitNotes,
      finalQuotationAmount: finalQuotationAmount ? parseFloat(finalQuotationAmount) : undefined,
      quotationApproved
    };

    if (advancePaid && !advancePaidAt) {
      updateData.advancePaidAt = new Date();
    }

    if (quotationApproved && !quotationApprovedAt) {
      updateData.quotationApprovedAt = new Date();
    }

    const client = await getPrisma();
    const updatedProject = await client.project.update({
      where: { id },
      data: updateData,
      include: {
        estimate: {
          include: {
            property: {
              include: {
                rooms: true,
                user: {
                  select: {
                    id: true,
                    name: true,
                    email: true,
                    phone: true
                  }
                }
              }
            }
          }
        },
        consultant: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        contractor: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        admin: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        milestones: {
          orderBy: { order: 'asc' }
        }
      }
    });

    return NextResponse.json({ 
      project: updatedProject,
      message: 'Project updated successfully'
    });
  } catch (error) {
    console.error('Error updating project:', error);
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 });
  }
}
