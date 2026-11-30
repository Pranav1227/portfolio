import React, { useState, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import Skeleton from '../common/Skeleton';
import { Award, ExternalLink, Eye, X } from 'lucide-react';
import { SectionHeaderReveal } from '../common/scrollMotion';
import { optimizeImageUrl } from '../../utils/imageHelper';

function CertCardItem({ cert, idx, total, scrollYProgress, setSelectedCert, shouldReduce }) {
  const start = 0.15 + (idx / total) * 0.45;
  const end = Math.min(start + 0.28, 0.9);

  // Cards fan out from a slight pile rotation settling to 0
  const rotate = useTransform(
    scrollYProgress,
    [start, end],
    shouldReduce ? [0, 0] : (idx % 2 === 0 ? [-3, 0] : [3, 0])
  );
  const y = useTransform(scrollYProgress, [start, end], shouldReduce ? [0, 0] : [45, 0]);
  const scale = useTransform(scrollYProgress, [start, end], shouldReduce ? [1, 1] : [0.94, 1]);
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);

  return (
    <motion.div
      style={{ rotate, y, scale, opacity }}
      className="border border-border bg-surface p-4 sm:p-6 lg:p-5 xl:p-7 2xl:p-8 rounded-xl hover:border-accent transition-colors duration-200 flex flex-col justify-between shadow-sm group will-change-transform origin-center"
    >
      <div>
        <div className="flex items-start justify-between gap-4 pb-3.5 sm:pb-4 border-b border-border/50">
          <div className="flex items-center gap-2.5">
            <Award className="w-4 h-4 sm:w-5 sm:h-5 text-accent" />
            <span className="mono-label text-accent font-bold text-[11px] sm:text-xs">{cert.issuer}</span>
          </div>
          {(cert.issueYear || cert.issueDate) && (
            <span className="font-mono text-[11px] sm:text-xs text-accent font-semibold px-2 py-0.5 rounded bg-accent/10 border border-accent/30">
              {cert.issueYear || cert.issueDate}
            </span>
          )}
        </div>

        <h3 className="font-serif text-xl sm:text-2xl lg:text-xl xl:text-2xl 2xl:text-3xl text-text group-hover:text-accent transition-colors mt-3 sm:mt-4 font-bold">
          {cert.title}
        </h3>

        <p className="text-muted text-xs sm:text-sm lg:text-xs xl:text-sm 2xl:text-base font-sans mt-2.5 sm:mt-3 leading-relaxed">
          {cert.description}
        </p>
      </div>

      {/* Actions: View Certificate on the left, Link on the right */}
      {(cert.certificateImage || cert.certificateUrl) && (
        <div className="pt-4 sm:pt-5 mt-4 sm:mt-5 border-t border-border/50 flex items-center justify-between gap-2">
          <div>
            {cert.certificateImage && (
              <button
                type="button"
                onClick={() => setSelectedCert(cert)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono border border-border bg-surface-subtle hover:border-accent hover:text-accent text-text rounded-md transition-colors cursor-pointer shadow-2xs"
              >
                <Eye className="w-3.5 h-3.5 text-accent" />
                <span>View Certificate</span>
              </button>
            )}
          </div>

          <div>
            {cert.certificateUrl && (
              <a
                href={cert.certificateUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 border border-border bg-surface-subtle hover:border-accent text-muted hover:text-accent rounded-md transition-colors inline-flex items-center justify-center shadow-2xs"
                aria-label={`Verify ${cert.title}`}
              >
                <ExternalLink className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      )}
    </motion.div>
  );
}

export default function CertificationsSection({ certifications, loading }) {
  const [selectedCert, setSelectedCert] = useState(null);
  const sectionRef = useRef(null);
  const shouldReduce = useReducedMotion();

  // Scroll offset begins at 55% (above center of screen) per user request
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 55%', 'center 25%'],
    layoutEffect: false,
  });

  if (loading) {
    return (
      <section ref={sectionRef} style={{ position: 'relative' }} className="relative max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 py-20 border-t border-border">
        <Skeleton className="h-6 w-32 mb-6" />
        <Skeleton className="h-12 w-80 mb-12" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </section>
    );
  }

  const items = certifications || [];

  return (
    <section
      id="certifications"
      ref={sectionRef}
      className="max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-12 sm:py-20 lg:py-16 xl:py-24 2xl:py-28 border-t border-border"
    >
      {/* Section Header with standardized unmask */}
      <SectionHeaderReveal
        badge="VERIFIED CREDENTIALS"
        title="Milestones & Certifications"
        subtitle="Industry qualifications across enterprise Java Spring Boot architectures and modern full-stack web engineering."
        className="max-w-none w-full mb-6 sm:mb-8 lg:mb-10 xl:mb-12"
        subtitleClass="text-muted text-xs sm:text-sm md:text-sm lg:text-sm xl:text-base 2xl:text-lg font-sans mt-2.5 sm:mt-3 leading-relaxed max-w-none"
      />

      {/* Grid: Fan-out card settling */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 xl:gap-8">
        {items.map((cert, idx) => (
          <CertCardItem
            key={cert._id || idx}
            cert={cert}
            idx={idx}
            total={items.length}
            scrollYProgress={scrollYProgress}
            setSelectedCert={setSelectedCert}
            shouldReduce={shouldReduce}
          />
        ))}
      </div>

      {/* Modal Lightbox for Certificate View */}
      <AnimatePresence>
        {selectedCert && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="bg-surface border border-border rounded-xl max-w-3xl w-full p-6 relative overflow-hidden shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-border mb-4">
                <div>
                  <h4 className="font-serif text-xl font-bold text-text">
                    {selectedCert.title}
                  </h4>
                  <p className="text-xs font-mono text-muted mt-0.5">
                    {selectedCert.issuer} {(selectedCert.issueYear || selectedCert.issueDate) ? `• ${selectedCert.issueYear || selectedCert.issueDate}` : ''}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="p-1 rounded-md hover:bg-surface-subtle text-muted hover:text-text transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="max-h-[70vh] overflow-y-auto rounded-lg border border-border bg-black/5 flex items-center justify-center">
                <img
                  src={optimizeImageUrl(selectedCert.certificateImage, { width: 1200 })}
                  alt={selectedCert.title}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-auto object-contain max-h-[65vh]"
                />
              </div>

              {selectedCert.skillsCovered && selectedCert.skillsCovered.length > 0 && (
                <div className="mt-4 pt-3 border-t border-border flex flex-wrap gap-1.5 items-center">
                  <span className="text-[11px] font-mono text-muted mr-1">Validated Competencies:</span>
                  {selectedCert.skillsCovered.map((skill, sIdx) => (
                    <span
                      key={sIdx}
                      className="px-2 py-0.5 text-[10px] font-mono rounded bg-surface-subtle border border-border text-text"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
