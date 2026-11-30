import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure .env is loaded regardless of process.cwd()
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

// Helper to configure Cloudinary dynamically on every call
export const getCloudinaryConfig = () => {
  const cloud_name = process.env.CLOUDINARY_CLOUD_NAME;
  const api_key = process.env.CLOUDINARY_API_KEY;
  const api_secret = process.env.CLOUDINARY_API_SECRET;

  if (cloud_name && api_key && api_secret) {
    cloudinary.config({
      cloud_name,
      api_key,
      api_secret,
    });
    return true;
  }
  return false;
};

// Ensure local uploads directory exists
const uploadDir = path.resolve(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Local disk storage for staging incoming files
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const cleanName = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_');
    cb(null, `${Date.now()}-${cleanName}${ext}`);
  },
});

const fileFilter = (req, file, cb) => {
  // Disallow SVG to prevent script execution / Stored XSS vectors
  const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.pdf'];
  const allowedMimeTypes = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

  const ext = path.extname(file.originalname).toLowerCase();
  const mime = (file.mimetype || '').toLowerCase();

  if (allowedExtensions.includes(ext) && allowedMimeTypes.includes(mime)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Allowed formats: PNG, JPG, JPEG, WEBP, and PDF only. SVG/Executable formats are strictly prohibited for security.'));
  }
};

export const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter,
});

export const handleUploadFile = async (file, folder = 'general') => {
  const cleanFolder = (folder || 'general').toLowerCase().replace(/[^a-z0-9_-]/g, '');

  if (getCloudinaryConfig()) {
    try {
      const isPdf = path.extname(file.originalname).toLowerCase() === '.pdf';
      const resourceType = isPdf ? 'raw' : 'image';
      const uploadOptions = {
        folder: `pranav_portfolio/${cleanFolder}`,
        resource_type: resourceType,
        type: 'upload',
        access_mode: 'public',
      };
      if (!isPdf) {
        uploadOptions.transformation = [
          { width: 1920, crop: 'limit', quality: 'auto', fetch_format: 'auto' }
        ];
      }
      const result = await cloudinary.uploader.upload(file.path, uploadOptions);
      // Clean up local temp file from disk once uploaded to cloud
      if (fs.existsSync(file.path)) {
        try {
          fs.unlinkSync(file.path);
        } catch (_) {}
      }
      return {
        url: result.secure_url,
        publicId: result.public_id,
      };
    } catch (err) {
      console.error('[Upload] Cloudinary upload failed:', err);
      throw new Error(`Cloudinary upload failed: ${err.message}`);
    }
  }

  // Local fallback ONLY if Cloudinary credentials are not present in .env
  return {
    url: `/uploads/${file.filename}`,
    publicId: file.filename,
  };
};

/**
 * Automatically deletes an asset from Cloudinary or local disk
 * @param {string} urlOrPublicId - Cloudinary secure_url, publicId, or local /uploads/ path
 */
export const deleteFile = async (urlOrPublicId) => {
  if (!urlOrPublicId || typeof urlOrPublicId !== 'string') return;

  // Case 1: Local disk file
  if (urlOrPublicId.startsWith('/uploads/')) {
    const filename = path.basename(urlOrPublicId);
    const localPath = path.resolve(uploadDir, filename);
    if (fs.existsSync(localPath)) {
      try {
        fs.unlinkSync(localPath);
        console.log(`[Upload] Deleted local file: ${localPath}`);
      } catch (err) {
        console.warn(`[Upload] Failed to delete local file: ${err.message}`);
      }
    }
    return;
  }

  // Case 2: Cloudinary asset
  if (getCloudinaryConfig()) {
    try {
      let publicId = urlOrPublicId;
      let resourceType = 'image';

      if (urlOrPublicId.includes('cloudinary.com')) {
        const isPdf = urlOrPublicId.toLowerCase().endsWith('.pdf') || urlOrPublicId.includes('/raw/upload/');
        resourceType = isPdf ? 'raw' : 'image';

        const parts = urlOrPublicId.split('/upload/');
        if (parts.length > 1) {
          let afterUpload = parts[1];
          // Strip Cloudinary version (v1234567890/)
          afterUpload = afterUpload.replace(/^v\d+\//, '');
          // For images, Cloudinary public_id doesn't include the extension
          if (resourceType === 'image') {
            const lastDotIndex = afterUpload.lastIndexOf('.');
            if (lastDotIndex !== -1) {
              afterUpload = afterUpload.substring(0, lastDotIndex);
            }
          }
          publicId = afterUpload;
        }
      } else if (urlOrPublicId.toLowerCase().endsWith('.pdf')) {
        resourceType = 'raw';
      }

      const res = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
      console.log(`[Cloudinary] Destroyed ${publicId} (${resourceType}):`, res.result);
    } catch (err) {
      console.warn(`[Cloudinary] Failed to delete asset ${urlOrPublicId}:`, err.message);
    }
  }
};
