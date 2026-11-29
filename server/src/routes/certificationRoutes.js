import express from 'express';
import {
  getCertifications,
  createCertification,
  updateCertification,
  deleteCertification,
  reorderCertifications,
} from '../controllers/certificationController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.get('/', getCertifications);
router.post('/', protect, createCertification);
router.put('/reorder', protect, reorderCertifications);
router.put('/:id', protect, updateCertification);
router.delete('/:id', protect, deleteCertification);

export default router;
