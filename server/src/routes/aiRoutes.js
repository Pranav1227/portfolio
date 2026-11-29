import express from 'express';
import rateLimit from 'express-rate-limit';
import { handleAIChat } from '../controllers/aiController.js';

const router = express.Router();

const aiChatLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 30, // 30 queries per 10 minutes per IP
  message: {
    success: false,
    message: 'AI Copilot query limit reached. Please wait a few moments before asking another question.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post('/chat', aiChatLimiter, handleAIChat);

export default router;
