import Profile from '../models/Profile.js';
import Experience from '../models/Experience.js';
import Project from '../models/Project.js';
import Skill from '../models/Skill.js';

export const handleAIChat = async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!prompt || typeof prompt !== 'string') {
      return res.status(400).json({ success: false, message: 'Prompt query required.' });
    }

    if (prompt.length > 500) {
      return res.status(400).json({ success: false, message: 'Prompt exceeds 500 character limit.' });
    }

    const query = prompt.toLowerCase();

    // Fetch live portfolio data to ground answers
    const [profile, experiences, projects, skills] = await Promise.all([
      Profile.findOne(),
      Experience.find({ isVisible: true }).sort({ order: 1 }),
      Project.find({ isVisible: true }),
      Skill.find({ isVisible: true }),
    ]);

    let reply = '';
    let suggestions = [];
    let relatedProject = null;

    if (query.includes('open4all') || query.includes('background') || query.includes('verification')) {
      reply = `Open4All is an enterprise-grade employee background verification platform engineered by Pranav Bandagle at Mytek Innovations.

Key Architectural Highlights:
• Multi-Service Validation: Identity (Aadhaar & PAN verification), Address, CIBIL credit scoring, Legal court records, and past Employment.
• Anti-Spoofing Address Check: Captures geo-tagged selfies with browser GPS coordinates and anti-spoofing verification.
• Dynamic PDF Reporting: High-speed server-side HTML-to-PDF rendering engine in Node.js.
• Performance & Caching: Integrated Redis caching layer, reducing MongoDB read latency on repeated candidate evaluations.
• Tech Stack: MERN (MongoDB, Express, React, Node.js), Tailwind CSS, Redis, JWT.`;
      suggestions = ['How was Oanix AI engineered?', 'Tell me about Java Spring Boot projects', 'Download Resume'];
      relatedProject = 'open4all';
    } else if (query.includes('oanix') || query.includes('borade') || query.includes('seo') || query.includes('marketing')) {
      reply = `Oanix AI is an intelligent platform developed at Mytek Innovations that analyzes websites for SEO ranking factors and drives automated multi-channel marketing campaigns.

Key Architectural Highlights:
• SEO Diagnostics Engine: Deep-crawls websites to analyze crawlability, meta hierarchies, and performance bottlenecks.
• Generative AI Integration: Automated generation of marketing copy, branded imagery, and campaign video assets.
• Social Graph Integrations: Full OAuth integrations with LinkedIn, Instagram, Facebook, YouTube, X (Twitter), and Pinterest.
• Background Queue: Scheduled campaign dispatch and worker pipelines for automated multi-platform publishing.
• Tech Stack: MERN, Tailwind CSS, Redux, Node.js microservices.`;
      suggestions = ['What did Pranav build for Open4All?', 'What is Pranav’s Java experience?', 'View contact coordinates'];
      relatedProject = 'oanix-ai';
    } else if (query.includes('java') || query.includes('spring') || query.includes('exam point') || query.includes('mysql')) {
      reply = `Pranav has extensive expertise in the Java enterprise ecosystem, particularly with Java Spring Boot, Hibernate ORM, and relational MySQL schemas.

Highlighted Java Work — Exam Point:
• Enterprise Assessment Platform: Built with Java Spring Boot backend and Angular client.
• Role-Based Access Control: Strict RBAC managing Administrators, Examiners, and Candidates.
• Assessment Engine: Dynamic timed examinations with automated scoring and question bank randomization.
• Real-Time Messaging: Candidate-examiner bidirectional chat channel.
• Certifications: Certified Java Full Stack Developer from Edu Bridge Learning Pvt Ltd.`;
      suggestions = ['Tell me about MERN experience at Mytek', 'What skills does Pranav have?', 'Schedule an interview'];
      relatedProject = 'exam-point';
    } else if (query.includes('experience') || query.includes('mytek') || query.includes('work') || query.includes('job')) {
      reply = `Pranav Bandagle is currently working as a full-time MERN Stack Developer at Mytek Innovations (Mumbai, India) since September 2025, after completing his MERN Developer Internship (June 2025 – Sept 2025).

Core Contributions at Mytek Innovations:
• Architecting scalable React frontends and high-throughput Node.js/Express APIs.
• Production development on Open4All (Background Verification) and Oanix AI.
• Integrating Redis caching, JWT authentication, and third-party APIs.
• Enforcing clean architecture, strict component modularity, and database query optimization.`;
      suggestions = ['What is Pranav’s educational background?', 'What technologies does he specialize in?', 'View contact information'];
    } else if (query.includes('resume') || query.includes('cv') || query.includes('download resume')) {
      reply = `You can access and download Pranav's official verified engineering resume (PDF) directly:
• Direct Download: /api/resume/download
• Roles: Full Stack MERN Developer & Java Spring Boot Engineer.
• Production Work: Open4All (Background Verification) & Oanix AI (Marketing Automation).
• Formatted for hiring managers and ATS technical screening.`;
      suggestions = ['Tell me about Open4All', 'Tell me about Oanix AI', 'View contact information'];
    } else if (query.includes('skill') || query.includes('tech') || query.includes('stack') || query.includes('mern')) {
      reply = `Pranav specializes in full-stack web engineering across both modern JavaScript and Java enterprise environments:

• Frontend: React 18, Tailwind CSS, JavaScript (ES6+), HTML5/CSS3, Angular, Framer Motion.
• Backend: Node.js, Express.js, Java Spring Boot, RESTful API Design, Microservices.
• Databases & Caching: MongoDB, MySQL, Redis.
• Tooling & Architecture: Git, GitHub, Postman, Linux/Bash, JWT Authentication, Clean Architecture.`;
      suggestions = ['Tell me about Open4All', 'Tell me about Java Spring Boot experience', 'Is Pranav available for hire?'];
    } else if (query.includes('contact') || query.includes('hire') || query.includes('email') || query.includes('phone') || query.includes('location')) {
      reply = `Pranav is based in Mumbai, Maharashtra, India, and is available for full-time software engineering roles.

Direct Contact Coordinates:
• Email: pranavbandagle18@gmail.com
• Phone / WhatsApp: +91 8169020162
• LinkedIn: https://www.linkedin.com/in/pranav-bandagle-a104b1283/
• GitHub: https://github.com/Pranav1227
• Instagram: https://www.instagram.com/pranav.5.1`;
      suggestions = ['Download Resume', 'What are his primary projects?', 'Ask about system architecture'];
    } else {
      reply = `Pranav Bandagle is a Full Stack MERN & Java Developer based in Mumbai, India. He holds a Bachelor of Engineering in Computer Engineering and specializes in building production-ready web applications with clean architecture, low latency, and scalable databases.

Notable Platforms Built:
1. Open4All: Employee Background Verification Platform (Identity, Address, CIBIL, Dynamic PDF reports).
2. Oanix AI: AI Website SEO Audit & Multi-Channel Marketing Platform.
3. Exam Point: Enterprise Exam Platform in Java Spring Boot & MySQL.

What would you like to explore further?`;
      suggestions = [
        'Tell me about Open4All',
        'Tell me about Oanix AI',
        'What is his Java Spring Boot experience?',
        'How can I get in touch with Pranav?'
      ];
    }

    res.json({
      success: true,
      data: {
        reply,
        suggestions,
        relatedProject,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
