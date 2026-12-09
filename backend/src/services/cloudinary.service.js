import streamifier from 'streamifier';
import cloudinary, { configureCloudinary, isCloudinaryConfigured } from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';

/**
 * Uploads an in-memory Multer file buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {{ folder: string, resourceType?: 'image'|'raw'|'auto', publicId?: string }} options
 * @returns {Promise<{ url: string, publicId: string }>}
 */
export const uploadBufferToCloudinary = (buffer, { folder, resourceType = 'auto', publicId } = {}) => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET in backend/.env.'
    );
  }

  configureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: `hiresphere/${folder}`,
      resource_type: resourceType,
      ...(publicId ? { public_id: publicId } : {}),
    };

    const uploadStream = cloudinary.uploader.upload_stream(uploadOptions, (error, result) => {
      if (error || !result) {
        return reject(new ApiError(502, `Cloudinary upload failed: ${error?.message || 'Unknown error'}`));
      }
      return resolve({
        url: result.secure_url,
        publicId: result.public_id,
      });
    });

    streamifier.createReadStream(buffer).pipe(uploadStream);
  });
};

/**
 * Deletes an existing Cloudinary asset by publicId (best-effort).
 */
export const deleteFromCloudinary = async (publicId, resourceType = 'image') => {
  if (!publicId || !isCloudinaryConfigured()) return;
  try {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (err) {
    console.warn(`Cloudinary cleanup warning for ${publicId}:`, err.message);
  }
};
