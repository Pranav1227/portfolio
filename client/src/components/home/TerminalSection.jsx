import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import TextReveal from '../common/TextReveal';
import { Terminal as TerminalIcon, Sparkles } from 'lucide-react';
import { askAIChat, getCustomCommands } from '../../services/api';
import { generateLoadingSequence } from '../../utils/telemetryGenerator';

export default function TerminalSection({ profile, experiences, projects, skills }) {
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

  useEffect(() => {
    getCustomCommands()
      .then(res => {
        if (res.data?.success && Array.isArray(res.data.data)) {
          setCustomCommands(res.data.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (terminalLogRef.current) {
      terminalLogRef.current.scrollTop = terminalLogRef.current.scrollHeight;
    }
  }, [history]);

  // Trap wheel scrolling inside terminal log so website NEVER scrolls when wheeling over terminal
  useEffect(() => {
    const el = terminalLogRef.current;
    if (!el) return;

    const handleWheel = (e) => {
      e.stopPropagation();
      el.scrollTop += e.deltaY;
      e.preventDefault();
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
          text: 'Usage: ai <question>\nExample: ai What is Pranav\'s experience with Java Spring Boot?',
        };
      }

      try {
        const res = await askAIChat(promptQuery);
        const reply = res.data?.data?.reply || 'AI Engine responded with standard portfolio context.';
        return { type: 'ai', text: `[PRANAV_AI]:\n${reply}` };
      } catch (err) {
        const fallbackBio = [
          profile?.name ? `${profile.name}` : 'Developer',
          profile?.role ? `is a ${profile.role}` : null,
          profile?.location ? `in ${profile.location}` : null,
          profile?.tagline ? `— ${profile.tagline}` : null,
        ].filter(Boolean).join(' ');
        return {
          type: 'output',
          text: fallbackBio || 'AI engine is currently offline. Please explore sections directly.',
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
                `• ${e.role} @ ${e.company} (${e.duration || `${e.startDate || ''} - ${e.endDate || 'Present'}`})\n  ${e.description || (e.bulletPoints && e.bulletPoints[0]) || (e.responsibilities && e.responsibilities[0]) || ''}`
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
      case 'hire':
      case 'sudo hire-pranav': {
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
        newHistory.push({
          type: 'output',
          text: `SYSTEM SPECS & BENCHMARKS:\n${statsList}`,
        });
        break;
      }

      case 'resume':
      case 'cv': {
        newHistory.push({
          type: 'output',
          text: `Resume PDF is accessible via the top navigation bar or through the Resume section.`,
        });
        break;
      }

      case 'date':
        newHistory.push({
          type: 'output',
          text: `System Timestamp: ${new Date().toUTCString()} (Local: ${new Date().toString()})`,
        });
        break;

      default:
        newHistory.push({
          type: 'error',
          text: `zsh: command not found: ${trimmed}. Type "help" (or "h") for valid routines, or try "ai ${trimmed}".`,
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

    // Fast clear
    if (lower === 'clear' || lower === 'cls' || lower === 'c') {
      setHistory([]);
      setInput('');
      return;
    }

    setInput('');
    setIsProcessing(true);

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
    <section id="terminal" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 border-t border-border">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, margin: "0px 0px -48% 0px" }}
        transition={{ duration: 0.55 }}
        className="max-w-2xl mb-10 sm:mb-12"
      >
        <span className="mono-label text-accent">INTERACTIVE ENVIRONMENT</span>
        <TextReveal as="h2" className="font-serif text-3xl sm:text-5xl md:text-6xl tracking-tight text-text mt-2 font-bold">
          Developer Terminal
        </TextReveal>
        <p className="text-muted text-sm sm:text-base font-sans mt-3">
          A working shell emulator wired into the portfolio database. Supports queries, system specs, and <span className="font-mono text-accent">ai &lt;question&gt;</span> natural language reasoning.
        </p>
      </motion.div>

      {/* Terminal Window Box */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, margin: "0px 0px -48% 0px" }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => inputRef.current?.focus()}
        className="w-full max-w-4xl mx-auto rounded-xl border border-border bg-[#111215] text-[#ECEAE4] font-mono shadow-2xl overflow-hidden cursor-text touch-pan-y"
      >
        {/* Title Bar */}
        <div className="px-4 py-3 bg-[#181A1F] border-b border-[#2A2D34] flex items-center justify-between select-none">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#E06C75] inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#E5C07B] inline-block" />
            <span className="w-3 h-3 rounded-full bg-[#98C379] inline-block" />
            <span className="ml-3 text-xs text-[#8C9097]">pranav@powershell</span>
          </div>

          <div className="flex items-center gap-2 text-[11px] text-[#C9A87C]">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">AI COPILOT ONLINE</span>
          </div>
        </div>

        {/* Terminal Screen Body */}
        <div
          ref={terminalLogRef}
          data-lenis-prevent
          className="p-4 sm:p-6 min-h-[300px] max-h-[460px] overflow-y-auto terminal-scroll text-xs sm:text-sm space-y-3 leading-relaxed overscroll-contain"
        >
          {history.map((line, idx) => {
            if (line.type === 'command') {
              return (
                <div key={idx} className="flex items-center gap-2 text-[#ECEAE4]">
                  <span className="text-[#C9A87C] font-semibold">pranav@portfolio:~$</span>
                  <span>{line.text}</span>
                </div>
              );
            }
            if (line.type === 'error') {
              return (
                <div key={idx} className="text-[#E06C75] pl-4 border-l-2 border-[#E06C75]">
                  {line.text}
                </div>
              );
            }
            if (line.type === 'ai') {
              return (
                <div key={idx} className="text-[#D4AF37] pl-4 border-l-2 border-[#D4AF37] whitespace-pre-wrap font-sans text-xs sm:text-sm bg-[#16181C]/50 p-3 rounded">
                  {line.text}
                </div>
              );
            }
            if (line.type === 'system') {
              return (
                <div key={idx} className="text-[#8C9097] italic">
                  # {line.text}
                </div>
              );
            }
            return (
              <pre
                key={idx}
                className="text-[#ECEAE4]/90 whitespace-pre-wrap font-mono pl-4 border-l-2 border-[#C9A87C]/40 my-2"
              >
                {line.text}
              </pre>
            );
          })}

          {/* Active Input Line */}
          <div className="flex items-center gap-2 text-[#ECEAE4] pt-1">
            <span className="text-[#C9A87C] font-semibold shrink-0">pranav@portfolio:~$</span>
            <input
              ref={inputRef}
              type="text"
              value={input}
              disabled={isProcessing}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Terminal Command Input"
              autoComplete="off"
              spellCheck="false"
              className="bg-transparent text-[#ECEAE4] outline-none flex-1 font-mono text-xs sm:text-sm border-none p-0 focus:ring-0"
              placeholder={isProcessing ? 'Processing AI...' : ''}
            />
          </div>
        </div>
      </motion.div>
    </section>
  );
}
