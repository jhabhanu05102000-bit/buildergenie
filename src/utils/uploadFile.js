import fs from 'fs';
import path from 'path';

/**
 * Local File Upload Utility
 * Replaces AWS S3 upload with local filesystem storage in public/uploads.
 * This should be used from API routes (Server-side).
 */
export const uploadFile = async (file, folder) => {
  try {
    const fileExtension = file.name.split(".").pop();
    const fileName = `${Date.now()}-${Math.random()
      .toString(36)
      .substring(7)}.${fileExtension}`;
    
    // Path relative to the public directory
    const relativePath = `uploads/${folder}/${fileName}`;
    const absolutePath = path.join(process.cwd(), 'public', relativePath);
    
    // Ensure parent directory exists
    const dir = path.dirname(absolutePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    // Read file as buffer and write to disk
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    fs.writeFileSync(absolutePath, buffer);
    
    // Return the URL-accessible path
    return `/${relativePath}`;
  } catch (error) {
    console.error("Local upload error:", error);
    throw new Error('Failed to save file locally');
  }
};
