import { createUser, getUserByPhone } from "../models/userModel";

// Create or get user after login
export async function createOrGetUser(req, res) {
  const { name, email, phone, userType } = req.body;
  try {
    // Check if user already exists by phone
    const existing = await getUserByPhone(phone);
    if (existing.rows.length > 0) {
      return res.status(200).json(existing.rows[0]);
    }
    // Create new user
    const user = await createUser({
      name,
      email,
      phone,
      userType,
      password: null,
    });
    return res.status(201).json(user.rows[0]);
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
