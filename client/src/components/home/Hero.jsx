import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence, useInView, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { ArrowDownRight, Sparkles, Loader2 } from 'lucide-react';
import MagneticButton from '../common/MagneticButton';
import Skeleton from '../common/Skeleton';
import { askAIChat, getCustomCommands } from '../../services/api';
import { MaskedWordReveal } from '../common/scrollMotion';
import { generateLoadingSequence } from '../../utils/telemetryGenerator';

const defaultRotatingRoles = [
  'MERN Stack Developer',
  'Java Full Stack Developer',
  'Spring Boot Engineer',
  'AI Systems & Automation Engineer',
  'Clean Backend Architect',
];

// Interactive Hero Terminal
function HeroTerminal({ profile, experiences, projects, skills }) {
  const shouldReduce = useReducedMotion();
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([
    { type: 'system', text: 'Try "help" or "h"' },
  ]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [customCommands, setCustomCommands] = useState([]);

  const terminalLogRef = useRef(null);
  const inputRef = useRef(null);

  // Fetch custom admin commands
  useEffect(() => {
    getCustomCommands()
      .then(res => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setCustomCommands(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  // Auto-scroll ONLY inside the terminal buffer on history change
  useEffect(() => {
    if (terminalLogRef.current) {
      terminalLogRef.current.scrollTop = terminalLogRef.current.scrollHeight;
    }
  }, [history]);

  // On desktop, wheel scrolling scrolls the terminal buffer. On mobile, touch allows normal page scrolling.
  useEffect(() => {
    const el = terminalLogRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      if (window.innerWidth >= 1024) {
        e.stopPropagation();
        el.scrollTop += e.deltaY;
        e.preventDefault();
      }
    };

    el.addEventListener('wheel', handleWheel, { passive: false });
    return () => el.removeEventListener('wheel', handleWheel);
  }, []);

  const resolveCommandOutput = async (trimmed, lower) => {
    if (lower.startsWith('ai ') || lower === 'ai' || lower.startsWith('ask ') || lower === 'ask') {
      const promptQuery = trimmed.replace(/^(ai|ask)\s*/i, '').trim();
      if (!promptQuery) {
        return {
          type: 'output',
          text: 'Usage: ai <question> (or: ask <question>)\nExample: ai Tell me about your background and architecture',
        };
      }
      try {
        const res = await askAIChat(promptQuery);
        const reply = res.data?.data?.reply || 'Engine returned portfolio records.';
        const botName = (profile?.name || 'PORTFOLIO').toUpperCase().replace(/\s+/g, '_');
        return { type: 'ai', text: `[${botName}_AI]:\n${reply}` };
      } catch (err) {
        const devName = profile?.name || 'Developer';
        const devRole = profile?.role || 'Full Stack Engineer';
        const devLoc = profile?.location ? ` in ${profile.location}` : '';
        const devBio = profile?.tagline || profile?.intro || 'Specializing in scalable production platforms and clean architecture.';
        return {
          type: 'output',
          text: `${devName} is a ${devRole}${devLoc}. ${devBio}`,
        };
      }
    }

    // Check custom commands added by Admin
    const matchedCustom = customCommands.find(
      c => c.name.toLowerCase() === lower || (c.alias && c.alias.toLowerCase() === lower)
    );
    if (matchedCustom) {
      return { type: 'output', text: matchedCustom.output };
    }

    if (lower.startsWith('sudo hire')) {
      const contactChannels = [
        'DIRECT INBOX & HIRING CHANNELS:',
        profile?.role ? `• Role:     ${profile.role}` : null,
        profile?.availabilityStatus ? `• Status:   ${profile.availabilityStatus}` : null,
        profile?.email ? `• Email:    ${profile.email}` : null,
        profile?.phone ? `• Phone:    ${profile.phone}` : null,
        profile?.location ? `• Location: ${profile.location}` : null,
        '• Web Form: Available in the Contact section below',
      ].filter(Boolean).join('\n');
      return { type: 'output', text: contactChannels };
    }

    const newHistory = [];

    switch (lower) {
      case 'help':
      case 'h':
      case '?': {
        let helpText = `AVAILABLE COMMANDS:
─────────────────────────────────────────────
  • help (h)            • skills (skl)
  • projects (proj)     • experience (exp)
  • about (abt)         • contact (cnt)
  • resume (cv)         • clear (cls)
  • ai <query>`;

        if (customCommands && customCommands.length > 0) {
          const customLines = customCommands
            .map(c => `• ${c.name}${c.alias ? ` (${c.alias})` : ''}`)
            .join('    ');
          helpText += `\n\nCUSTOM COMMANDS:\n  ${customLines}`;
        }

        newHistory.push({ type: 'output', text: helpText });
        break;
      }

      case 'about':
      case 'abt': {
        const bio = profile?.intro || profile?.tagline || '';
        const nameStr = profile?.name || 'Developer';
        const roleStr = profile?.role ? ` — ${profile.role}` : '';
        const locStr = profile?.location ? ` (${profile.location})` : '';
        newHistory.push({
          type: 'output',
          text: `${nameStr}${roleStr}${locStr}${bio ? `\n\n${bio}` : ''}`,
        });
        break;
      }

      case 'skills':
      case 'skl': {
        if (skills && skills.length > 0) {
          const grouped = {};
          skills.forEach((s) => {
            const cat = s.category || 'General';
            if (!grouped[cat]) grouped[cat] = [];
            grouped[cat].push(s.name);
          });
          const lines = Object.entries(grouped)
            .map(([cat, list]) => `• ${cat.toUpperCase()}: ${list.join(', ')}`)
            .join('\n');
          newHistory.push({ type: 'output', text: `TECHNICAL SPECIALIZATIONS (FROM DATABASE):\n${lines}` });
        } else {
          newHistory.push({ type: 'output', text: 'No skills records currently loaded.' });
        }
        break;
      }

      case 'projects':
      case 'proj':
      case 'p': {
        if (projects && projects.length > 0) {
          const lines = projects
            .map((p) => `• ${p.title} (${p.company || 'Independent'}) - ${p.shortDescription || ''}`)
            .join('\n');
          newHistory.push({
            type: 'output',
            text: `DEPLOYED APPLICATIONS & PLATFORMS (FROM DATABASE):\n${lines}\n\n(Explore full architecture case studies at /projects)`,
          });
        } else {
          newHistory.push({ type: 'output', text: 'No project records currently loaded.' });
        }
        break;
      }

      case 'experience':
      case 'exp': {
        if (experiences && experiences.length > 0) {
          const lines = experiences
            .map(
              (e) =>
                `• ${e.role} @ ${e.company} (${e.duration || `${e.startDate || ''} - ${e.endDate || 'Present'}`})\n  ${e.description || (e.bulletPoints && e.bulletPoints[0]) || ''}`
            )
            .join('\n');
          newHistory.push({ type: 'output', text: `PROFESSIONAL ENGINEERING TIMELINE (FROM DATABASE):\n${lines}` });
        } else {
          newHistory.push({ type: 'output', text: 'No experience records currently loaded.' });
        }
        break;
      }

      case 'contact':
      case 'cnt':
      case 'ct':
      case 'hire': {
        const contactLines = [
          'DIRECT INBOX & HIRING CHANNELS:',
          profile?.role ? `• Role:     ${profile.role}` : null,
          profile?.availabilityStatus ? `• Status:   ${profile.availabilityStatus}` : null,
          profile?.email ? `• Email:    ${profile.email}` : null,
          profile?.phone ? `• Phone:    ${profile.phone}` : null,
          profile?.location ? `• Location: ${profile.location}` : null,
          '• Web Form: Available in the Contact section below',
        ].filter(Boolean).join('\n');
        newHistory.push({
          type: 'output',
          text: contactLines,
        });
        break;
      }

      case 'stats':
      case 'st':
      case 'specs': {
        const statsList = profile?.stats && profile.stats.length > 0
          ? profile.stats.map(s => `• ${s.label}: ${s.value}${s.suffix || ''}`).join('\n')
          : [
              profile?.yearsOfExperience ? `• Experience: ${profile.yearsOfExperience} Years` : null,
              projects?.length ? `• Production Platforms: ${projects.length}+` : null,
              skills?.length ? `• Core Technologies: ${skills.length}+` : null,
              '• Architecture: Clean REST & Micro-services',
            ].filter(Boolean).join('\n');
        newHistory.push({ type: 'output', text: `SYSTEM SPECS & BENCHMARKS:\n${statsList}` });
        break;
      }

      case 'architecture':
      case 'arch': {
        const archText = profile?.principles && profile.principles.length > 0
          ? profile.principles.map(p => `• ${p.title}: ${p.description}`).join('\n')
          : (skills && skills.length > 0
              ? Object.entries(
                  skills.reduce((acc, s) => {
                    const c = s.category || 'Core Stack';
                    acc[c] = acc[c] || [];
                    acc[c].push(s.name);
                    return acc;
                  }, {})
                ).map(([cat, list]) => `• ${cat.toUpperCase()}: ${list.join(', ')}`).join('\n')
              : 'Architecture specifications load dynamically from database.');
        newHistory.push({
          type: 'output',
          text: `PRODUCTION ARCHITECTURE & ENGINEERING FOCUS:\n${archText}`,
        });
        break;
      }

      case 'resume':
      case 'cv':
      case 'cat resume.md': {
        newHistory.push({
          type: 'output',
          text: `Resume PDF is accessible via the top navigation bar or through the direct download link.`,
        });
        break;
      }

      case 'matrix': {
        const activeRoles = profile?.rotatingRoles && profile.rotatingRoles.length > 0
          ? profile.rotatingRoles.map(r => `[${r.toUpperCase()} ACTIVE]`).join('\n')
          : `[${(profile?.role || 'FULL STACK').toUpperCase()} ACTIVE]`;
        const loc = profile?.location ? `${profile.location} engineering core online.` : 'Engineering core online.';
        newHistory.push({
          type: 'ai',
          text: `${activeRoles}\nAll systems operational. Clean architecture verified. ${loc}`,
        });
        break;
      }

      default:
        newHistory.push({
          type: 'error',
          text: `zsh: command not found: ${trimmed}. Type "help" (or "h") to see available commands, or try "ai ${trimmed}".`,
        });
        break;
    }

    return newHistory[0] || null;
  };

  const handleCommand = async (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed || isProcessing) return;

    setCommandHistory(prev => [...prev, rawCmd]);
    setHistoryIndex(-1);

    const lower = trimmed.toLowerCase();

    // Fast-path for clear/cls/c
    if (lower === 'clear' || lower === 'cls' || lower === 'c') {
      setHistory([]);
      setInput('');
      return;
    }

    setInput('');
    setIsProcessing(true);

    // Dynamic, unique, non-repeating telemetry loading sequence
    const [step1, step2, step3] = generateLoadingSequence(trimmed);

    setHistory(prev => [
      ...prev,
      { type: 'command', text: rawCmd },
      { type: 'loading', text: step1 },
    ]);

    const updateLoading = (msg) => {
      setHistory(prev => {
        const copy = [...prev];
        for (let i = copy.length - 1; i >= 0; i--) {
          if (copy[i].type === 'loading') {
            copy[i] = { type: 'loading', text: msg };
            break;
          }
        }
        return copy;
      });
    };

    const t1 = setTimeout(() => updateLoading(step2), 900);
    const t2 = setTimeout(() => updateLoading(step3), 1800);

    const [outputEntry] = await Promise.all([
      resolveCommandOutput(trimmed, lower),
      new Promise(r => setTimeout(r, 2700)),
    ]);

    clearTimeout(t1);
    clearTimeout(t2);

    setHistory(prev => {
      const filtered = prev.filter(p => p.type !== 'loading');
      return outputEntry ? [...filtered, outputEntry] : filtered;
    });
    setIsProcessing(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex] || '');
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex === -1) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      }
    }
  };

  return (
    <motion.div
      initial={shouldReduce ? false : { scaleY: 0.1, opacity: 0 }}
      animate={{ scaleY: 1, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      onClick={() => inputRef.current?.focus()}
      className="w-full rounded-2xl border border-border bg-[#111215] text-[#ECEAE4] font-mono shadow-2xl overflow-hidden cursor-text flex flex-col h-[360px] sm:h-[420px] lg:h-[370px] xl:h-[400px] 2xl:h-[440px] touch-pan-y origin-top will-change-transform"
    >
      {/* Terminal Title Bar */}
      <div className="px-4 py-2.5 bg-[#181A1F] border-b border-[#2A2D34] flex items-center justify-between select-none shrink-0">
        <div className="flex items-center gap-2">
          <motion.span initial={shouldReduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 }} className="w-2.5 h-2.5 rounded-full bg-[#E06C75] inline-block" />
          <motion.span initial={shouldReduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.38 }} className="w-2.5 h-2.5 rounded-full bg-[#E5C07B] inline-block" />
          <motion.span initial={shouldReduce ? false : { scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.46 }} className="w-2.5 h-2.5 rounded-full bg-[#98C379] inline-block" />
          <span className="ml-2 text-xs text-[#8C9097] font-medium">pranav@powershell</span>
        </div>
        <div className="flex items-center gap-1.5 text-[10px] text-[#C9A87C] font-semibold">
          <Sparkles className="w-3 h-3 animate-ai-pulse" />
          <span>AI ONLINE</span>
        </div>
      </div>

      {/* Terminal Output Log with touch-pan-y for smooth mobile page scrolling */}
      <div
        ref={terminalLogRef}
        className="flex-1 p-4 overflow-y-auto terminal-scroll text-xs space-y-2.5 leading-relaxed bg-[#111215] touch-pan-y"
      >
        {history.map((line, idx) => {
          if (line.type === 'command') {
            return (
              <div key={idx} className="flex items-center gap-2 text-[#ECEAE4]">
                <span className="text-[#C9A87C] font-semibold">pranav:~$</span>
                <span>{line.text}</span>
              </div>
            );
          }
          if (line.type === 'error') {
            return (
              <div key={idx} className="text-[#E06C75] pl-3 border-l-2 border-[#E06C75]">
                {line.text}
              </div>
            );
          }
          if (line.type === 'ai') {
            return (
              <div key={idx} className="text-[#D4AF37] pl-3 border-l-2 border-[#D4AF37] whitespace-pre-wrap font-sans text-xs bg-[#16181C]/70 p-2.5 rounded-lg">
                {line.text}
              </div>
            );
          }
          if (line.type === 'system') {
            return (
              <div key={idx} className="text-[#8C9097] italic text-[11px]">
                # {line.text}
              </div>
            );
          }
          if (line.type === 'loading') {
            return (
              <div key={idx} className="flex items-center gap-2 text-[#C9A87C] font-mono text-[11px] py-1.5 pl-3 border-l-2 border-[#C9A87C] bg-[#16181C]/50 rounded-r">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#C9A87C] shrink-0" />
                <span className="animate-pulse">{line.text}</span>
              </div>
            );
          }
          return (
            <pre key={idx} className="text-[#ECEAE4]/90 whitespace-pre-wrap font-mono pl-3 border-l-2 border-[#C9A87C]/40 my-1 text-[11px]">
              {line.text}
            </pre>
          );
        })}

        <div className="flex items-center gap-2 text-[#ECEAE4] pt-1">
          <span className="text-[#C9A87C] font-semibold shrink-0">pranav:~$</span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            disabled={isProcessing}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            aria-label="Terminal Input"
            autoComplete="off"
            spellCheck="false"
            className="bg-transparent text-[#ECEAE4] outline-none flex-1 font-mono text-xs border-none p-0 focus:ring-0 disabled:opacity-50"
            placeholder={isProcessing ? 'Extracting data...' : ''}
          />
        </div>
      </div>
    </motion.div>
  );
}

