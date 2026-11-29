import express from 'express';
import {
  getVisibleCommands,
  getAllCommands,
  createCommand,
  updateCommand,
  deleteCommand,
} from '../controllers/commandController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// Public: Get all active commands for terminal execution
router.get('/', getVisibleCommands);

// Admin-only endpoints
router.get('/admin', protect, getAllCommands);
router.post('/', protect, createCommand);
router.put('/:id', protect, updateCommand);
router.delete('/:id', protect, deleteCommand);

export default router;
