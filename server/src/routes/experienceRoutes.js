import express from 'express';
import {
  getExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
  reorderExperiences,
} from '../controllers/experienceController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getExperiences);
router.post('/', protect, createExperience);
router.put('/reorder', protect, reorderExperiences);
router.put('/:id', protect, updateExperience);
router.delete('/:id', protect, deleteExperience);

export default router;
