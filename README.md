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
- **SEO & Meta**: React Helmet Async, Open Graph, Twitter Cards, Sitemap, Robots

### Backend (`/server`)
- **Runtime & Server**: Node.js (ES Modules) + Express
- **Database**: MongoDB via Mongoose with embedded `mongodb-memory-server` fallback for zero-configuration local development
- **Authentication**: JWT (JSON Web Tokens) + bcryptjs salted hashing
- **Security**: Helmet HTTP headers, CORS whitelisting, Express Rate Limiter, honeypot spam protection
- **File Assets**: Multer + Cloudinary (with local disk storage fallback)
- **Email Notifications**: Nodemailer (with non-blocking background dispatch)

---

## 2. Strict Editorial Design System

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
- **Customization**: The accent color can be updated from the Admin Panel (`/admin`) and dynamically adjusts the global CSS variables on the live site.
- **Forbidden Elements Strictly Avoided**: No neon, no glassmorphism, no gradient text, no emoji, and no generic icon-in-circle cards.

---

## 3. Directory Structure

```
c:\Mytek\pranav\
├── package.json               # Root monorepo workspace runner scripts
├── .gitignore                 # Git ignore configuration
├── README.md                  # Complete documentation
│
├── client/                    # Frontend React 18 application
│   ├── package.json
│   ├── vite.config.js         # Chunk splitting & proxy configuration
│   ├── tailwind.config.js     # CSS variable color mapping & typography
│   ├── index.html             # Google Fonts & initial meta tags
│   ├── .env.example
│   ├── vercel.json            # Vercel deployment & rewrite rules
│   ├── public/
│   │   ├── favicon.svg        # Editorial monogram favicon
│   │   ├── robots.txt
│   │   ├── sitemap.xml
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
    ├── .env.example
    ├── render.yaml            # Render deployment blueprint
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
- **Node.js**: v18.0.0 or later (Tested on Node v22.19.0)
- **npm**: v9.0.0 or later

### Step 1: Install Dependencies
From the repository root:
```bash
# Root runner
npm install

# Client dependencies
npm --prefix client install

# Server dependencies
npm --prefix server install
```

### Step 2: Configure Environment Variables
Copy `.env.example` to `.env` in both `/server` and `/client`:

**Server (`server/.env`):**
```env
PORT=5055
NODE_ENV=development
CLIENT_URL=http://localhost:5185
MONGO_URI=mongodb://localhost:27017/pranav_portfolio

JWT_SECRET=pranav_portfolio_super_secure_jwt_secret_key_2026_dev_prod
JWT_EXPIRES_IN=7d

ADMIN_USERNAME=admin
ADMIN_EMAIL=pranavbandagle18@gmail.com
ADMIN_PASSWORD=Pranav@Admin2026!

# Optional Cloudinary (If omitted, uploads save to /uploads)
CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=

# Optional SMTP (If omitted, inquiries log to server console)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
CONTACT_EMAIL_RECEIVER=pranavbandagle18@gmail.com
```

**Client (`client/.env`):**
```env
VITE_API_BASE_URL=
```
*(Leave blank for local development to use Vite's built-in proxy at `/api`)*

### Step 3: Populate Database (Seed)
The server contains an **automatic initial seed** on startup if no records are found. You can also run the seed script directly anytime:
```bash
npm run seed
```

### Step 4: Run the Application
Run both server and client concurrently:
```bash
npm run dev
```
Or individually in separate terminals:
```bash
# Terminal 1: Backend API
npm run dev:server

