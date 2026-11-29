import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';

const technologies = [
  'React 18',
  'Node.js',
  'Express.js',
  'MongoDB',
  'Java Spring Boot',
  'RESTful Architecture',
  'MySQL',
  'Tailwind CSS',
  'Redis Caching',
  'Angular',
  'Hibernate ORM',
  'TypeScript / JS ES6+',
  'Docker',
  'Git & GitHub',
];

export default function TechMarquee({ skills }) {
  const containerRef = useRef(null);
  const shouldReduce = useReducedMotion();

  // Dynamically render skills loaded from MongoDB
  const techList =
    skills && skills.length > 0
      ? skills.flatMap((grp) => (grp.items ? grp.items.map((i) => i.name) : [grp.name || grp]))
      : technologies;

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
    layoutEffect: false,
  });

  const skewX = useTransform(scrollYProgress, [0, 0.5, 1], shouldReduce ? [0, 0, 0] : [-1.5, 0, 1.5]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.6, 1, 1, 0.6]);

  return (
    <motion.div
      ref={containerRef}
      style={{ skewX, opacity }}
      className="w-full border-y border-border py-4 bg-surface/30 overflow-hidden relative select-none will-change-transform"
    >
      <div className="flex whitespace-nowrap animate-marquee">
        {/* Render twice for seamless loop */}
        {[...techList, ...techList].map((tech, index) => (
          <div key={index} className="inline-flex items-center mx-5 sm:mx-8">
            <span className="font-mono text-xs sm:text-sm uppercase tracking-widest text-muted hover:text-text transition-colors">
              {tech}
            </span>
            <span className="ml-5 sm:ml-8 text-accent/50 text-xs">&bull;</span>
          </div>
        ))}
      </div>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0%); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          width: max-content;
          animation: marquee 35s linear infinite;
        }
        .animate-marquee:hover {
          animation-play-state: paused;
        }
      `}</style>
    </motion.div>
  );
}
