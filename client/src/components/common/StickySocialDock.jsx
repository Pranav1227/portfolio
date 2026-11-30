import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Linkedin, Github, Instagram, Mail, FileDown, ArrowUp } from 'lucide-react';
import { getActiveResume, getSocials } from '../../services/api';
import { resolveResumeUrl, getCachedResumeUrl, setCachedResumeUrl } from '../../utils/resumeHelper';

export default function StickySocialDock() {
  const [socials, setSocials] = useState([]);
  const [resumeUrl, setResumeUrl] = useState(() => getCachedResumeUrl() || '');
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [hoveredIdx, setHoveredIdx] = useState(null);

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

    const checkScroll = () => {
      setShowTopBtn(window.scrollY > 200);
    };
    window.addEventListener('scroll', checkScroll, { passive: true });
    return () => window.removeEventListener('scroll', checkScroll);
  }, []);

  const scrollToTop = () => {
    if (window.__lenisInstance) {
      window.__lenisInstance.scrollTo(0, { duration: 1.2 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getIcon = (platform) => {
    const p = (platform || '').toLowerCase();
    if (p.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
    if (p.includes('github')) return <Github className="w-4 h-4" />;
    if (p.includes('instagram')) return <Instagram className="w-4 h-4" />;
    return <Mail className="w-4 h-4" />;
  };

  return (
    <aside
      aria-label="Social Links & Quick Actions"
      className="fixed bottom-5 left-4 md:left-auto md:right-3 sm:md:right-5 md:top-1/2 md:-translate-y-1/2 md:bottom-auto z-40 flex flex-row md:flex-col items-center select-none"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="bg-surface/95 backdrop-blur-md border border-border/80 shadow-lg rounded-full py-1.5 px-3 md:py-3 md:px-2 flex flex-row md:flex-col items-center gap-1.5 sm:gap-2.5"
      >
        {socials.map((s, idx) => (
          <div key={idx} className="relative group flex items-center">
            {/* Tooltip on left for desktop, above for mobile */}
            <div className="absolute bottom-full mb-2 md:bottom-auto md:right-full md:mr-3 pointer-events-none opacity-0 group-hover:opacity-100 -translate-y-1 md:translate-y-0 md:-translate-x-1 group-hover:translate-y-0 md:group-hover:translate-x-0 transition-all duration-200 z-50">
              <span className="font-mono text-[10px] tracking-wider uppercase px-2 py-1 bg-text text-surface rounded shadow-md whitespace-nowrap font-medium">
                {s.platform}
              </span>
            </div>

            <a
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open ${s.platform}`}
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-muted hover:text-accent hover:bg-accent/10 transition-all duration-200"
            >
              {getIcon(s.platform)}
            </a>
          </div>
        ))}

        {/* Divider: vertical on mobile, horizontal on desktop */}
        <div className="w-[1px] h-4 md:w-4 md:h-[1px] bg-border mx-0.5 md:my-0.5" />

        {/* Resume View Pill */}
        <div className="relative group flex items-center">
          <div className="absolute bottom-full mb-2 md:bottom-auto md:right-full md:mr-3 pointer-events-none opacity-0 group-hover:opacity-100 -translate-y-1 md:translate-y-0 md:-translate-x-1 group-hover:translate-y-0 md:group-hover:translate-x-0 transition-all duration-200 z-50">
            <span className="font-mono text-[10px] tracking-wider uppercase px-2 py-1 bg-accent text-white rounded shadow-md whitespace-nowrap font-medium">
              View Resume
            </span>
          </div>

          <a
            href={resolveResumeUrl(resumeUrl) || '#'}
            onClick={(e) => {
              const targetUrl = resolveResumeUrl(resumeUrl || getCachedResumeUrl());
              if (targetUrl) {
                window.open(targetUrl, '_blank', 'noopener,noreferrer');
                e.preventDefault();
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
              });
            }}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Resume"
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-accent hover:bg-accent/15 transition-all duration-200 cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </a>
        </div>

        {/* Back to top button */}
        {showTopBtn && (
          <div className="relative group flex items-center">
            <div className="absolute bottom-full mb-2 md:bottom-auto md:right-full md:mr-3 pointer-events-none opacity-0 group-hover:opacity-100 -translate-y-1 md:translate-y-0 md:-translate-x-1 group-hover:translate-y-0 md:group-hover:translate-x-0 transition-all duration-200 z-50">
              <span className="font-mono text-[10px] tracking-wider uppercase px-2 py-1 bg-text text-surface rounded shadow-md whitespace-nowrap font-medium">
                Back to Top
              </span>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Scroll to top"
              className="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-muted hover:text-text hover:bg-surface-subtle transition-all duration-200"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </motion.div>
    </aside>
  );
}
