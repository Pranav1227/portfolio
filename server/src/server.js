import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config();

import app from './app.js';
import { connectDB, closeDB } from './config/db.js';
import Admin from './models/Admin.js';

const PORT = process.env.PORT || 5055;

/**
 * Creates initial admin account from environment variables if no admin exists.
 * Zero hardcoded portfolio or profile content.
 */
const ensureAdminUser = async () => {
  try {
    const adminCount = await Admin.countDocuments();
    if (adminCount === 0 && process.env.ADMIN_PASSWORD) {
      const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
      const adminEmail = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
      await Admin.create({
        username: adminUsername,
        email: adminEmail,
        password: process.env.ADMIN_PASSWORD,
        role: 'admin',
      });
      console.log(`[Auth] Initial admin account initialized (${adminUsername}).`);
    }
  } catch (err) {
    console.error('[Auth] Error verifying admin user:', err.message);
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await ensureAdminUser();

    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] Portfolio API listening on http://localhost:${PORT}`);
      console.log(`[Server] Network access available on http://0.0.0.0:${PORT}`);
      console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
    });

    const shutdown = async () => {
      console.log('\n[Server] Gracefully shutting down...');
      server.close(async () => {
        await closeDB();
        console.log('[Server] Database connections closed. Process terminating.');
        process.exit(0);
      });
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);

  } catch (err) {
    console.error('[Server] Failed to initialize server:', err);
    process.exit(1);
  }
};

startServer();
