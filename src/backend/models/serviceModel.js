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

export async function getAllServices() {
  try {
    const client = await getPrisma();
    const services = await client.service.findMany({
      orderBy: { id: "desc" },
      include: {
        providerServices: {
          include: {
            provider: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
    return services.map((service) => ({
      ...service,
      providers: service.providerServices.map((ps) => ps.provider),
    }));
  } catch (error) {
    console.error("Prisma error in getAllServices:", error);
    throw error;
  }
}

export async function getServiceById(id) {
  try {
    const client = await getPrisma();
    const service = await client.service.findUnique({
      where: { id: parseInt(id, 10) },
      include: {
        providerServices: {
          include: {
            provider: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
    if (!service) return null;
    return {
      ...service,
      providers: service.providerServices.map((ps) => ps.provider),
    };
  } catch (error) {
    console.error("Prisma error in getServiceById:", error);
    throw error;
  }
}

export async function createService({
  name,
  description,
  price,
  durationMinutes,
  image,
}) {
  try {
    const client = await getPrisma();
    const service = await client.service.create({
      data: {
        name,
        description,
        price,
        durationMinutes,
      },
      include: {
        providerServices: {
          include: {
            provider: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
    return {
      ...service,
      providers: service.providerServices.map((ps) => ps.provider),
    };
  } catch (error) {
    console.error("Prisma error in createService:", error);
    throw error;
  }
}

export async function updateService({
  id,
  name,
  description,
  price,
  durationMinutes,
  image,
}) {
  try {
    const client = await getPrisma();
    const service = await client.service.update({
      where: { id: parseInt(id, 10) },
      data: {
        name,
        description,
        price,
        durationMinutes,
      },
      include: {
        providerServices: {
          include: {
            provider: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
    return {
      ...service,
      providers: service.providerServices.map((ps) => ps.provider),
    };
  } catch (error) {
    console.error("Prisma error in updateService:", error);
    if (error.code === "P2025") {
      throw new Error("Service not found");
    }
    throw error;
  }
}

export async function deleteService(id) {
  try {
    const client = await getPrisma();
    const service = await client.service.delete({
      where: { id: parseInt(id, 10) },
      include: {
        providerServices: {
          include: {
            provider: {
              select: {
                name: true,
                email: true,
              },
            },
          },
        },
      },
    });
    return {
      ...service,
      providers: service.providerServices.map((ps) => ps.provider),
    };
  } catch (error) {
    console.error("Prisma error in deleteService:", error);
    if (error.code === "P2025") {
      throw new Error("Service not found");
    }
    throw error;
  }
}
