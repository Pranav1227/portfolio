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
import Profile from './models/Profile.js';
import Experience from './models/Experience.js';
import Project from './models/Project.js';
import Skill from './models/Skill.js';
import Certification from './models/Certification.js';
import SocialLink from './models/SocialLink.js';
import Resume from './models/Resume.js';
import Settings from './models/Settings.js';
import CustomCommand from './models/CustomCommand.js';

const PORT = process.env.PORT || 5055;

const defaultPrinciples = [
  {
    title: 'Clean Architecture',
    description:
      'Strict separation of concerns, domain-driven boundaries, and maintainable data contracts between frontend clients and backend APIs.',
  },
  {
    title: 'Latency & Resilience',
    description:
      'Optimized database queries, indexed MongoDB/MySQL schemas, Redis distributed caching, and zero unneeded re-renders.',
  },
  {
    title: 'AI & Dual-Stack Versatility',
    description:
      'Bridging JavaScript agility with Java enterprise rigor and AI-driven automation. Production-ready across React, Node/Express, and Spring Boot.',
  },
];

const defaultRotatingRoles = [
  'MERN Stack Developer',
  'Java Full Stack Developer',
  'Spring Boot Engineer',
  'AI Systems & Automation Engineer',
  'Clean Backend Architect',
];

const ensureInitialSeed = async () => {
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    console.log('[Auto-Seed] Empty database detected. Populating with initial portfolio data...');
    
    // Create Admin with strict environment requirement
    const adminUsername = (process.env.ADMIN_USERNAME || 'admin').trim().toLowerCase();
    const adminEmail = (process.env.ADMIN_EMAIL || 'pranavbandagle18@gmail.com').trim().toLowerCase();
    let adminPassword = process.env.ADMIN_PASSWORD;

    if (!adminPassword) {
      if (process.env.NODE_ENV === 'production') {
        throw new Error('FATAL SECURITY ERROR: ADMIN_PASSWORD environment variable must be set in production before seeding.');
      }
      adminPassword = 'Pranav@Admin2026!'; // Permitted strictly in local development fallback
    }

    await Admin.create({
      username: adminUsername,
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });

    // Create Profile
    await Profile.create({
      name: 'Pranav Bandagle',
      role: 'MERN Stack & Java Full Stack Developer',
      tagline: 'B.E. Computer Engineering graduate from Mumbai specialising in MERN and Java Spring Boot, builds scalable production-ready web apps with clean architecture.',
      intro: 'Software engineer based in Mumbai, India. I specialize in designing and engineering high-throughput web applications with clean architecture, resilient REST APIs, and minimal, accessible interfaces. Proficient in both modern JavaScript/TypeScript ecosystems and Java enterprise stacks.',
      availabilityStatus: 'Available for full-time engineering opportunities',
      location: 'Mumbai, Maharashtra, India',
      email: 'pranavbandagle18@gmail.com',
      phone: '+91 8169020162',
      profileImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop',
      yearsOfExperience: '1+',
      completedProjects: '10+',
      stats: [
        { label: 'Years Experience', value: '1', suffix: '+' },
        { label: 'Production Platforms', value: '3', suffix: '+' },
        { label: 'Core Technologies', value: '12', suffix: '+' },
        { label: 'Code & Architecture Focus', value: '100', suffix: '%' },
      ],
      principles: defaultPrinciples,
      rotatingRoles: defaultRotatingRoles,
    });

    // Create Experiences
    await Experience.create([
      {
        company: 'Mytek Innovations',
        role: 'MERN Stack Developer',
        type: 'Full-time',
        startDate: 'Sept 2025',
        endDate: 'Present',
        isCurrent: true,
        description: 'Driving full stack engineering on production platforms. Architecting React frontends with modern state patterns and crafting resilient Node.js / Express / MongoDB backend services focused on clean architecture, low latency, and Redis caching layers.',
        techTags: ['React', 'Node.js', 'Express.js', 'MongoDB', 'Tailwind CSS', 'Redis', 'REST APIs', 'System Architecture'],
        order: 0,
        isVisible: true,
      },
      {
        company: 'Mytek Innovations',
        role: 'MERN Stack Developer Intern',
        type: 'Internship',
        startDate: 'June 2025',
        endDate: 'Sept 2025',
        isCurrent: false,
        description: 'Engineered modular web components, implemented external API integrations, optimized MongoDB queries for indexing efficiency, and assisted in production feature rollouts across high-traffic internal tools.',
        techTags: ['React', 'Node.js', 'MongoDB', 'JavaScript', 'Tailwind CSS', 'Git', 'Postman'],
        order: 1,
        isVisible: true,
      },
    ]);

    // Create Projects
    await Project.create([
      {
        title: 'Open4All',
        slug: 'open4all',
        company: 'Mytek Innovations',
        role: 'Full Stack Developer',
        shortDescription: 'Employee Background Verification Platform with multi-service validation, geo-tagged selfie checks, and automated PDF reporting.',
        longDescription: 'Open4All is an enterprise-grade background verification platform engineered to streamline candidate onboarding. It handles end-to-end credential checks across Identity, Address, CIBIL financial creditworthiness, Legal court records, and past Employment. It incorporates anti-spoofing geo-tagged selfie validation and generates dynamic tamper-resistant verification certificates in real time.',
        bulletPoints: [
          'Engineered multi-service verification pipelines covering Identity (Aadhaar/PAN), Address, CIBIL credit score, Legal records, and Employment history.',
          'Built geo-tagged selfie address verification with real-time GPS coordinates and client-side camera validation.',
          'Developed structured feedback loops for previous employer references with automated follow-up triggers.',
          'Implemented high-speed dynamic PDF reporting using server-side HTML-to-PDF rendering in Node.js.',
          'Designed reusable, responsive component architecture with Tailwind CSS and React.',
          'Integrated Redis caching to reduce database query loads by over 40% on repeated profile evaluations.'
        ],
        techTags: ['MERN', 'Tailwind CSS', 'JWT', 'Redis', 'Node.js', 'Express.js', 'MongoDB'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1200&auto=format&fit=crop',
            caption: 'Verification Pipeline Dashboard & Analytics'
          },
          {
            url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=1200&auto=format&fit=crop',
            caption: 'Candidate Verification Status & Audit Trail'
          }
        ],
        liveLink: 'https://www.open4all.in/',
        githubLink: '',
        featured: true,
        order: 0,
        isVisible: true,
      },
      {
        title: 'Borade AI',
        slug: 'borade-ai',
        company: 'Mytek Innovations',
        role: 'Full Stack Developer',
        shortDescription: 'AI Website Intelligence & Multi-Channel Marketing Platform for automated SEO auditing and social content generation.',
        longDescription: 'Borade AI is an intelligent platform designed to elevate online presence. It deep-scans client websites to evaluate SEO ranking factors, meta tags, and accessibility bottlenecks, while diagnosing structural strengths and weaknesses. It features multimodal generative AI tooling to create customized marketing images, copy, and videos, paired with automated scheduling pipelines across major social graphs.',
        bulletPoints: [
          'Built automated SEO audit engine parsing websites for crawlability, performance, and ranking factors.',
          'Implemented algorithmic analysis reporting clear strengths, competitive weaknesses, and actionable remediations.',
          'Integrated generative AI APIs for automatic generation of targeted imagery, copy, and promotional videos.',
          'Developed full multi-platform OAuth integrations with LinkedIn, Instagram, Facebook, YouTube, X (Twitter), and Pinterest.',
          'Created scheduled publishing pipeline with background job workers for automated content distribution.',
          'Structured centralized Redux state management and resilient Express micro-services for third-party API rate limits.'
        ],
        techTags: ['MERN', 'Tailwind CSS', 'JWT', 'Redux', 'Node.js', 'Express', 'MongoDB'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=1200&auto=format&fit=crop',
            caption: 'AI Content Generation & Automation Suite'
          },
          {
            url: 'https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?q=80&w=1200&auto=format&fit=crop',
            caption: 'Website SEO Audit & Structural Diagnostics'
          }
        ],
        liveLink: 'https://www.borade.ai/',
        githubLink: '',
        featured: true,
        order: 1,
        isVisible: true,
      },
      {
        title: 'Exam Point',
        slug: 'exam-point',
        company: 'Personal Project',
        role: 'Sole Architect & Developer',
        shortDescription: 'Full-stack exam platform with authentication, role-based access, dynamic assessment modules, and real-time candidate feedback.',
        longDescription: 'Exam Point is an enterprise-level dynamic assessment management platform. It features strict role-based access control, allowing institutions and recruiters to construct complex time-gated examinations with automated scoring. The backend is engineered with Java Spring Boot and Hibernate with relational MySQL schema design, paired with an Angular single-page frontend.',
        bulletPoints: [
          'Engineered secure JWT authentication and role-based access controls for Administrators, Examiners, and Candidates.',
          'Developed dynamic exam generation engine with timed sections, negative marking logic, and randomized question banks.',
          'Implemented real-time bidirectional messaging channel for instant candidate clarification and proctor announcements.',
          'Built high-performance RESTful APIs using Java Spring Boot, Spring Security, and Hibernate ORM.',
          'Architected normalized relational schema in MySQL with optimized transactional integrity for concurrent submissions.',
          'Created responsive, modular client application in Angular with reactive forms and route guards.'
        ],
        techTags: ['Java', 'Spring Boot', 'MySQL', 'Angular', 'REST API', 'Hibernate', 'JWT'],
        images: [
          {
            url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=80&w=1200&auto=format&fit=crop',
            caption: 'Dynamic Examination Console & Timer Interface'
          },
          {
            url: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=80&w=1200&auto=format&fit=crop',
            caption: 'Examiner Management & Candidate Assessment Analytics'
          }
        ],
        liveLink: '',
        githubLink: 'https://github.com/Pranav1227/Exam_Point',
        featured: true,
        order: 2,
        isVisible: true,
      },
    ]);

    // Create Skills
    await Skill.create([
      {
        category: 'MERN Stack',
        order: 0,
        isVisible: true,
        items: [
          { name: 'MongoDB', level: 'Advanced' },
          { name: 'Express.js', level: 'Advanced' },
          { name: 'React.js', level: 'Advanced' },
          { name: 'Node.js', level: 'Advanced' },
        ],
      },
      {
        category: 'Frontend Engineering',
        order: 1,
        isVisible: true,
        items: [
          { name: 'JavaScript (ES6+)', level: 'Advanced' },
          { name: 'Tailwind CSS', level: 'Advanced' },
          { name: 'HTML5 & CSS3', level: 'Advanced' },
          { name: 'Bootstrap', level: 'Proficient' },
          { name: 'Framer Motion', level: 'Proficient' },
        ],
      },
      {
        category: 'Java Ecosystem',
        order: 2,
        isVisible: true,
        items: [
          { name: 'Java (Core & Advanced)', level: 'Advanced' },
          { name: 'Spring Boot', level: 'Proficient' },
          { name: 'Angular', level: 'Proficient' },
          { name: 'MySQL', level: 'Advanced' },
          { name: 'Hibernate / JPA', level: 'Proficient' },
        ],
      },
      {
        category: 'Tools & Architecture',
        order: 3,
        isVisible: true,
        items: [
          { name: 'Git & GitHub', level: 'Advanced' },
          { name: 'Redis', level: 'Proficient' },
          { name: 'Postman', level: 'Advanced' },
          { name: 'RESTful Architecture', level: 'Advanced' },
          { name: 'VS Code & Eclipse', level: 'Advanced' },
        ],
      },
    ]);

    // Create Certifications
    await Certification.create([
      {
        title: 'Java Full Stack Developer',
        issuer: 'Edu Bridge Learning Pvt Ltd',
        issueDate: '2024',
        description: 'Comprehensive industry certification covering core Java, enterprise Spring Boot, Hibernate, microservices architecture, and SQL database management.',
        certificateImage: 'https://images.unsplash.com/photo-1589330694653-dad6bc0140fa?q=80&w=800&auto=format&fit=crop',
        certificateUrl: 'https://www.edubridgeindia.com/',
        order: 0,
        isVisible: true,
      },
      {
        title: 'Web Development',
        issuer: 'ShapeAI',
        issueDate: '2023',
        description: 'Full-stack web engineering program with rigorous practical projects covering JavaScript fundamentals, React component lifecycles, and Node.js APIs.',
        certificateImage: 'https://images.unsplash.com/photo-1546410531-bb4caa6b424d?q=80&w=800&auto=format&fit=crop',
        certificateUrl: '',
        order: 1,
        isVisible: true,
      },
    ]);

    // Create Social Links
    await SocialLink.create([
      {
        platform: 'LinkedIn',
        url: 'https://www.linkedin.com/in/pranav-bandagle-a104b1283/',
        order: 0,
        isVisible: true,
      },
      {
        platform: 'GitHub',
        url: 'https://github.com/Pranav1227',
        order: 1,
        isVisible: true,
      },
      {
        platform: 'Instagram',
        url: 'https://www.instagram.com/pranav.5.1',
        order: 2,
        isVisible: true,
      },
      {
        platform: 'Email',
        url: 'mailto:pranavbandagle18@gmail.com',
        order: 3,
        isVisible: true,
      },
    ]);

    // Create Resume Record
    await Resume.create({
      title: 'Pranav Bandagle - Resume (Latest)',
      fileUrl: '/uploads/Pranav_Bandagle_Resume.pdf',
      fileName: 'Pranav_Bandagle_Resume.pdf',
      version: '2026.1',
      isActive: true,
    });

    // Create Settings
    await Settings.create({
      siteTitle: 'Pranav Bandagle — Full Stack MERN & Java Developer',
      tagline: 'MERN Stack & Java Full Stack Developer based in Mumbai, India',
      seoDescription: 'Pranav Bandagle - Full Stack MERN & Java Developer based in Mumbai, India. Building scalable, resilient, production-grade web systems with clean architecture.',
      accentColor: '#C9A87C',
      accentColorLight: '#8A6A3B',
      themeDefault: 'dark',
      footerText: 'Crafted with precision, clean architecture, and editorial minimalism.',
    });

    console.log('[Auto-Seed] Initial portfolio records ready.');
  }

  // Ensure default custom terminal commands are seeded in DB
  const commandCount = await CustomCommand.countDocuments();
  if (commandCount === 0) {
    console.log('[Auto-Seed] Seeding custom terminal commands into database...');
    await CustomCommand.create([
      {
        name: 'architecture',
        alias: 'arch',
        description: 'Core production design patterns & system principles',
        category: 'Engineering',
        isVisible: true,
        order: 0,
        output: `• Pattern:  Separation of Concerns (Controller -> Service -> Model)
• APIs:     Idempotent REST handlers, Zod & express-validator schemas
• Database: MongoDB with indexed queries & strict Mongoose models
• Security: Helmet headers, rate-limiting, bcrypt hashing, JWT auth`,
      },
      {
        name: 'stats',
        alias: 'specs',
        description: 'System telemetry, Lighthouse & audit metrics',
        category: 'System',
        isVisible: true,
        order: 1,
        output: `• Lighthouse Score: Performance 99 | A11y 100 | Best Practices 100
• Response Target:  P99 <20ms API latency
• Runtime Specs:    Vite 5 Core, Node.js, Spring Boot, MongoDB`,
      },
      {
        name: 'stack',
        alias: 'stk',
        description: 'List full stack architectural toolchain & runtime specs',
        category: 'Engineering',
        isVisible: true,
        order: 2,
        output: `PRANAV CORE ENGINEERING RUNTIME STACK:
• Primary Languages: JavaScript (ES6+), TypeScript, Java (Core & Advanced)
• Frontend Tier:     React 18, Tailwind CSS, Framer Motion
• Backend Services:  Node.js (Express), Java Spring Boot
• Persistence:       MongoDB (Indexed), MySQL (ACID Transactions)
• DevOps & Testing:  Postman, Git/GitHub, Vite 5, RESTful Architecture`,
      },
      {
        name: 'certifications',
        alias: 'cert',
        description: 'View accredited professional developer certifications',
        category: 'Credentials',
        isVisible: true,
        order: 3,
        output: `ACCREDITED PROFESSIONAL CERTIFICATIONS:
• Java Full Stack Developer (Edu Bridge Learning, 2024)
    Microservices, Spring Boot, Hibernate ORM, and enterprise SQL schemas.
• Web Development Specialization (ShapeAI, 2023)
    Full-stack JavaScript fundamentals, React component lifecycles, and Node APIs.`,
      },
      {
        name: 'coffee',
        alias: 'cf',
        description: 'Developer fuel status & caffeine telemetry',
        category: 'System',
        isVisible: true,
        order: 4,
        output: `[SYSTEM FUEL METRICS]
• Caffeine Level:      88% (Espresso Roasted)
• Code Output Status:  High Velocity & Zero Unneeded Re-renders
• Architecture State:  Clean boundaries & resilient APIs`,
      },
      {
        name: 'socials',
        alias: 'links',
        description: 'Direct social channels & profile links',
        category: 'General',
        isVisible: true,
        order: 5,
        output: `• GitHub:   https://github.com/Pranav1227
• LinkedIn: https://linkedin.com/in/pranav-bandagle
• Email:    pranavbandagle18@gmail.com`,
      },
    ]);
  }

  // Sync principles and rotatingRoles to existing Profile in database if missing
  const existingProfile = await Profile.findOne();
  if (existingProfile) {
    let updated = false;
    if (!existingProfile.principles || existingProfile.principles.length === 0) {
      existingProfile.principles = defaultPrinciples;
      updated = true;
    }
    if (!existingProfile.rotatingRoles || existingProfile.rotatingRoles.length === 0) {
      existingProfile.rotatingRoles = defaultRotatingRoles;
      updated = true;
    }
    if (updated) {
      await existingProfile.save();
      console.log('[Auto-Seed] Synced principles and rotatingRoles to Profile in database.');
    }
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await ensureInitialSeed();
    
    const server = app.listen(PORT, '0.0.0.0', () => {
      console.log(`[Server] Pranav Portfolio API listening on http://localhost:${PORT}`);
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
