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

// Helper to normalize phone numbers to +91 format
function normalizePhone(phone) {
  // Always store only the last 10 digits
  return phone.replace(/\D/g, "").slice(-10);
}

// Create a new user
export async function createUser({ name, phone, userType, password }) {
  const normalizedPhone = normalizePhone(phone);
  console.log('createUser called with:', { name, phone: normalizedPhone, userType, password });
  try {
    const client = await getPrisma();
    const user = await client.user.create({
      data: {
        name,
        phone: normalizedPhone,
        userType: userType ? userType.toUpperCase() : undefined,
        password,
      },
    });
    console.log('User created successfully:', user);
    return user;
  } catch (error) {
    console.error("Prisma error in createUser:", error);
    throw error;
  }
}

// Get user by phone
export async function getUserByPhone(phone) {
  const normalizedPhone = normalizePhone(phone);
  try {
    const client = await getPrisma();
    return await client.user.findUnique({ where: { phone: normalizedPhone } });
  } catch (error) {
    console.error("Prisma error in getUserByPhone:", error);
    throw error;
  }
}

// Get user by ID
export async function getUserById(id) {
  try {
    const client = await getPrisma();
    return await client.user.findUnique({ where: { id } });
  } catch (error) {
    console.error("Prisma error in getUserById:", error);
    throw error;
  }
}

// Update user
export async function updateUser({ id, name, phone, userType, status }) {
  const normalizedPhone = normalizePhone(phone);
  try {
    const client = await getPrisma();
    return await client.user.update({
      where: { id },
      data: {
        name,
        phone: normalizedPhone,
        userType: userType ? userType.toUpperCase() : undefined,
        status,
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    console.error("Prisma error in updateUser:", error);
    throw error;
  }
}

// Delete user
export async function deleteUser(id) {
  try {
    const client = await getPrisma();
    return await client.user.delete({ where: { id } });
  } catch (error) {
    console.error("Prisma error in deleteUser:", error);
    throw error;
  }
}

// List all users
export async function getAllUsers() {
  try {
    const client = await getPrisma();
    return await client.user.findMany({ orderBy: { createdAt: "desc" } });
  } catch (error) {
    console.error("Prisma error in getAllUsers:", error);
    throw error;
  }
}

// Only allow Customer creation via mobile login; others must exist already
export async function createOrGetUser({ body }, NextResponse) {
  const { name, phone, userType, password } = body;
  try {
    console.log('createOrGetUser called with:', { name, phone, userType, password });
    const normalizedPhone = normalizePhone(phone);
    console.log('Normalized phone:', normalizedPhone);
    
    const existing = await getUserByPhone(normalizedPhone);
    if (existing) {
      console.log('Existing user found:', existing);
      return NextResponse.json(existing, { status: 200 });
    }
    
    console.log('Creating new user...');
    const user = await createUser({
      name,
      phone: normalizedPhone,
      userType,
      password: password || null,
    });
    console.log('New user created:', user);
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    console.error('Error in createOrGetUser:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
