/**
 * Automated Security Audit & Functionality Test Suite
 * Evaluates API integrity, access controls, injection resilience, and rate limits.
 */

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:5055';

const results = {
  total: 0,
  passed: 0,
  failed: 0,
  details: [],
};

const assert = (name, category, condition, details = '') => {
  results.total++;
  if (condition) {
    results.passed++;
    results.details.push({ status: 'PASS', category, name, details });
    console.log(`\x1b[32m[PASS]\x1b[0m [${category}] ${name}`);
  } else {
    results.failed++;
    results.details.push({ status: 'FAIL', category, name, details });
    console.log(`\x1b[31m[FAIL]\x1b[0m [${category}] ${name} - ${details}`);
  }
};

const runAudit = async () => {
  console.log(`\n======================================================`);
  console.log(`   COMMENCING SECURITY & API AUDIT ON ${BASE_URL}     `);
  console.log(`======================================================\n`);

  // 1. PUBLIC API ENDPOINTS
  try {
    const healthRes = await fetch(`${BASE_URL}/api/health`);
    const healthData = await healthRes.json();
    assert('Health Check Operational', 'Public API', healthRes.status === 200 && healthData.status === 'operational');

    const profileRes = await fetch(`${BASE_URL}/api/profile`);
    assert('Public Profile Retrieval', 'Public API', profileRes.status === 200);

    const expRes = await fetch(`${BASE_URL}/api/experiences`);
    assert('Public Experience Retrieval', 'Public API', expRes.status === 200);

    const projRes = await fetch(`${BASE_URL}/api/projects`);
    assert('Public Projects Retrieval', 'Public API', projRes.status === 200);

    const skillRes = await fetch(`${BASE_URL}/api/skills`);
    assert('Public Skills Retrieval', 'Public API', skillRes.status === 200);

    const certRes = await fetch(`${BASE_URL}/api/certifications`);
    assert('Public Certifications Retrieval', 'Public API', certRes.status === 200);

    const socialRes = await fetch(`${BASE_URL}/api/socials`);
    assert('Public Socials Retrieval', 'Public API', socialRes.status === 200);

    const resumeRes = await fetch(`${BASE_URL}/api/resume`);
    assert('Public Resume Retrieval', 'Public API', resumeRes.status === 200);

    const settingsRes = await fetch(`${BASE_URL}/api/settings`);
    assert('Public Settings Retrieval', 'Public API', settingsRes.status === 200);

    const commandsRes = await fetch(`${BASE_URL}/api/commands`);
    assert('Public Commands Retrieval', 'Public API', commandsRes.status === 200);

    const termRes = await fetch(`${BASE_URL}/api/terminal/context`);
    assert('Terminal Context Aggregator', 'Public API', termRes.status === 200);

    const aiRes = await fetch(`${BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: 'What did Pranav build for Open4All?' }),
    });
    const aiData = await aiRes.json();
    assert('AI Copilot Grounded Query', 'Public API', aiRes.status === 200 && aiData.data?.reply);
  } catch (err) {
    assert('Public Endpoints Connectivity', 'Public API', false, err.message);
  }

  // 2. UNAUTHORIZED ACCESS CONTROL ENFORCEMENT
  console.log(`\n--- Access Control & Authorization Checks ---`);
  const protectedEndpoints = [
    { method: 'GET', url: `${BASE_URL}/api/auth/me` },
    { method: 'PUT', url: `${BASE_URL}/api/profile`, body: { name: 'Hacked' } },
    { method: 'POST', url: `${BASE_URL}/api/experiences`, body: { company: 'Evil Corp' } },
    { method: 'PUT', url: `${BASE_URL}/api/experiences/507f1f77bcf86cd799439011`, body: { role: 'Hacker' } },
    { method: 'DELETE', url: `${BASE_URL}/api/experiences/507f1f77bcf86cd799439011` },
    { method: 'POST', url: `${BASE_URL}/api/projects`, body: { title: 'Malicious Project' } },
    { method: 'POST', url: `${BASE_URL}/api/skills`, body: { category: 'Hacking' } },
    { method: 'POST', url: `${BASE_URL}/api/certifications`, body: { title: 'Fake Cert' } },
    { method: 'POST', url: `${BASE_URL}/api/socials`, body: { platform: 'Evil' } },
    { method: 'POST', url: `${BASE_URL}/api/resume`, body: { title: 'Malicious PDF' } },
    { method: 'PUT', url: `${BASE_URL}/api/settings`, body: { siteTitle: 'Defaced' } },
    { method: 'GET', url: `${BASE_URL}/api/contact` },
    { method: 'GET', url: `${BASE_URL}/api/commands/admin` },
    { method: 'POST', url: `${BASE_URL}/api/commands`, body: { name: 'backdoor' } },
    { method: 'POST', url: `${BASE_URL}/api/upload` },
  ];

  for (const ep of protectedEndpoints) {
    try {
      const res = await fetch(ep.url, {
        method: ep.method,
        headers: { 'Content-Type': 'application/json' },
        body: ep.body ? JSON.stringify(ep.body) : undefined,
      });
      assert(
        `Block Unauthenticated ${ep.method} ${ep.url.replace(BASE_URL, '')}`,
        'Authorization',
        res.status === 401,
        `HTTP Status: ${res.status}`
      );
    } catch (err) {
      assert(`Access check ${ep.url}`, 'Authorization', false, err.message);
    }
  }

  // Tampered JWT Token Test
  try {
    const tamperedRes = await fetch(`${BASE_URL}/api/auth/me`, {
      headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.tampered.token' },
    });
    assert('Reject Forged/Tampered JWT Token', 'Authorization', tamperedRes.status === 401);
  } catch (err) {
    assert('Tampered JWT Check', 'Authorization', false, err.message);
  }

  // 3. SECURITY ATTACK SIMULATIONS
  console.log(`\n--- Security Attack Simulations ---`);

  // A) NoSQL Injection in Login (Object in place of string)
  try {
    const nosqlLoginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        username: { $ne: null },
        password: { $ne: null },
      }),
    });
    assert(
      'NoSQL Operator Injection on Login Blocked',
      'Injection',
      nosqlLoginRes.status === 400 || nosqlLoginRes.status === 401,
      `Status: ${nosqlLoginRes.status}`
    );
  } catch (err) {
    assert('NoSQL Injection on Login', 'Injection', false, err.message);
  }

  // B) NoSQL Injection in AI Prompt
  try {
    const nosqlAiRes = await fetch(`${BASE_URL}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: { $gt: '' } }),
    });
    assert('Reject Non-String Object in AI Prompt', 'Injection', nosqlAiRes.status === 400);
  } catch (err) {
    assert('AI Prompt Injection', 'Injection', false, err.message);
  }

  // C) Path Traversal in Project Slug
  try {
    const traversalRes = await fetch(`${BASE_URL}/api/projects/..%2F..%2F..%2Fetc%2Fpasswd`);
    assert(
      'Path Traversal in URL slug rejected/not found',
      'Path Traversal',
      traversalRes.status === 404,
      `Status: ${traversalRes.status}`
    );
  } catch (err) {
    assert('Path Traversal check', 'Path Traversal', false, err.message);
  }

  // D) Honeypot Bot Detection
  try {
    const honeypotRes = await fetch(`${BASE_URL}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '198.51.100.1',
      },
      body: JSON.stringify({
        name: 'SpamBot 3000',
        email: 'spammer@botnet.ru',
        subject: 'Buy Cheap Crypto',
        message: 'Click this spam link now http://spam.xyz',
        honeypot: 'filled_by_automated_scraper',
      }),
    });
    const honeypotData = await honeypotRes.json();
    assert(
      'Honeypot Trap Silently Absorbs Bot Submission',
      'Spam Defense',
      honeypotRes.status === 200 && honeypotData.success === true,
      `Status: ${honeypotRes.status}`
    );
  } catch (err) {
    assert('Honeypot check', 'Spam Defense', false, err.message);
  }

  // E) Empty / Missing Input Validation in Contact Form
  try {
    const emptyContactRes = await fetch(`${BASE_URL}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '198.51.100.2',
      },
      body: JSON.stringify({ name: '', email: 'not-an-email', message: '' }),
    });
    assert(
      'Server-side Rejection of Invalid Contact Data',
      'Validation',
      emptyContactRes.status === 400,
      `Status: ${emptyContactRes.status}`
    );
  } catch (err) {
    assert('Invalid contact validation', 'Validation', false, err.message);
  }

  // F) Unknown 404 Route Handling
  try {
    const unknownRes = await fetch(`${BASE_URL}/api/non_existent_exploit_target_999`);
    const unknownData = await unknownRes.json();
    assert(
      'JSON 404 Response for Unknown API Endpoints',
      'API Hardening',
      unknownRes.status === 404 && unknownData.success === false
    );
  } catch (err) {
    assert('Unknown endpoint 404 check', 'API Hardening', false, err.message);
  }

  // G) Security Headers & Clickjacking (X-Frame-Options & CSP)
  try {
    const headerRes = await fetch(`${BASE_URL}/api/health`);
    const frameOpt = headerRes.headers.get('x-frame-options');
    const csp = headerRes.headers.get('content-security-policy');
    assert(
      'Clickjacking Defense (X-Frame-Options: DENY)',
      'Security Headers',
      frameOpt && frameOpt.toUpperCase() === 'DENY',
      `Header: ${frameOpt}`
    );
    assert(
      'Content-Security-Policy (CSP frame-ancestors none)',
      'Security Headers',
      csp && csp.includes("frame-ancestors 'none'"),
      `CSP: ${csp ? 'Configured' : 'Missing'}`
    );
  } catch (err) {
    assert('Security Headers check', 'Security Headers', false, err.message);
  }

  // H) Disallowed File Upload Format (.svg Rejected)
  try {
    // Attempt login to obtain valid admin token for upload test
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Forwarded-For': '198.51.100.50',
      },
      body: JSON.stringify({
        username: 'admin',
        password: process.env.ADMIN_PASSWORD || 'Pranav@Admin2026!',
      }),
    });
    const loginData = await loginRes.json();
    const token = loginData.token;

    if (token) {
      // Simulate multipart upload with an SVG payload
      const boundary = '----WebKitFormBoundarySecurityAudit';
      const body = [
        `--${boundary}`,
        'Content-Disposition: form-data; name="file"; filename="malicious.svg"',
        'Content-Type: image/svg+xml',
        '',
        '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
        `--${boundary}--`,
      ].join('\r\n');

      const uploadRes = await fetch(`${BASE_URL}/api/upload`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': `multipart/form-data; boundary=${boundary}`,
        },
        body,
      });

      assert(
        'Executable SVG Upload Format Blocked (Anti-Stored XSS)',
        'File Uploads',
        uploadRes.status === 500 || uploadRes.status === 400,
        `Status: ${uploadRes.status}`
      );
    } else {
      assert('Admin Token Obtained for Upload Test', 'File Uploads', false, 'Login failed');
    }
  } catch (err) {
    assert('SVG Upload Test', 'File Uploads', false, err.message);
  }

  // I) Admin Brute Force Lockout
  try {
    const testUsername = 'admin';
    let locked = false;

    // Send 5 rapid incorrect passwords with isolated IP
    for (let i = 1; i <= 6; i++) {
      const failRes = await fetch(`${BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Forwarded-For': '198.51.100.99',
        },
        body: JSON.stringify({ username: testUsername, password: 'WrongPassword' + i }),
      });

      if (failRes.status === 423) {
        locked = true;
        break;
      }
    }

    assert(
      'Account Lockout Triggered on 5 Failed Login Attempts (HTTP 423)',
      'Brute Force Protection',
      locked,
      locked ? 'Account locked for 15 mins' : 'Failed to lock account'
    );

    // Immediately restore and unlock the admin account so the developer/user is never locked out
    await fetch(`${BASE_URL}/api/auth/dev-unlock`, { method: 'POST' });
  } catch (err) {
    assert('Account Lockout check', 'Brute Force Protection', false, err.message);
  }

  // SUMMARY REPORT
  console.log(`\n======================================================`);
  console.log(`                  AUDIT SUMMARY                       `);
  console.log(`======================================================`);
  console.log(`Total Checks Run:  ${results.total}`);
  console.log(`Total Passed:      \x1b[32m${results.passed}\x1b[0m`);
  console.log(`Total Failed:      \x1b[31${results.failed > 0 ? '31m' : '32m'}${results.failed}\x1b[0m`);
  console.log(`Pass Rate:         ${((results.passed / results.total) * 100).toFixed(1)}%\n`);

  if (results.failed > 0) {
    process.exit(1);
  } else {
    process.exit(0);
  }
};

runAudit();
