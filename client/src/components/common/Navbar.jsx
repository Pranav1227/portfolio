import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Menu, X, ArrowUpRight, FileDown, Eye, ExternalLink, Sparkles, Linkedin, Github, Instagram, Mail, BotIcon } from 'lucide-react';
import MagneticButton from './MagneticButton';
import { getActiveResume, getSocials } from '../../services/api';
import { resolveResumeUrl, getCachedResumeUrl, setCachedResumeUrl } from '../../utils/resumeHelper';

// Removed "Terminal" and numbers per user request
const navItems = [
  { label: 'About', href: '/#about' },
  { label: 'Experience', href: '/#experience' },
  { label: 'Projects', href: '/#projects' },
  { label: 'Skills', href: '/#skills' },
  { label: 'Certifications', href: '/#certifications' },
  { label: 'Contact', href: '/#contact' },
];

export default function Navbar({ onOpenAI }) {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(() => resolveResumeUrl(getCachedResumeUrl()) || '');
  const [socials, setSocials] = useState([
    { platform: 'LinkedIn', url: 'https://www.linkedin.com/in/pranav-bandagle-a104b1283/' },
    { platform: 'GitHub', url: 'https://github.com/Pranav1227' },
    { platform: 'Instagram', url: 'https://www.instagram.com/pranav.5.1' },
    { platform: 'Email', url: 'mailto:pranavbandagle18@gmail.com' }
  ]);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 25);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    getSocials()
      .then(res => {
        if (res.data?.data && res.data.data.length > 0) {
          setSocials(res.data.data);
        }
      })
      .catch(() => {});

    getActiveResume()
      .then(res => {
        if (res.data?.data?.fileUrl) {
          const cleanUrl = resolveResumeUrl(res.data.data.fileUrl);
          setResumeUrl(cleanUrl);
          setCachedResumeUrl(cleanUrl);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [location]);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    setIsOpen(false);
    const targetId = href.replace('/#', '#').replace('#', '');

    if (location.pathname === '/') {
      const element = document.getElementById(targetId);
      if (element) {
        if (window.__lenisInstance) {
          window.__lenisInstance.scrollTo(element, { offset: -70, duration: 1.2 });
        } else {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      } else if (href === '/') {
        if (window.__lenisInstance) {
          window.__lenisInstance.scrollTo(0, { duration: 1.2 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    } else {
      // Cross-page navigation: navigate to homepage with target hash
      navigate(`/#${targetId}`);
    }
  };

  const handleResumeClick = (e) => {
    setIsOpen(false);
    const targetUrl = resolveResumeUrl(resumeUrl || getCachedResumeUrl());
    if (targetUrl && targetUrl !== '#') {
      // Allow browser's native anchor navigation via target="_blank"
      // NEVER call e.preventDefault() so mobile popup blockers do not kill the tap
      return;
    }
    e.preventDefault();
    getActiveResume().then((res) => {
      const raw = res.data?.data?.fileUrl;
      if (raw) {
        setCachedResumeUrl(raw);
        const u = resolveResumeUrl(raw);
        setResumeUrl(u);
        window.open(u, '_blank', 'noopener,noreferrer');
      }
    }).catch((err) => {
      console.error('Failed to open active resume:', err);
    });
  };

  const getIcon = (platform) => {
    const p = (platform || '').toLowerCase();
    if (p.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
    if (p.includes('github')) return <Github className="w-4 h-4" />;
    if (p.includes('instagram')) return <Instagram className="w-4 h-4" />;
    return <Mail className="w-4 h-4" />;
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-bg/95 backdrop-blur-md border-b border-border shadow-sm py-3'
            : 'bg-transparent py-4 sm:py-6 border-b border-border/40'
        }`}
      >
        {/* Stretched Navbar matching 1540px container */}
        <div className="w-full max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 flex items-center justify-between">
          {/* Logo / Monogram: Persistent brand anchor with smooth load entrance */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          >
            <Link
              to="/"
              onClick={(e) => handleNavClick(e, '/')}
              className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none"
              aria-label="Pranav Bandagle Home"
            >
              <span className="font-serif text-2xl sm:text-3xl tracking-tight text-text group-hover:text-accent transition-colors font-bold">
                Pranav Bandagle
              </span>
            </Link>
          </motion.div>

          {/* Desktop Nav - Stretched & Clean */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8" aria-label="Main Navigation">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => handleNavClick(e, item.href)}
                className="text-xs font-mono uppercase tracking-widest text-muted hover:text-text transition-colors py-1 relative group font-medium cursor-pointer"
              >
                <span>{item.label}</span>
                <span className="absolute bottom-0 left-0 w-0 h-[1.5px] bg-accent transition-all duration-200 group-hover:w-full" />
              </a>
            ))}
          </nav>

          {/* Actions: AI Assistant Pill + Resume CTA + Mobile Burger */}
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              onClick={onOpenAI}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-accent/40 bg-accent/10 hover:bg-accent/20 text-accent font-mono text-xs uppercase tracking-wider transition-all duration-200 shadow-sm"
              title="Chat with Pranav AI Copilot"
            >
              <BotIcon className="w-3.5 h-3.5 animate-ai-pulse" />
              <span className="font-bold">Ask AI</span>
            </button>

            <MagneticButton
              as="a"
              href={resolveResumeUrl(resumeUrl || getCachedResumeUrl()) || '#'}
              onClick={handleResumeClick}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono tracking-wider uppercase px-3.5 py-2 border border-border bg-surface hover:border-accent text-text rounded-md shadow-sm font-medium cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-accent" />
              <span>Resume</span>
            </MagneticButton>

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="lg:hidden p-2 text-text border border-border rounded-md bg-surface hover:border-accent focus:outline-none"
              aria-label={isOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={isOpen}
            >
              {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Fullscreen Mobile Navigation Menu: Explicit solid background and high-contrast text */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-0 z-50 bg-[#F6F4EF] text-[#16181B] flex flex-col justify-between p-5 sm:p-8 pt-5 sm:pt-6 lg:hidden overflow-y-auto shadow-2xl"
          >
            <div className="space-y-6">
              {/* Mobile Top Header: Logo on left, Ask AI and Close button on right */}
              <div className="flex items-center justify-between border-b border-[#E3DFD6] pb-4">
                <Link
                  to="/"
                  onClick={(e) => handleNavClick(e, '/')}
                  className="flex items-center gap-2 group focus:outline-none"
                  aria-label="Pranav Bandagle Home"
                >
                  <span className="font-serif text-2xl tracking-tight text-[#16181B] font-bold">
                    Pranav Bandagle
                  </span>
                </Link>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      if (onOpenAI) onOpenAI();
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-[#8A6A3B] bg-[#8A6A3B]/10 hover:bg-[#8A6A3B]/20 px-2.5 py-1.5 rounded-full border border-[#8A6A3B]/30 font-bold transition-colors"
                  >
                    <BotIcon className="w-3.5 h-3.5" />
                    <span>Ask AI</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="p-1.5 rounded-md border border-[#E3DFD6] bg-white text-[#16181B] hover:text-[#8A6A3B] active:scale-95 transition-all shadow-sm"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <nav className="flex flex-col space-y-2">
                {navItems.map((item, index) => (
                  <motion.a
                    key={item.label}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.04, duration: 0.25 }}
                    className="flex items-center justify-between py-3 border-b border-[#E3DFD6] text-[#16181B] hover:text-[#8A6A3B] group"
                  >
                    <span className="font-serif text-3xl tracking-tight font-bold text-[#16181B] group-hover:text-[#8A6A3B] transition-colors">
                      {item.label}
                    </span>
                    <ArrowUpRight className="w-5 h-5 text-[#8A6A3B] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </motion.a>
                ))}
              </nav>

              {/* Mobile Connect / Social Links */}
              <div className="pt-2">
                <span className="mono-label text-[#8A6A3B] text-[11px] font-bold block mb-2.5">
                  CONNECT / SOCIALS
                </span>
                <div className="grid grid-cols-4 gap-2">
                  {socials.map((s, idx) => (
                    <a
                      key={idx}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-col items-center justify-center p-2.5 rounded-xl border border-[#E3DFD6] bg-white text-[#16181B] hover:text-[#8A6A3B] hover:border-[#8A6A3B] transition-all shadow-sm active:scale-95"
                      aria-label={s.platform}
                    >
                      {getIcon(s.platform)}
                      <span className="text-[10px] font-mono mt-1 font-medium">{s.platform}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E3DFD6] flex flex-col sm:flex-row gap-3 justify-between items-start sm:items-center">
              <a
                href={resolveResumeUrl(resumeUrl || getCachedResumeUrl()) || '#'}
                onClick={handleResumeClick}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-xs tracking-wider uppercase text-[#8A6A3B] border border-[#8A6A3B]/40 px-4 py-2.5 rounded bg-white w-full sm:w-auto justify-center font-semibold shadow-sm active:scale-95 transition-all cursor-pointer"
              >
                <Eye className="w-4 h-4" />
                <span>View Resume (PDF)</span>
                <ExternalLink className="w-3.5 h-3.5 opacity-70" />
              </a>
              <span className="font-mono text-xs text-[#686C74]">
                Mumbai, India
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
