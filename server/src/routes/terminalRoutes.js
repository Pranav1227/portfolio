import express from 'express';
import rateLimit from 'express-rate-limit';
import Profile from '../models/Profile.js';
import Experience from '../models/Experience.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';
import SocialLink from '../models/SocialLink.js';

const router = express.Router();

const terminalLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, // 5 minutes
  max: 60, // 60 requests per 5 minutes per IP
  message: { success: false, message: 'Terminal rate limit exceeded.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.get('/context', terminalLimiter, async (req, res) => {
  try {
    const [profile, experiences, projects, skills, socials] = await Promise.all([
      Profile.findOne(),
      Experience.find({ isVisible: true }).sort({ order: 1 }),
      Project.find({ isVisible: true }).sort({ order: 1 }),
      Skill.find({ isVisible: true }).sort({ order: 1 }),
      SocialLink.find({ isVisible: true }).sort({ order: 1 }),
    ]);

    res.json({
      success: true,
      data: {
        profile,
        experiences,
        projects,
        skills,
        socials,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

export default router;
