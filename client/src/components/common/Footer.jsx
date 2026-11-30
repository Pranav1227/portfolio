import React, { useState, useEffect } from 'react';
import { ArrowUp, Github, Linkedin, Instagram, Mail, FileDown } from 'lucide-react';
import { getActiveResume, getSocials } from '../../services/api';
import { resolveResumeUrl, getCachedResumeUrl, setCachedResumeUrl } from '../../utils/resumeHelper';
import MagneticButton from './MagneticButton';

export default function Footer() {
  const [socials, setSocials] = useState([]);
  const [resumeUrl, setResumeUrl] = useState(() => getCachedResumeUrl() || '');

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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getIcon = (platform) => {
    const p = (platform || '').toLowerCase();
    if (p.includes('github')) return <Github className="w-4 h-4" />;
    if (p.includes('linkedin')) return <Linkedin className="w-4 h-4" />;
    if (p.includes('instagram')) return <Instagram className="w-4 h-4" />;
    return <Mail className="w-4 h-4" />;
  };

  return (
    <footer className="border-t border-border bg-surface text-text mt-20 sm:mt-32">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
        {/* Top Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 sm:pb-16 border-b border-border">
          <div className="lg:col-span-7 space-y-4">
            <span className="mono-label text-accent font-semibold">CONTACT / AVAILABILITY</span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl tracking-tight leading-tight font-bold">
              Ready to engineer high-throughput web applications with clean architecture.
            </h2>
            <p className="text-muted text-sm sm:text-base max-w-xl font-sans pt-1">
              Based in Mumbai, India. Specializing in high-performance React frontends, robust Node.js/Express APIs, AI automation, and scalable Java Spring Boot backends.
            </p>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
            <div>
              <span className="mono-label text-muted">DIRECT CONNECT</span>
              <div className="mt-3.5 flex flex-wrap gap-2.5">
                {socials.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 text-xs font-mono tracking-wider border border-border bg-surface-subtle hover:border-accent text-text rounded-md transition-colors group shadow-sm"
                  >
                    <span className="text-muted group-hover:text-accent transition-colors">
                      {getIcon(s.platform)}
                    </span>
                    <span>{s.platform}</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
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
                className="inline-flex items-center gap-2 text-xs font-mono tracking-wider uppercase px-4 py-2.5 border border-accent/40 bg-accent/10 hover:bg-accent/20 text-accent rounded-md transition-colors font-medium shadow-sm active:scale-95 cursor-pointer"
              >
                <FileDown className="w-4 h-4" />
                <span>Resume (PDF)</span>
              </a>

              <MagneticButton
                onClick={scrollToTop}
                aria-label="Back to top"
                className="p-2.5 border border-border bg-surface-subtle hover:border-accent text-muted hover:text-text rounded-md transition-colors"
              >
                <ArrowUp className="w-4 h-4" />
              </MagneticButton>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono text-muted">
          <p>&copy; {new Date().getFullYear()} Pranav Bandagle. All rights reserved.</p>
          <div className="flex items-center gap-4 sm:gap-6">
            <span>MUMBAI, INDIA</span>
            <span>&bull;</span>
            <span className="text-text font-semibold">LATENCY &amp; ARCHITECTURE FIRST</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
