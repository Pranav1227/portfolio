import Message from '../models/Message.js';
import { sendContactEmail } from '../utils/mailer.js';
import dns from 'dns';

// Ensure Google DNS resolver is used for reliable MX queries
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch {
  // fallback to system resolver
}

// Known temporary and burner email domains to block spam
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com', 'tempmail.com', '10minutemail.com', 'guerrillamail.com',
  'sharklasers.com', 'yopmail.com', 'throwawaymail.com', 'getairmail.com',
  'dispostable.com', 'fakemailgenerator.com', 'trashmail.com', 'maildrop.cc',
  'generator.email', 'temp-mail.org', 'crazymailing.com', 'tmail.ws',
  'mytemp.email', 'nada.ltd', 'mohmal.com', 'tempmailo.com'
]);

export const createMessage = async (req, res) => {
  try {
    const { name, email, subject, message, honeypot } = req.body;

    // 1. Honeypot check: If filled by automated crawler, silently absorb without DB or Email
    if (honeypot) {
      return res.status(200).json({
        success: true,
        message: 'Your dispatch has been registered.',
      });
    }

    // 2. Strict Primitive Type & Existence Validation
    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      (subject !== undefined && typeof subject !== 'string')
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid payload structure. Fields must be strings.',
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedSubject = (subject || 'General Inquiry').trim();
    const trimmedMessage = message.trim();

    if (!trimmedName || !trimmedEmail || !trimmedMessage) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid name, email, and message content.',
      });
    }

    // 3. String Length Limits (Memory & Buffer Protection)
    if (trimmedName.length > 100) {
      return res.status(400).json({ success: false, message: 'Name must not exceed 100 characters.' });
    }
    if (trimmedSubject.length > 150) {
      return res.status(400).json({ success: false, message: 'Subject must not exceed 150 characters.' });
    }
    if (trimmedMessage.length > 5000) {
      return res.status(400).json({ success: false, message: 'Message payload exceeds maximum 5000 character limit.' });
    }

    // 4. Strict Email Validation (Max 50 Characters, Proper Format)
    if (trimmedEmail.length > 50) {
      return res.status(400).json({
        success: false,
        message: 'Email address must not exceed 50 characters.',
      });
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(trimmedEmail) || trimmedEmail.includes('..')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address (e.g. name@example.com).',
      });
    }

    const emailDomain = trimmedEmail.split('@')[1]?.toLowerCase();
    if (!emailDomain || !emailDomain.includes('.')) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email domain structure.',
      });
    }

    // Block known disposable / burner emails
    if (DISPOSABLE_EMAIL_DOMAINS.has(emailDomain)) {
      return res.status(400).json({
        success: false,
        message: 'Temporary or burner email addresses are not accepted. Please use a valid email.',
      });
    }

    // Verify domain actually has active Mail Exchange (MX) servers
    try {
      const mxRecords = await dns.promises.resolveMx(emailDomain);
      if (!mxRecords || mxRecords.length === 0) {
        return res.status(400).json({
          success: false,
          message: `The domain "@${emailDomain}" does not have active mail servers to receive emails. Please check for typos.`,
        });
      }
    } catch (dnsErr) {
      if (dnsErr.code === 'ENOTFOUND' || dnsErr.code === 'ENODATA') {
        return res.status(400).json({
          success: false,
          message: `The email domain "@${emailDomain}" does not exist. Please check for typos.`,
        });
      }
      // If network/resolver timed out or failed, log warning and allow through
      console.warn(`[DNS MX Warning] Resolver check bypassed for "@${emailDomain}": ${dnsErr.message}`);
    }

    // 5. Spam / Link Blast Heuristic
    const urlMatches = trimmedMessage.match(/https?:\/\//gi) || [];
    if (urlMatches.length > 4) {
      return res.status(400).json({
        success: false,
        message: 'Message flagged by spam firewall: excessive URL links detected.',
      });
    }

    const clientIp = (req.headers['x-forwarded-for'] || req.socket?.remoteAddress || req.ip || '').toString().split(',')[0].trim();
    const userAgent = (req.headers['user-agent'] || 'Unknown Client').toString();

    // 6. Persist to MongoDB
    const newMessage = await Message.create({
      name: trimmedName,
      email: trimmedEmail,
      subject: trimmedSubject,
      message: trimmedMessage,
      ipAddress: clientIp,
      userAgent: userAgent,
    });

    // 7. Awaited Server-side Email Dispatch (guarantees delivery before serverless freeze)
    try {
      const mailResult = await sendContactEmail({
        name: newMessage.name,
        email: newMessage.email,
        subject: newMessage.subject,
        message: newMessage.message,
        ipAddress: clientIp,
        userAgent: userAgent,
      });
      console.log('[Mailer] Contact email notification sent to owner successfully:', mailResult?.messageId);
    } catch (mailErr) {
      console.error('[Mailer] Email dispatch error:', mailErr.message);
    }

    res.status(201).json({
      success: true,
      message: 'Your message has been received. Pranav will get back to you shortly.',
      data: {
        id: newMessage._id,
        createdAt: newMessage.createdAt,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to process message transmission.' });
  }
};

export const getMessages = async (req, res) => {
  try {
    const messages = await Message.find().sort({ createdAt: -1 });
    const unreadCount = await Message.countDocuments({ isRead: false });
    res.json({
      success: true,
      count: messages.length,
      unreadCount,
      data: messages,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const toggleMessageRead = async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }

    message.isRead = !message.isRead;
    message.readAt = message.isRead ? new Date() : null;
    await message.save();

    res.json({ success: true, data: message });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const deleteMessage = async (req, res) => {
  try {
    const message = await Message.findByIdAndDelete(req.params.id);
    if (!message) {
      return res.status(404).json({ success: false, message: 'Message not found.' });
    }
    res.json({ success: true, message: 'Message removed from archive.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