# Terminal 2: Frontend Client
npm run dev:client
```

- Public Portfolio: [http://localhost:5185](http://localhost:5185)
- Admin Panel: [http://localhost:5185/admin](http://localhost:5185/admin)
- Backend API Health: [http://localhost:5055/api/health](http://localhost:5055/api/health)

---

## 5. Admin Panel & Seed Credentials

Navigate to [http://localhost:5185/admin/login](http://localhost:5185/admin/login):

- **Username / Identifier**: `admin` (or `pranavbandagle18@gmail.com`)
- **Passphrase**: `Pranav@Admin2026!`

### Features in Control Panel:
1. **Profile & Hero**: Edit full name, role, availability badge, intro manifesto, location, direct contacts, stats counters, and profile picture.
2. **Experience**: Add, edit, delete, reorder (Up/Down), or toggle visibility of professional history.
3. **Projects**: Manage portfolio case studies, upload gallery images, configure bullet points, GitHub links, and live links.
4. **Skills**: Categorize skills (MERN, Frontend, Java, Architecture) with proficiency ratings.
5. **Certifications**: Add and update certifications with certificate image viewer.
6. **Social Channels**: Manage public social links and coordinates.
7. **Resume Management**: Upload and replace the active PDF resume anytime.
8. **Site Settings**: Customize the accent color with live preview, change default theme, configure SEO meta tags, and footer colophon.
9. **Inquiries Inbox**: Read, mark unread, and manage contact inquiries submitted via the public form.
10. **Security**: Update the admin passphrase.

---

## 6. Interactive Developer Terminal

On the public site, visit the **Developer Terminal** (`#terminal`) to interact with dynamic commands:
- `help` — Lists all available terminal instructions.
- `about` — Prints Pranav's bio and architecture manifesto from the database.
- `skills` — Lists skills categorized by domain.
- `projects` — Lists case studies and live deployments.
- `experience` — Displays engineering timeline.
- `contact` — Outputs direct contact coordinates.
- `theme` — Toggles between Dark and Light mode.
- `date` — Outputs current ISO timestamp.
- `clear` — Wipes the console buffer.
- `Up / Down Arrows` — Cycle through command history.

---

## 7. Deployment Instructions

### 1. MongoDB Atlas Setup
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user with read/write privileges.
3. In Network Access, allow IP access (e.g. `0.0.0.0/0` for cloud deployment).
4. Copy the connection string: `mongodb+srv://<username>:<password>@cluster0.mongodb.net/pranav_portfolio?retryWrites=true&w=majority`.

### 2. Backend Deployment (Render)
1. Push repository to GitHub.
2. In Render, select **New Web Service** and connect your repository.
3. Root Directory: `server`.
4. Build Command: `npm install`.
5. Start Command: `npm start`.
6. Add Environment Variables:
   - `NODE_ENV`: `production`
   - `PORT`: `5000`
   - `CLIENT_URL`: `https://your-portfolio.vercel.app`
   - `MONGO_URI`: *Your MongoDB Atlas connection string*
   - `JWT_SECRET`: *A secure random string*
   - `ADMIN_USERNAME`: `admin`
   - `ADMIN_PASSWORD`: *Your chosen strong password*
   - *(Optional)* `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
7. Click **Deploy**. Note your service URL (e.g. `https://pranav-portfolio-api.onrender.com`).

### 3. Frontend Deployment (Vercel)
1. In Vercel, import your GitHub repository.
2. Set Root Directory to `client`.
3. Framework Preset: **Vite**.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Add Environment Variable:
   - `VITE_API_BASE_URL`: `https://pranav-portfolio-api.onrender.com/api`
7. Click **Deploy**. Vercel will build and host your portfolio with global edge caching and SPA routing rewrite support via `client/vercel.json`.

---

## 8. Quality & Security Checklist

- [x] **Zero Hard-Coded Content**: All dynamic data fetched from API with fallback skeletons.
- [x] **Security**: Rate limiting on login and contact forms, bcrypt salt hashing, JWT authorization headers, helmet security headers, sanitized uploads.
- [x] **Accessibility**: High-contrast AA compliance, semantic HTML, ARIA labels on buttons and navigation, keyboard navigation support.
- [x] **Performance**: Vite manual chunking for optimal load times, asset lazy-loading, and responsive image handling.
- [x] **Responsive**: Hand-tested mobile navigation drawer, fluid typography, and adaptive layouts across mobile (360px), tablet (768px), desktop (1024px), and ultra-wide screens (1440px+).

