import React, { useState } from "react";
import styles from "../app/admin/admin.module.css";

/**
 * Local Image Upload Component
 * Communicates with /api/upload for local filesystem storage.
 */
async function uploadToLocal(file, folder) {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("folder", folder);

    const response = await fetch("/api/upload", {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Upload failed");
    }

    const data = await response.json();
    return {
      url: data.url,
      fileName: data.fileName,
      fileType: data.fileType,
      fileSize: data.fileSize,
    };
  } catch (error) {
    console.error("Local upload error:", error);
    throw error;
  }
}

async function deleteFromLocal(imageUrl) {
  try {
    console.log("Local Mode: Deleting file (Simulation):", imageUrl);
    // In a full implementation, we'd have a DELETE endpoint for public/uploads
    return true;
  } catch (error) {
    console.error("Error deleting file locally:", error);
    throw error;
  }
}

const ImageUpload = ({
  onImageUploaded,
  onImageDeleted,
  currentImageUrl,
  folder = "uploads",
  isEditing = false,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("File size should be less than 5MB");
      return;
    }

    try {
      setIsUploading(true);
      setError(null);
      const imageData = await uploadToLocal(file, folder);
      onImageUploaded(imageData);
    } catch (err) {
      setError("Failed to upload image locally.");
      console.error("Error uploading file:", err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!currentImageUrl) return;

    try {
      setIsDeleting(true);
      setError(null);
      await deleteFromLocal(currentImageUrl);
      if (onImageDeleted) {
        onImageDeleted();
      }
    } catch (err) {
      setError("Failed to delete image.");
      console.error("Error deleting file:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className={styles.imageUploadContainer}>
      {currentImageUrl && (
        <div className={styles.currentImage}>
          <img
            src={currentImageUrl}
            alt="Current"
            style={{
              width: 100,
              height: 100,
              objectFit: "cover",
              borderRadius: 4,
            }}
          />
          {isEditing && (
            <button
              type="button"
              onClick={handleDelete}
              disabled={isDeleting}
              className={styles.deleteButton}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </button>
          )}
        </div>
      )}
      <div className={styles.uploadControls}>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          disabled={isUploading}
          className={styles.fileInput}
        />
        {isUploading && <div className={styles.uploading}>Uploading locally...</div>}
        {error && <div className={styles.error}>{error}</div>}
      </div>
    </div>
  );
};

export default ImageUpload;
