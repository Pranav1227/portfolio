import express from 'express';
import { getActiveResume, getAllResumes, setResume, downloadActiveResume } from '../controllers/resumeController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getActiveResume);
router.get('/download', downloadActiveResume);
router.get('/all', protect, getAllResumes);
router.post('/', protect, setResume);

export default router;
