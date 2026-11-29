import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import { sendAdminLoginAlert } from '../utils/mailer.js';

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('FATAL: JWT_SECRET environment variable is missing.');
  }
  return secret;
};

const generateToken = (id) => {
  return jwt.sign({ id }, getJwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
  });
};

export const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. Strict Primitive Type Validation (Defends against NoSQL Object Injection)
    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Invalid request format. Username and password must be strings.',
      });
    }

    const trimmedUsername = username.trim().toLowerCase();
    if (!trimmedUsername || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required.' });
    }

    const clientIp = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip || '').toString().split(',')[0].trim();
    const userAgent = (req.headers['user-agent'] || 'Unknown Browser').toString();

    const admin = await Admin.findOne({
      $or: [{ username: trimmedUsername }, { email: trimmedUsername }],
    });

    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // 2. Check Account Lockout State
    if (admin.isLocked()) {
      const minutesRemaining = Math.ceil((admin.lockUntil.getTime() - Date.now()) / (60 * 1000));
      return res.status(423).json({
        success: false,
        message: `Account is temporarily locked due to excessive failed attempts. Please retry in ${minutesRemaining} minute(s).`,
      });
    }

    // 3. Verify Password Hash
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      admin.failedLoginAttempts = (admin.failedLoginAttempts || 0) + 1;

      // Lockout at 5 failures
      if (admin.failedLoginAttempts >= 5) {
        admin.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15-minute lock
        await admin.save();

        sendAdminLoginAlert({
          adminUsername: admin.username,
          ip: clientIp,
          userAgent,
          type: 'account_locked',
          details: `5 consecutive failed login attempts detected. Account locked for 15 minutes.`,
        }).catch(() => {});

        return res.status(423).json({
          success: false,
          message: 'Account locked for 15 minutes due to consecutive failed attempts.',
        });
      }

      await admin.save();

      // Trigger warning on 3 failed attempts
      if (admin.failedLoginAttempts >= 3) {
        sendAdminLoginAlert({
          adminUsername: admin.username,
          ip: clientIp,
          userAgent,
          type: 'failed_attempts',
          details: `${admin.failedLoginAttempts} failed login attempts recorded.`,
        }).catch(() => {});
      }

      return res.status(401).json({ success: false, message: 'Invalid credentials.' });
    }

    // 4. Successful Authentication
    const isNewIp = admin.lastLoginIp && admin.lastLoginIp !== clientIp;
    admin.failedLoginAttempts = 0;
    admin.lockUntil = undefined;
    admin.lastLoginAt = new Date();
    admin.lastLoginIp = clientIp;
    await admin.save();

    // Send successful login notification (includes notice if IP changed)
    sendAdminLoginAlert({
      adminUsername: admin.username,
      ip: clientIp,
      userAgent,
      type: 'success',
      details: isNewIp ? `Notice: Sign-in from new IP address (${clientIp}). Previous IP: ${admin.lastLoginIp || 'none'}` : '',
    }).catch(() => {});

    const token = generateToken(admin._id);

    res.json({
      success: true,
      message: 'Authentication successful.',
      token,
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Authentication process encountered an error.' });
  }
};

export const getMe = async (req, res) => {
  res.json({
    success: true,
    admin: req.admin,
  });
};

export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ success: false, message: 'New password must be at least 8 characters long.' });
    }

    const admin = await Admin.findById(req.admin._id);
    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }

    admin.password = newPassword;
    await admin.save();

    res.json({
      success: true,
      message: 'Password changed successfully.',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const devUnlock = async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(404).json({ success: false, message: 'Endpoint disabled in production.' });
  }

  try {
    await Admin.updateMany({}, {
      $set: { failedLoginAttempts: 0 },
      $unset: { lockUntil: 1 },
    });

    res.json({
      success: true,
      message: 'Admin account unlocked successfully (Dev mode).',
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
