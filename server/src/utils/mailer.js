import nodemailer from 'nodemailer';

/**
 * Escapes HTML entities to prevent Stored XSS / HTML Injection in HTML emails.
 */
const escapeHtml = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
};

/**
 * Strips carriage returns and newlines to prevent SMTP Header Injection.
 */
const sanitizeHeader = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[\r\n]+/g, ' ').trim();
};

const getReceiverEmail = () => {
  return (
    process.env.MY_EMAIL ||
    process.env.CONTACT_EMAIL_RECEIVER ||
    process.env.ADMIN_EMAIL ||
    'pranavbandagle18@gmail.com'
  );
};

const createTransporter = () => {
  const isMailConfigured = process.env.SMTP_USER && process.env.SMTP_PASS;
  if (!isMailConfigured) {
    console.warn('[Mailer] SMTP credentials missing (SMTP_USER or SMTP_PASS not set).');
    return null;
  }

  const isGmail = (process.env.SMTP_HOST || '').includes('gmail') || (process.env.SMTP_USER || '').includes('@gmail.com');

  if (isGmail) {
    return nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
};

/**
 * Dispatches contact notification email to website owner.
 */
export const sendContactEmail = async ({ name, email, subject, message, ipAddress, userAgent }) => {
  const safeName = sanitizeHeader(name);
  const safeEmail = sanitizeHeader(email);
  const safeSubject = sanitizeHeader(subject || 'New Portfolio Inquiry');
  const safeIp = sanitizeHeader(ipAddress || 'Unknown IP');
  const safeUserAgent = sanitizeHeader(userAgent || 'Unknown Device');
  const timestamp = new Date().toISOString();

  const transporter = createTransporter();
  const receiver = getReceiverEmail();

  if (!transporter) {
    console.log('\n[Mailer Simulation] SMTP credentials not set. Simulated Owner Notification:');
    console.log(`[To]: ${receiver}`);
    console.log(`[From]: ${safeName} <${safeEmail}>`);
    console.log(`[Subject]: [Portfolio Contact] ${safeSubject}`);
    console.log(`[Metadata]: IP: ${safeIp} | UA: ${safeUserAgent} | Time: ${timestamp}`);
    console.log(`[Message]:\n${message}\n`);
    return { success: true, simulated: true };
  }

  try {
    const info = await transporter.sendMail({
      from: `"Portfolio Contact Form" <${process.env.SMTP_USER}>`,
      replyTo: `"${safeName}" <${safeEmail}>`,
      to: receiver,
      subject: `[Portfolio Inquiry] ${safeSubject} — from ${safeName}`,
      headers: {
        'X-Priority': '1',
        'Importance': 'high',
      },
      text: `New Direct Inquiry from ${safeName} (${safeEmail})
Subject: ${safeSubject}
Timestamp: ${timestamp}
IP: ${safeIp}
Device: ${safeUserAgent}

Message:
${message}
      `,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 24px; color: #16181B; max-width: 620px; border: 1px solid #E3DFD6; border-radius: 8px;">
          <h2 style="font-family: Georgia, serif; margin-top: 0; color: #16181B; border-bottom: 2px solid #8A6A3B; padding-bottom: 12px;">New Direct Inquiry</h2>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 14px;">
            <tr><td style="padding: 6px 0; color: #6B6F76; width: 120px;"><strong>Sender Name:</strong></td><td style="padding: 6px 0; font-weight: 600;">${escapeHtml(safeName)}</td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;"><strong>Sender Email:</strong></td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(safeEmail)}" style="color: #8A6A3B; text-decoration: none;">${escapeHtml(safeEmail)}</a></td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;"><strong>Subject:</strong></td><td style="padding: 6px 0;">${escapeHtml(safeSubject)}</td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;"><strong>Timestamp:</strong></td><td style="padding: 6px 0;">${timestamp}</td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;"><strong>IP Address:</strong></td><td style="padding: 6px 0; font-family: monospace;">${escapeHtml(safeIp)}</td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;"><strong>User Agent:</strong></td><td style="padding: 6px 0; font-family: monospace; font-size: 12px;">${escapeHtml(safeUserAgent)}</td></tr>
          </table>
          <h3 style="margin-bottom: 8px; font-size: 15px;">Message Body:</h3>
          <div style="white-space: pre-wrap; line-height: 1.6; background: #F6F4EF; padding: 16px; border-radius: 6px; border-left: 4px solid #8A6A3B; font-size: 14px;">${escapeHtml(message)}</div>
          <p style="margin-top: 20px; font-size: 12px; color: #6B6F76; border-top: 1px solid #E3DFD6; padding-top: 12px;">
            You can reply directly to this email to respond to ${escapeHtml(safeName)}.
          </p>
        </div>
      `,
    });

    // Optional Auto-Reply to Visitor
    if (process.env.ENABLE_AUTO_REPLY === 'true') {
      sendContactAutoReply({ name: safeName, email: safeEmail }).catch(err =>
        console.warn('[Mailer] Auto-reply warning:', err.message)
      );
    }

    return { success: true, messageId: info.messageId };
  } catch (err) {
    console.error('[Mailer] Contact email delivery error:', err.message);
    return { success: false, error: err.message };
  }
};

/**
 * Optional auto-reply dispatched to the visitor confirming receipt.
 */
export const sendContactAutoReply = async ({ name, email }) => {
  const safeName = sanitizeHeader(name);
  const safeEmail = sanitizeHeader(email);
  const transporter = createTransporter();

  if (!transporter) return;

  try {
    await transporter.sendMail({
      from: `"Pranav Bandagle" <${process.env.SMTP_USER}>`,
      to: safeEmail,
      subject: `Receipt Confirmation: Your message has been received`,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 24px; color: #16181B; max-width: 580px; border: 1px solid #E3DFD6; border-radius: 8px;">
          <h3 style="font-family: Georgia, serif; color: #16181B; margin-top: 0;">Thank you for getting in touch, ${escapeHtml(safeName)}</h3>
          <p style="line-height: 1.6; font-size: 14px;">
            This is an automated confirmation to let you know that your dispatch was successfully transmitted to Pranav Bandagle's inbox.
          </p>
          <p style="line-height: 1.6; font-size: 14px;">
            Pranav personally reviews technical inquiries and will respond promptly (typically within 12 to 24 hours).
          </p>
          <div style="margin-top: 24px; padding-top: 16px; border-top: 1px solid #E3DFD6; font-size: 12px; color: #6B6F76;">
            <strong>Pranav Bandagle</strong> &bull; Full Stack MERN &amp; Java Developer &bull; Mumbai, India
          </div>
        </div>
      `,
    });
  } catch (err) {
    console.warn('[Mailer] Auto-reply dispatch failed:', err.message);
  }
};

/**
 * Security Alert: Dispatches real-time security warning to owner on admin login events.
 */
export const sendAdminLoginAlert = async ({ adminUsername, ip, userAgent, type = 'success', details = '' }) => {
  const safeUsername = sanitizeHeader(adminUsername || 'admin');
  const safeIp = sanitizeHeader(ip || 'Unknown IP');
  const safeUserAgent = sanitizeHeader(userAgent || 'Unknown Device');
  const timestamp = new Date().toISOString();
  const receiver = getReceiverEmail();
  const transporter = createTransporter();

  let subject = `[Security Alert] Successful Admin Login (${safeUsername})`;
  let alertHeader = `Admin Session Authenticated`;
  let alertColor = `#2A9D8F`; // Teal / Info
  let warningMessage = `If you authorized this session, no further action is necessary. If this wasn't you, sign into your server immediately and rotate your administrator passphrase.`;

  if (type === 'failed_attempts') {
    subject = `[SECURITY WARNING] Multiple Failed Login Attempts (${safeUsername})`;
    alertHeader = `Suspicious Activity Detected`;
    alertColor = `#E76F51`; // Warning Coral
    warningMessage = `Multiple incorrect passphrase attempts were recorded. Someone may be probing your admin credentials.`;
  } else if (type === 'account_locked') {
    subject = `[CRITICAL SECURITY] Admin Account Temporarily Locked (${safeUsername})`;
    alertHeader = `Account Lockout Triggered`;
    alertColor = `#D90429`; // Red / Critical
    warningMessage = `The administrator account has reached the maximum failure threshold and is locked for 15 minutes to prevent brute-force attacks.`;
  }

  if (!transporter) {
    console.log(`\n[Mailer Simulation] SMTP credentials not set. Simulated Security Alert:`);
    console.log(`[Alert Type]: ${type.toUpperCase()}`);
    console.log(`[Subject]: ${subject}`);
    console.log(`[Details]: Admin: ${safeUsername} | IP: ${safeIp} | UA: ${safeUserAgent} | Time: ${timestamp}`);
    console.log(`[Notice]: ${warningMessage}\n`);
    return { success: true, simulated: true };
  }

  try {
    await transporter.sendMail({
      from: `"Portfolio Security Guard" <${process.env.SMTP_USER}>`,
      to: receiver,
      subject,
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; padding: 24px; color: #16181B; max-width: 600px; border: 1px solid #E3DFD6; border-radius: 8px;">
          <div style="background: ${alertColor}; color: white; padding: 12px 16px; border-radius: 6px; font-weight: bold; margin-bottom: 20px; font-size: 16px;">
            ${escapeHtml(alertHeader)}
          </div>
          <p style="font-size: 14px; line-height: 1.6;">A security event occurred on your portfolio CMS:</p>
          <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px; font-family: monospace;">
            <tr><td style="padding: 6px 0; color: #6B6F76;">Admin Account:</td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(safeUsername)}</td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;">Event Time:</td><td style="padding: 6px 0;">${timestamp}</td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;">IP Address:</td><td style="padding: 6px 0; font-weight: bold;">${escapeHtml(safeIp)}</td></tr>
            <tr><td style="padding: 6px 0; color: #6B6F76;">Device / Browser:</td><td style="padding: 6px 0;">${escapeHtml(safeUserAgent)}</td></tr>
            ${details ? `<tr><td style="padding: 6px 0; color: #6B6F76;">Details:</td><td style="padding: 6px 0;">${escapeHtml(details)}</td></tr>` : ''}
          </table>
          <div style="background: #FFF3CD; border-left: 4px solid #856404; padding: 12px; margin-top: 16px; font-size: 13px; color: #856404; border-radius: 4px;">
            <strong>Security Notice:</strong> ${warningMessage}
          </div>
        </div>
      `,
    });
  } catch (err) {
    console.error('[Mailer] Admin security alert delivery error:', err.message);
  }
};
