import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

/**
 * Hook to check if reduced motion is preferred
 */
export function useIsReducedMotion() {
  const shouldReduce = useReducedMotion();
  return Boolean(shouldReduce);
}

/**
 * Reusable Section Header entrance:
 * Standardized across all sections for identical height, width, and typography.
 * Smoothly animated with staggered entrance transitions on all displays.
 */
export function SectionHeaderReveal({
  badge,
  title,
  subtitle,
  className = 'max-w-4xl mb-8 sm:mb-10 lg:mb-10 xl:mb-12 2xl:mb-16',
  badgeClass = 'mono-label text-accent font-bold',
  titleClass = 'font-serif text-3xl sm:text-4xl md:text-4xl lg:text-4xl xl:text-5xl 2xl:text-6xl tracking-tight text-text mt-2 font-bold',
  subtitleClass = 'text-muted text-xs sm:text-sm md:text-sm lg:text-sm xl:text-base 2xl:text-lg font-sans mt-2.5 sm:mt-3 leading-relaxed',
}) {
  const shouldReduce = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, margin: "0px 0px -48% 0px" }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {badge && (
        <motion.div
          initial={shouldReduce ? false : { opacity: 0, x: -16 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, margin: "0px 0px -48% 0px" }}
          transition={{ duration: 0.45, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
        >
          <span className={badgeClass}>{badge}</span>
        </motion.div>
      )}

      {title && (
        <motion.div
          initial={shouldReduce ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "0px 0px -48% 0px" }}
          transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="mt-1 pb-1"
        >
          <h2 className={titleClass}>{title}</h2>
        </motion.div>
      )}

      {subtitle && (
        <motion.p
          initial={shouldReduce ? false : { opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, margin: "0px 0px -48% 0px" }}
          transition={{ duration: 0.5, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
          className={subtitleClass}
        >
          {subtitle}
        </motion.p>
      )}
    </motion.div>
  );
}

/**
 * Word-by-word mask reveal for Hero titles
 */
export function MaskedWordReveal({ text, className = '' }) {
  const words = (text || '').split(' ');
  const shouldReduce = useReducedMotion();

  if (shouldReduce) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline-flex flex-wrap gap-x-[0.25em] ${className}`}>
      {words.map((word, i) => (
        <span key={i} className="inline-block overflow-hidden py-1 px-1.5 sm:px-2.5 -mx-1.5 sm:-mx-2.5">
          <motion.span
            initial={{ y: '105%', opacity: 0 }}
            animate={{ y: '0%', opacity: 1 }}
            transition={{
              duration: 0.75,
              delay: 0.15 + i * 0.08,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="inline-block will-change-transform pr-1.5"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </span>
  );
}

/**
 * Creates step intervals for scroll scrubbing
 */
export function createScrollInterval(index, total, startProgress = 0.05, endProgress = 0.85) {
  const step = (endProgress - startProgress) / total;
  const start = startProgress + index * step;
  const end = Math.min(start + step * 1.1, endProgress);
  return [start, end];
}
