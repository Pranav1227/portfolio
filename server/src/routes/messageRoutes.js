import express from 'express';
import rateLimit from 'express-rate-limit';
import {
  createMessage,
  getMessages,
  toggleMessageRead,
  deleteMessage,
} from '../controllers/messageController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const contactLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes strict cooldown window
  max: 1, // Only 1 transmission allowed per 10 minutes per IP to prevent spam & server spikes
  skip: () => process.env.NODE_ENV !== 'production', // Disable cooldown in development
  handler: (req, res) => {
    return res.status(429).json({
      success: false,
      message: '10-minute anti-spam cooldown is active. Your previous message has already been safely delivered. Please wait before transmitting again.',
      cooldownSeconds: 600,
    });
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/', contactLimiter, createMessage);
router.get('/', protect, getMessages);
router.put('/:id/read', protect, toggleMessageRead);
router.delete('/:id', protect, deleteMessage);

export default router;
