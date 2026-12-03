import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ALLOWED_RESUME_TYPES = ['application/pdf'];

const memoryStorage = multer.memoryStorage();

const createUploader = (allowedMimeTypes, label) =>
  multer({
    storage: memoryStorage,
    limits: { fileSize: MAX_FILE_SIZE },
    fileFilter: (_req, file, cb) => {
      if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(
          new ApiError(
            400,
            `Invalid ${label} file type (${file.mimetype}). Allowed: ${allowedMimeTypes.join(', ')}`
          )
        );
      }
    },
  });

export const uploadResume = createUploader(ALLOWED_RESUME_TYPES, 'resume PDF');
export const uploadImage = createUploader(ALLOWED_IMAGE_TYPES, 'image');