// Counter Item
function CounterItem({ label, value, suffix = '', delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: false, margin: "0px 0px -30% 0px" });
  const [displayValue, setDisplayValue] = useState(0);

  const numericValue = parseInt(value, 10) || 0;

  useEffect(() => {
    if (!isInView || isNaN(numericValue)) return;
    let start = 0;
    const duration = 1200;
    const increment = numericValue / (duration / 25);
    const timer = setInterval(() => {
      start += increment;
      if (start >= numericValue) {
        setDisplayValue(numericValue);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 25);
    return () => clearInterval(timer);
  }, [isInView, numericValue]);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
      className="border-t border-border pt-4"
    >
      <div className="font-serif text-2xl sm:text-3xl lg:text-3xl xl:text-4xl 2xl:text-5xl text-text font-bold">
        {displayValue}
        <span className="text-accent">{suffix}</span>
      </div>
      <div className="mono-label mt-1 text-[11px] text-muted">{label}</div>
    </motion.div>
  );
}

export default function Hero({ profile, experiences, projects, skills, loading }) {
  const heroRef = useRef(null);
  const shouldReduce = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);

  const rotatingRoles = profile?.rotatingRoles?.length > 0 ? profile.rotatingRoles : defaultRotatingRoles;

  // Parallax depth scroll scrub
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
    layoutEffect: false,
  });

  const leftY = useTransform(scrollYProgress, [0, 1], shouldReduce ? [0, 0] : [0, -45]);
  const terminalY = useTransform(scrollYProgress, [0, 1], shouldReduce ? [0, 0] : [0, 35]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.15]);
  const heroScale = useTransform(scrollYProgress, [0, 0.85], shouldReduce ? [1, 1] : [1, 0.97]);

  // Auto-cycle through roles smoothly
  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % rotatingRoles.length);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // Also change role on scroll!
  useEffect(() => {
    let lastScroll = window.scrollY;
    const handleScrollRole = () => {
      const currentScroll = window.scrollY;
      if (Math.abs(currentScroll - lastScroll) > 160) {
        lastScroll = currentScroll;
        setRoleIndex((prev) => (prev + 1) % rotatingRoles.length);
      }
    };

    window.addEventListener('scroll', handleScrollRole, { passive: true });
    return () => window.removeEventListener('scroll', handleScrollRole);
  }, []);

  if (loading) {
    return (
      <section className="min-h-[80vh] max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 pt-6 pb-16">
        <Skeleton className="h-6 w-48 mb-8" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-4">
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-12 w-2/3" />
            <Skeleton className="h-24 w-full" />
          </div>
          <div className="lg:col-span-5">
            <Skeleton className="h-[400px] w-full" />
          </div>
        </div>
      </section>
    );
  }

  const name = profile?.name || '';
  const tagline = profile?.tagline || '';

  // Dynamically compute stats from live database collections (projects, skills, profile)
  const projectCount = projects?.length > 0 ? projects.length : 3;
  const techCount = skills?.length > 0 ? skills.length : 12;

  const stats = (profile?.stats && profile.stats.length > 0)
    ? profile.stats.map((stat) => {
        const lower = (stat.label || '').toLowerCase();
        if (lower.includes('platform') || lower.includes('project')) {
          return {
            ...stat,
            value: projects?.length ? projects.length.toString() : stat.value,
          };
        }
        if (lower.includes('technolog') || lower.includes('skill') || lower.includes('tech')) {
          return {
            ...stat,
            value: skills?.length ? skills.length.toString() : stat.value,
          };
        }
        return stat;
      })
    : [
        { label: 'Years Experience', value: profile?.yearsOfExperience?.replace(/\D/g, '') || '1', suffix: '+' },
        { label: 'Production Platforms', value: projectCount.toString(), suffix: '+' },
        { label: 'Core Technologies', value: techCount.toString(), suffix: '+' },
        { label: 'Code & Architecture Focus', value: '100', suffix: '%' },
      ];

  const scrollToSection = (e, sectionId) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      if (window.__lenisInstance) {
        window.__lenisInstance.scrollTo(element, { offset: -70, duration: 1.2 });
      } else {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <motion.section
      ref={heroRef}
      style={{ opacity: heroOpacity, scale: heroScale }}
      className="relative max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 pt-3 sm:pt-4 pb-12 sm:pb-16 lg:pt-4 lg:pb-16 xl:pb-20 2xl:pb-24 will-change-transform origin-top"
    >
      {/* Main Hero Grid: Left Content, Right Live Terminal */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 xl:gap-12 pt-2 sm:pt-4 items-center">
        {/* Left Column: Heading, Single-Single Morphing Role, Bio, CTAs */}
        <motion.div
          style={{ y: leftY }}
          className="lg:col-span-7 space-y-4 sm:space-y-5 will-change-transform"
        >
          {/* <motion.div
            initial={{ opacity: 0, x: -15 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1 rounded-full border border-accent/40 bg-accent/10 text-accent font-mono text-[11px] sm:text-xs uppercase tracking-wider"
          >
            <Sparkles className="w-3.5 h-3.5 animate-ai-pulse" />
            <span className="font-bold">AI Systems &bull; MERN &bull; Java Spring Boot</span>
          </motion.div> */}

          <div className="space-y-1">
            <h1 className="font-serif text-5xl sm:text-6xl lg:text-6xl xl:text-7xl 2xl:text-8xl tracking-tight leading-[1.04] text-text font-bold pr-2">
              <MaskedWordReveal text={name} />
            </h1>

            {/* Morphing Single-Single Role that changes on scroll and interval */}
            <div className="h-10 sm:h-12 lg:h-12 xl:h-14 2xl:h-16 flex items-center overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={roleIndex}
                  initial={{ opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -25 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="font-serif italic text-2xl sm:text-3xl lg:text-3xl xl:text-4xl 2xl:text-5xl text-accent font-medium tracking-tight whitespace-nowrap"
                >
                  {rotatingRoles[roleIndex]}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <motion.p
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="text-muted text-sm sm:text-base lg:text-sm xl:text-base 2xl:text-lg max-w-2xl font-sans leading-relaxed"
          >
            {tagline}
          </motion.p>

          {/* Action CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 pt-3 w-full max-w-md sm:max-w-none"
          >
            <MagneticButton
              as="a"
              href="#projects"
              onClick={(e) => scrollToSection(e, 'projects')}
              className="w-full sm:w-auto sm:min-w-[190px] min-h-[48px] inline-flex items-center justify-center px-6 py-3.5 bg-accent text-white font-mono text-xs uppercase tracking-wider font-semibold rounded-xl hover:bg-accent-hover active:scale-[0.98] transition-all shadow-sm cursor-pointer text-center whitespace-nowrap"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="w-4 h-4 ml-2 shrink-0" />
            </MagneticButton>

            <MagneticButton
              as="a"
              href="#contact"
              onClick={(e) => scrollToSection(e, 'contact')}
              className="w-full sm:w-auto sm:min-w-[190px] min-h-[48px] inline-flex items-center justify-center px-6 py-3.5 border border-border bg-surface hover:border-accent text-text font-mono text-xs uppercase tracking-wider rounded-xl hover:bg-surface-subtle active:scale-[0.98] transition-all shadow-sm font-medium cursor-pointer text-center whitespace-nowrap"
            >
              <span>Initiate Contact</span>
            </MagneticButton>
          </motion.div>
        </motion.div>

        {/* Right Column: Terminal replaces image! */}
        <motion.div
          id="terminal"
          style={{ y: terminalY }}
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.2 }}
          className="lg:col-span-5 w-full scroll-mt-28 will-change-transform"
        >
          <HeroTerminal
            profile={profile}
            experiences={experiences}
            projects={projects}
            skills={skills}
          />
        </motion.div>
      </div>

      {/* Stats Counter Bar with from-above entrance */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 xl:gap-8 mt-8 sm:mt-12 xl:mt-16">
        {stats.map((stat, idx) => (
          <CounterItem
            key={idx}
            label={stat.label}
            value={stat.value}
            suffix={stat.suffix}
            delay={idx * 0.1}
          />
        ))}
      </div>
    </motion.section>
  );
}
