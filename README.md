# Pranav Bandagle — Portfolio & Content Management System

> Production-grade, fully dynamic personal portfolio and administrative CMS for **Pranav Bandagle** (Full Stack MERN & Java Developer, Mumbai, India).
> Built with a strict editorial matte aesthetic, smooth Lenis scrolling, line-by-line masked typography reveals, an interactive database-driven developer terminal, and an administrative control panel.

---

## 1. Architectural Stack

### Frontend (`/client`)
- **Framework**: React 18 + Vite
- **Styling**: Tailwind CSS with CSS variable design tokens (matte dark default + editorial light mode)
- **Typography**: Instrument Serif (headings), Geist (body), JetBrains Mono (labels & terminal)
- **Animation & Motion**: Framer Motion, Lenis (smooth scroll synced with motion), magnetic physics
- **Routing**: React Router v6
- **Forms & Validation**: React Hook Form + Zod
- **API Client**: Axios with JWT interceptors
- **SEO & Meta**: React Helmet Async, Open Graph, Twitter Cards, JSON-LD Schema, Sitemap, Robots

### Backend (`/server`)
- **Runtime & Server**: Node.js (ES Modules) + Express
- **Database**: MongoDB via Mongoose with embedded `mongodb-memory-server` fallback for zero-configuration local development
- **Authentication**: JWT (JSON Web Tokens) + bcryptjs salted hashing
- **Security**: Helmet HTTP headers, CORS whitelisting, Express Rate Limiter, honeypot spam protection
- **File Assets**: Multer + Cloudinary (with local disk storage fallback)
- **Email Notifications**: Nodemailer (with non-blocking background dispatch)

---

## 2. Design System & Aesthetics

- **Dark Mode (Default)**:
  - Background: `#0F1012`
  - Surface: `#17191C`
  - Border: `#26292E`
  - Text: `#ECEAE4`
  - Muted: `#8C9097`
  - Accent: `#C9A87C`
- **Light Mode**:
  - Background: `#F6F4EF`
  - Surface: `#FFFFFF`
  - Border: `#E3DFD6`
  - Text: `#16181B`
  - Muted: `#6B6F76`
  - Accent: `#8A6A3B`
- **Dynamic Theming**: The accent color can be updated from the Admin Panel (`/admin`) and dynamically adjusts the global CSS variables in real time.

---

## 3. Directory Structure

```
portfolio/
├── package.json               # Root monorepo workspace runner scripts
├── .gitignore                 # Git ignore configuration
├── README.md                  # Project documentation
│
├── client/                    # Frontend React 18 application
│   ├── package.json
│   ├── vite.config.js         # Chunk splitting & proxy configuration
│   ├── tailwind.config.js     # CSS variable color mapping & typography
│   ├── index.html             # Google Fonts, OpenGraph, JSON-LD Schema & meta tags
│   ├── vercel.json            # Vercel deployment & rewrite rules
│   ├── public/
│   │   ├── favicon.svg        # Editorial monogram favicon
│   │   ├── robots.txt         # Crawler indexing rules
│   │   ├── sitemap.xml        # Sitemap for search engines
│   │   └── resume.pdf         # Static fallback resume
│   └── src/
│       ├── main.jsx
│       ├── App.jsx            # Routing and provider wrappers
│       ├── index.css          # CSS custom properties & scrollbars
│       ├── components/
│       │   ├── common/        # Navbar, Footer, SmoothScroll, Cursor, etc.
│       │   ├── home/          # Hero, Marquee, About, Timeline, Projects, etc.
│       │   └── admin/         # AdminLayout, Toast, ConfirmDialog, ProtectedRoute
│       ├── context/           # ThemeContext, SettingsContext, AuthContext
│       ├── pages/             # HomePage, ProjectDetailPage, NotFoundPage
│       │   └── admin/         # AdminLogin, AdminDashboard
│       └── services/          # api.js Axios client
│
└── server/                    # Backend Node.js / Express API
    ├── package.json
    ├── .env.example           # Environment template
    ├── uploads/               # Local asset upload directory
    └── src/
        ├── app.js             # Express app, middleware, routes
        ├── server.js          # DB connection, auto-seed, port listener
        ├── config/
        │   └── db.js          # MongoDB connection with memory-server fallback
        ├── models/            # Admin, Profile, Experience, Project, Skill, etc.
        ├── controllers/       # CRUD logic for all models
        ├── routes/            # REST API endpoints
        ├── middleware/        # JWT auth protection & rate limiters
        ├── utils/             # Multer upload & Nodemailer dispatch
        └── scripts/
            └── seed.js        # Standalone database seed script
```

---

## 4. Local Setup & Quickstart

### Prerequisites
- **Node.js**: v18.0.0 or later
- **npm**: v9.0.0 or later
- **MongoDB**: Local MongoDB instance (or rely on the automated embedded memory fallback)

### Step 1: Clone Repository & Install Dependencies
```bash
git clone https://github.com/Pranav1227/portfolio.git
cd portfolio

# Install client dependencies
npm --prefix client install

# Install server dependencies
npm --prefix server install
```

### Step 2: Configure Environment Variables
Create `.env` inside `/server` based on `.env.example`:

