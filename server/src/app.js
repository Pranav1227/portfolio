import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import path from 'path';
import rateLimit from 'express-rate-limit';

// Import Routes
import authRoutes from './routes/authRoutes.js';
import profileRoutes from './routes/profileRoutes.js';
import experienceRoutes from './routes/experienceRoutes.js';
import projectRoutes from './routes/projectRoutes.js';
import skillRoutes from './routes/skillRoutes.js';
import certificationRoutes from './routes/certificationRoutes.js';
import socialRoutes from './routes/socialRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';
import settingsRoutes from './routes/settingsRoutes.js';
import messageRoutes from './routes/messageRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import terminalRoutes from './routes/terminalRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import commandRoutes from './routes/commandRoutes.js';

const app = express();

// Trust reverse proxies (Cloudflare, Nginx, Vercel) for accurate client IP resolution
app.set('trust proxy', 1);

// 1. Comprehensive HTTP Security Headers via Helmet
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: { action: 'deny' }, // Anti-clickjacking: prevents embedding in any iframe
    hidePoweredBy: true,
    hsts: {
      maxAge: 31536000,
      includeSubDomains: true,
      preload: true,
    },
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        frameAncestors: ["'none'"],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
      },
    },
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  })
);

// 2. Strict CORS Configuration
const allowedOrigins = [
  'http://localhost:5185',
  'http://localhost:5173',
  'http://localhost:3000',
  process.env.CLIENT_URL,
  process.env.ALLOWED_ORIGIN,
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. mobile apps, curl, server-to-server)
      if (!origin) return callback(null, true);

      // Exact domain match
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      // In non-production, allow localhost, 127.0.0.1, and private LAN IP ranges (192.168.x.x, 10.x.x.x, 172.16-31.x.x, *.local)
      if (process.env.NODE_ENV !== 'production') {
        const isLocalOrLan =
          /^https?:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+\.\d+|[\w-]+\.local)(:\d+)?$/.test(
            origin
          );
        if (isLocalOrLan) {
          return callback(null, true);
        }
      }

      return callback(new Error('Blocked by CORS security policy.'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  })
);

// 3. Body Parser with Tight Limits (Buffer Overflow / Memory DoS defense)
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// 4. NoSQL Operator Sanitization Middleware
// Recursively strips any keys beginning with '$' or containing '.' from user input
const sanitizeNoSQL = (target) => {
  if (!target || typeof target !== 'object') return target;
  if (Array.isArray(target)) {
    return target.map(sanitizeNoSQL);
  }
  for (const key of Object.keys(target)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete target[key];
    } else if (typeof target[key] === 'object') {
      sanitizeNoSQL(target[key]);
    }
  }
  return target;
};

app.use((req, res, next) => {
  if (req.body) sanitizeNoSQL(req.body);
  if (req.query) sanitizeNoSQL(req.query);
  if (req.params) sanitizeNoSQL(req.params);
  next();
});

// 5. Global API Rate Limiting (Prevents API abuse / scraping floods)
const globalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 400, // 400 requests per 15 minutes per IP
  message: {
    success: false,
    message: 'Global rate limit exceeded from this IP. Please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api/', globalApiLimiter);

// 5b. HTTP Cache-Control headers on public GET endpoints for high throughput and fast repeat visits
app.use('/api', (req, res, next) => {
  if (req.method === 'GET' && !req.path.startsWith('/auth') && !req.path.startsWith('/contact')) {
    res.set('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
  }
  next();
});

// Logger
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Static folder for local uploads
const uploadsPath = path.resolve(process.cwd(), 'uploads');
app.use('/uploads', express.static(uploadsPath));

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'operational',
    service: 'Pranav Bandagle Portfolio API',
    timestamp: new Date().toISOString(),
  });
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/experiences', experienceRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/skills', skillRoutes);
app.use('/api/certifications', certificationRoutes);
app.use('/api/socials', socialRoutes);
app.use('/api/resume', resumeRoutes);
app.get('/resume', (req, res) => res.redirect('/api/resume/download'));
app.use('/api/settings', settingsRoutes);
app.use('/api/contact', messageRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/terminal', terminalRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/commands', commandRoutes);

// 404 Handler for API
app.use('/api/*', (req, res) => {
  res.status(404).json({ success: false, message: 'API Endpoint not found.' });
});

// 6. Hardened Global Error Handler (No stack trace or internal message leakage in production)
app.use((err, req, res, next) => {
  if (err.message === 'Blocked by CORS security policy.') {
    return res.status(403).json({ success: false, message: err.message });
  }

  console.error('[API Error]', err.stack || err.message);

  const statusCode = err.status || 500;
  const isProd = process.env.NODE_ENV === 'production';
  const message = isProd && statusCode === 500 ? 'Internal Server Error' : (err.message || 'Internal Server Error');

  res.status(statusCode).json({
    success: false,
    message,
  });
});

export default app;
