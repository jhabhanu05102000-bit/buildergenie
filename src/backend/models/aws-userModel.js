import { awsDb } from '../../lib/aws-database.js';

// Helper to normalize phone numbers to +91 format
function normalizePhone(phone) {
  // Always store only the last 10 digits
  return phone.replace(/\D/g, "").slice(-10);
}

// Create a new user
export async function createUser({ name, phone, userType, password }) {
  const normalizedPhone = normalizePhone(phone);
  try {
    const userData = {
      id: crypto.randomUUID(),
      name,
      phone: normalizedPhone,
      user_type: userType ? userType.toUpperCase() : 'CUSTOMER',
      password,
      created_at: new Date(),
      updated_at: new Date(),
      status: true
    };

    return await awsDb.create('users', userData);
  } catch (error) {
    console.error("AWS Database error in createUser:", error);
    throw error;
  }
}

// Get user by phone
export async function getUserByPhone(phone) {
  const normalizedPhone = normalizePhone(phone);
  try {
    return await awsDb.findUnique('users', { phone: normalizedPhone });
  } catch (error) {
    console.error("AWS Database error in getUserByPhone:", error);
    throw error;
  }
}

// Get user by ID
export async function getUserById(id) {
  try {
    return await awsDb.findUnique('users', { id });
  } catch (error) {
    console.error("AWS Database error in getUserById:", error);
    throw error;
  }
}

// Update user
export async function updateUser({ id, name, phone, userType, status }) {
  const normalizedPhone = normalizePhone(phone);
  try {
    const updateData = {
      name,
      phone: normalizedPhone,
      user_type: userType ? userType.toUpperCase() : undefined,
      status,
      updated_at: new Date(),
    };

    // Remove undefined values
    Object.keys(updateData).forEach(key => 
      updateData[key] === undefined && delete updateData[key]
    );

    return await awsDb.update('users', { id }, updateData);
  } catch (error) {
    console.error("AWS Database error in updateUser:", error);
    throw error;
  }
}

// Delete user
export async function deleteUser(id) {
  try {
    return await awsDb.delete('users', { id });
  } catch (error) {
    console.error("AWS Database error in deleteUser:", error);
    throw error;
  }
}

// List all users
export async function getAllUsers() {
  try {
    return await awsDb.findMany('users', {}, { created_at: 'desc' });
  } catch (error) {
    console.error("AWS Database error in getAllUsers:", error);
    throw error;
  }
}

// Only allow Customer creation via mobile login; others must exist already
export async function createOrGetUser({ body }, NextResponse) {
  const { name, phone, userType, password } = body;
  try {
    const normalizedPhone = normalizePhone(phone);
    const existing = await getUserByPhone(normalizedPhone);
    if (existing) {
      return NextResponse.json(existing, { status: 200 });
    }
    const user = await createUser({
      name,
      phone: normalizedPhone,
      userType,
      password: password || null,
    });
    return NextResponse.json(user, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Advanced queries using raw SQL
export async function getUsersWithVendorProfiles() {
  try {
    const sql = `
      SELECT u.*, v.business_name, v.description as vendor_description
      FROM users u
      LEFT JOIN vendors v ON u.id = v.user_id
      WHERE u.user_type = 'VENDOR'
      ORDER BY u.created_at DESC
    `;
    return await awsDb.executeStatement(sql);
  } catch (error) {
    console.error("AWS Database error in getUsersWithVendorProfiles:", error);
    throw error;
  }
}

export async function getUserStats() {
  try {
    const sql = `
      SELECT 
        user_type,
        COUNT(*) as count,
        COUNT(CASE WHEN status = true THEN 1 END) as active_count
      FROM users 
      GROUP BY user_type
    `;
    return await awsDb.executeStatement(sql);
  } catch (error) {
    console.error("AWS Database error in getUserStats:", error);
    throw error;
  }
} 