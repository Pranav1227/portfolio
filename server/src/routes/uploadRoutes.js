import express from 'express';
import { protect } from '../middleware/auth.js';
import { upload, handleUploadFile } from '../utils/uploader.js';

const router = express.Router();

router.post('/', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file provided for upload.' });
    }

    const folder = req.body.folder || req.query.folder || 'general';
    const uploaded = await handleUploadFile(req.file, folder);
    res.json({
      success: true,
      message: 'File uploaded successfully.',
      data: {
        url: uploaded.url,
        publicId: uploaded.publicId,
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
