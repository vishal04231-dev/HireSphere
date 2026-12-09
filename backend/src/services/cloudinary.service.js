
import streamifier from 'streamifier';
import cloudinary, {
  configureCloudinary,
  isCloudinaryConfigured,
} from '../config/cloudinary.js';
import ApiError from '../utils/ApiError.js';

/**
 * Uploads an in-memory Multer file buffer to Cloudinary.
 *
 * @param {Buffer} buffer
 * @param {{
 *   folder: string,
 *   resourceType?: 'image'|'raw'|'auto',
 *   publicId?: string
 * }} options
 *
 * @returns {Promise<{url: string, publicId: string, resourceType: string}>}
 */
export const uploadBufferToCloudinary = (
  buffer,
  {
    folder,
    resourceType = 'auto',
    publicId,
  } = {}
) => {
  if (!isCloudinaryConfigured()) {
    throw new ApiError(
      503,
      'Cloudinary credentials are not configured. Check CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.'
    );
  }

  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new ApiError(400, 'Invalid or empty file buffer.');
  }

  if (!folder) {
    throw new ApiError(400, 'Cloudinary upload folder is required.');
  }

  configureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadOptions = {
      folder: `hiresphere/${folder}`,
      resource_type: resourceType,
      ...(publicId ? { public_id: publicId } : {}),
    };

    const uploadStream = cloudinary.uploader.upload_stream(
      uploadOptions,
      (error, result) => {
        if (error || !result) {
          console.error('Cloudinary upload error:', {
            message: error?.message,
            http_code: error?.http_code,
            name: error?.name,
          });

          return reject(
            new ApiError(
              502,
              `Cloudinary upload failed: ${
                error?.message || 'Unknown Cloudinary error'
              }`
            )
          );
        }

        return resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type,
        });
      }
    );

    streamifier
      .createReadStream(buffer)
      .on('error', (error) => {
        console.error('File stream error:', error.message);
        reject(new ApiError(500, 'Failed to read uploaded file buffer.'));
      })
      .pipe(uploadStream);
  });
};

/**
 * Deletes an existing Cloudinary asset.
 * Cleanup failures are logged without crashing the application.
 */
export const deleteFromCloudinary = async (
  publicId,
  resourceType = 'image'
) => {
  if (!publicId || !isCloudinaryConfigured()) {
    return;
  }

  try {
    configureCloudinary();

    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    });

    return result;
  } catch (error) {
    console.warn(
      `Cloudinary cleanup warning for ${publicId}:`,
      error.message
    );
  }
};
