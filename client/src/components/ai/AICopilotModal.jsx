import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Send, X, Bot, User, ArrowUpRight, RotateCcw, Loader2 } from 'lucide-react';
import { askAIChat } from '../../services/api';
import { Link } from 'react-router-dom';
import { generateAILoadingSequence } from '../../utils/telemetryGenerator';

const defaultPrompts = [
  'What did Pranav build for Open4All?',
  'How was Borade AI engineered?',
  'What is Pranav’s Java Spring Boot experience?',
  'Tell me about his full-stack work at Mytek Innovations',
  'Is Pranav available for full-time roles in Mumbai?',
];

export default function AICopilotModal({ isOpen, onClose }) {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Hello, I am Pranav's portfolio AI Copilot. Ask me anything about Pranav's architecture decisions, production work at Mytek Innovations (Open4All, Borade AI), MERN & Java Spring Boot stack, or availability for software engineering roles.",
      suggestions: [
        'What did Pranav build for Open4All?',
        'How was Borade AI engineered?',
        'What is his Java Spring Boot experience?',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const messagesEndRef = useRef(null);

  // Lock background scrolling and pause Lenis when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (window.__lenisInstance) {
        window.__lenisInstance.stop();
      }
    } else {
      document.body.style.overflow = '';
      if (window.__lenisInstance) {
        window.__lenisInstance.start();
      }
    }

    return () => {
      document.body.style.overflow = '';
      if (window.__lenisInstance) {
        window.__lenisInstance.start();
      }
    };
  }, [isOpen]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async (queryText) => {
    const textToSend = (queryText || input).trim();
    if (!textToSend || loading) return;

    setInput('');
    const userMsg = { role: 'user', text: textToSend };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    const [step1, step2, step3] = generateAILoadingSequence(textToSend);
    setLoadingStep(step1);

    const t1 = setTimeout(() => {
      setLoadingStep(step2);
    }, 900);

    const t2 = setTimeout(() => {
      setLoadingStep(step3);
    }, 1800);

    try {
      const [res] = await Promise.all([
        askAIChat(textToSend),
        new Promise((r) => setTimeout(r, 2700)),
      ]);

      clearTimeout(t1);
      clearTimeout(t2);

      if (res.data?.success && res.data.data) {
        const { reply, suggestions, relatedProject } = res.data.data;
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: reply,
            suggestions,
            relatedProject,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            text: "Pranav Bandagle is a Full Stack MERN and Java Developer in Mumbai with hands-on experience in production platforms like Open4All and Borade AI.",
          },
        ]);
      }
    } catch (err) {
      clearTimeout(t1);
      clearTimeout(t2);
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: "Pranav Bandagle is a Full Stack MERN & Java Developer based in Mumbai. He specializes in React, Node.js, Express, MongoDB, Java Spring Boot, MySQL, and Redis. He engineered Open4All (Employee Background Verification) and Borade AI (SEO & Marketing Intelligence) at Mytek Innovations.",
          suggestions: ['Download Resume', 'View Projects', 'Contact Coordinates'],
        },
      ]);
    } finally {
      setLoading(false);
      setLoadingStep('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div
        data-lenis-prevent="true"
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        onClick={onClose}
      >
        <motion.div
          data-lenis-prevent="true"
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          onClick={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
          className="bg-surface border border-border rounded-xl shadow-2xl max-w-2xl w-full h-[88dvh] max-sm:h-[92dvh] max-h-[720px] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-border bg-surface-subtle flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center text-accent">
                <Sparkles className="w-4 h-4 animate-ai-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-lg sm:text-xl text-text font-bold">
                    Pranav AI Copilot
                  </h3>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-accent/15 text-accent border border-accent/30 font-bold">
                    NEURAL ENGINE
                  </span>
                </div>
                <p className="font-mono text-[11px] text-muted">
                  Interactive Intelligence &bull; Portfolio Grounded
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setMessages([
                    {
                      role: 'assistant',
                      text: "Context refreshed. What would you like to discover about Pranav's engineering work?",
                      suggestions: defaultPrompts.slice(0, 3),
                    },
                  ])
                }
                className="p-1.5 border border-border rounded-lg text-muted hover:text-text hover:border-accent transition-colors"
                title="Reset Conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 border border-border rounded-lg text-muted hover:text-text hover:border-accent transition-colors"
                title="Close AI Assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Chat Messages Log */}
          <div
            data-lenis-prevent="true"
            className="flex-1 p-3.5 sm:p-6 overflow-y-auto space-y-4 text-sm font-sans bg-bg/40 overscroll-contain touch-pan-y"
            style={{
              WebkitOverflowScrolling: 'touch',
              touchAction: 'pan-y',
            }}
            onTouchMove={(e) => e.stopPropagation()}
            onWheel={(e) => e.stopPropagation()}
          >
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 items-start ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-accent/15 border border-accent/40 flex items-center justify-center text-accent shrink-0 mt-0.5">
                    <Bot className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-xl p-3.5 sm:p-4 leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-accent text-white font-medium shadow-sm'
                      : 'bg-surface border border-border text-text shadow-sm'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.text}</p>

                  {/* Related Project link badge if present */}
                  {msg.relatedProject && (
                    <div className="mt-3 pt-3 border-t border-border/50">
                      <Link
                        to={`/projects/${msg.relatedProject}`}
                        onClick={onClose}
                        className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-accent hover:underline"
                      >
                        <span>Inspect {msg.relatedProject} Architecture Case Study</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  )}

                  {/* Follow-up suggestions */}
                  {msg.suggestions && msg.suggestions.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-border/50 space-y-1.5">
                      <span className="mono-label text-[10px] text-muted block font-bold">
                        SUGGESTED EXPLORATION:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggestions.map((sug, sIdx) => (
                          <button
                            key={sIdx}
                            type="button"
                            onClick={() => handleSend(sug)}
                            className="text-left text-xs font-mono px-2.5 py-1 rounded-md bg-surface-subtle hover:bg-accent/10 border border-border hover:border-accent text-text transition-colors"
                          >
                            {sug} &rarr;
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-surface border border-border flex items-center justify-center text-muted shrink-0 mt-0.5">
                    <User className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 items-center text-muted font-mono text-xs pl-3 pr-4 py-2 bg-surface border border-border/80 rounded-xl shadow-sm w-fit animate-in fade-in duration-200">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-accent shrink-0" />
                <span className="text-text font-medium animate-pulse">{loadingStep || 'Extracting data...'}</span>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick Prompt Chips */}
          <div
            data-lenis-prevent="true"
            className="px-4 py-2.5 bg-surface-subtle border-t border-border/70 flex items-center gap-2 overflow-x-auto whitespace-nowrap touch-pan-x shrink-0"
            style={{
              WebkitOverflowScrolling: 'touch',
              touchAction: 'pan-x',
            }}
            onTouchMove={(e) => e.stopPropagation()}
          >
            <span className="text-[10px] font-mono text-muted uppercase font-bold shrink-0">Prompts:</span>
            {defaultPrompts.slice(0, 4).map((p, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(p)}
                className="text-[11px] font-mono px-3 py-1 rounded-full border border-border bg-surface hover:border-accent text-text transition-colors shrink-0 shadow-sm"
              >
                {p}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <div className="p-3 sm:p-4 bg-surface border-t border-border flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about Pranav's code, stack, or experience..."
              className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-bg text-text text-sm focus:border-accent outline-none font-sans"
            />
            <button
              type="button"
              onClick={() => handleSend()}
              disabled={!input.trim() || loading}
              className="p-2.5 bg-accent hover:bg-accent-hover text-white rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
              title="Send Prompt"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
