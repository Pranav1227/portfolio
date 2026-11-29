import express from 'express';
import {
  getSocials,
  createSocial,
  updateSocial,
  deleteSocial,
  reorderSocials,
} from '../controllers/socialController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getSocials);
router.post('/', protect, createSocial);
router.put('/reorder', protect, reorderSocials);
router.put('/:id', protect, updateSocial);
router.delete('/:id', protect, deleteSocial);

export default router;