**Server (`server/.env`):**
```env
PORT=5055
NODE_ENV=development
CLIENT_URL=http://localhost:5185
MONGO_URI=mongodb://localhost:27017/pranav_portfolio

JWT_SECRET=your_super_secret_jwt_key_min_64_characters
JWT_EXPIRES_IN=7d

ADMIN_USERNAME=your_admin_username
ADMIN_EMAIL=your_email@example.com
ADMIN_PASSWORD=your_secure_admin_password

# Optional Cloudinary Storage
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Optional SMTP Notifications
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password
CONTACT_EMAIL_RECEIVER=your_email@example.com
```

**Client (`client/.env`):**
```env
VITE_API_BASE_URL=
```
*(Leave blank for local development to use Vite's built-in proxy at `/api`)*

### Step 3: Run the Application
Run both server and client in separate terminals:

```bash
# Terminal 1: Backend API
cd server
npm run dev

# Terminal 2: Frontend Client
cd client
npm run dev
```

- Public Portfolio: [http://localhost:5185](http://localhost:5185)
- Admin Panel: [http://localhost:5185/admin](http://localhost:5185/admin)
- Backend API Health: [http://localhost:5055/api/health](http://localhost:5055/api/health)

---

## 5. Admin Control Panel

Access the administration dashboard at `/admin/login`:

- **Credentials**: Defined securely via your `ADMIN_USERNAME` / `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables in your server configuration.
- **Security**: Protected with salted bcrypt password hashing, JWT session expiration, strict HTTP security headers, and rate-limited brute-force protection.

### Features in Control Panel:
1. **Profile & Hero**: Edit full name, role, availability badge, intro manifesto, location, direct contacts, stats counters, and profile picture.
2. **Experience**: Add, edit, delete, reorder, or toggle visibility of professional history.
3. **Projects**: Manage portfolio case studies, upload gallery images, configure bullet points, GitHub links, and live links.
4. **Skills**: Categorize skills (MERN, Frontend, Java, Architecture) with proficiency ratings.
5. **Certifications**: Add and update certifications with certificate image viewer.
6. **Social Channels**: Manage public social links and coordinates.
7. **Resume Management**: Upload and replace the active PDF resume anytime.
8. **Site Settings**: Customize the accent color with live preview, change default theme, configure SEO meta tags, and footer colophon.
9. **Inquiries Inbox**: Read, mark unread, and manage contact inquiries submitted via the public form.
10. **Security**: Update the admin passphrase securely.

---

## 6. Interactive Developer Terminal

On the public site, visit the **Developer Terminal** (`#terminal`) to interact with dynamic commands:
- `help` — Lists all available terminal instructions.
- `about` — Prints bio and architecture manifesto from the database.
- `skills` — Lists skills categorized by domain.
- `projects` — Lists case studies and live deployments.
- `experience` — Displays engineering timeline.
- `contact` — Outputs direct contact coordinates.
- `theme` — Toggles between Dark and Light mode.
- `date` — Outputs current ISO timestamp.
- `clear` — Wipes the console buffer.
- `Up / Down Arrows` — Cycle through command history.

---

## 7. Deployment Guide

### Database (MongoDB Atlas Free Tier)
1. Create a free M0 cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write privileges.
3. In Network Access, allow IP access (`0.0.0.0/0` for cloud hosting).
4. Copy the connection string: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/pranav_portfolio?retryWrites=true&w=majority`.

### Backend Deployment (Render Free Web Service)
1. Push repository to GitHub.
2. In Render, select **New Web Service** and connect your repository.
3. Set **Root Directory**: `server`.
4. Set **Build Command**: `npm install`.
5. Set **Start Command**: `node src/server.js`.
6. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `MONGO_URI`: *Your MongoDB connection string*
   - `JWT_SECRET`: *A secure random 64-character string*
   - `ADMIN_USERNAME`: *Your chosen username*
   - `ADMIN_PASSWORD`: *Your chosen strong password*
   - `CLIENT_URL`: `https://your-portfolio.vercel.app`
   - `ALLOWED_ORIGIN`: `https://your-portfolio.vercel.app`
7. Click **Deploy**. Note your service URL (e.g. `https://pranav-portfolio-backend.onrender.com`).

### Frontend Deployment (Vercel)
1. In Vercel, import your GitHub repository.
2. Set **Root Directory** to `client`.
3. Framework Preset: **Vite**.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Add Environment Variable:
   - `VITE_API_BASE_URL`: `https://pranav-portfolio-backend.onrender.com/api`
7. Click **Deploy**.

---

## 8. Quality & Security Standards

- [x] **Zero Hard-Coded Content**: All dynamic data fetched from API with fallback states.
- [x] **Security**: Rate limiting on login and contact forms, bcrypt salt hashing, JWT authorization headers, Helmet security headers, sanitized uploads.
- [x] **SEO Optimized**: Full Open Graph, Twitter Cards, Schema.org JSON-LD Person markup, dynamic Helmet tags, and robots.txt.
- [x] **Accessibility**: High-contrast AA compliance, semantic HTML, ARIA labels, keyboard navigation support.
- [x] **Performance**: Vite manual chunking for optimal load times, asset lazy-loading, and responsive image handling.
- [x] **Responsive**: Optimized across mobile (360px), tablet (768px), desktop (1024px), and ultra-wide screens (1440px+).
