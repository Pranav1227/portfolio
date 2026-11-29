import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useMotionValue, useTransform, useReducedMotion } from 'framer-motion';
import Skeleton from '../common/Skeleton';
import SpotlightCard from '../common/SpotlightCard';
import { Server, Code2, Terminal, Wrench } from 'lucide-react';
import { SectionHeaderReveal } from '../common/scrollMotion';

const DEFAULT_SKILL_GROUPS = [
  {
    category: 'MERN Stack',
    order: 0,
    items: [
      { name: 'MongoDB', level: 'Advanced' },
      { name: 'Express.js', level: 'Advanced' },
      { name: 'React.js', level: 'Advanced' },
      { name: 'Node.js', level: 'Advanced' },
    ],
  },
  {
    category: 'Frontend Engineering',
    order: 1,
    items: [
      { name: 'JavaScript (ES6+)', level: 'Advanced' },
      { name: 'Tailwind CSS', level: 'Advanced' },
      { name: 'HTML5 & CSS3', level: 'Advanced' },
      { name: 'Bootstrap', level: 'Proficient' },
      { name: 'Framer Motion', level: 'Proficient' },
    ],
  },
  {
    category: 'Java Ecosystem',
    order: 2,
    items: [
      { name: 'Java (Core & Advanced)', level: 'Advanced' },
      { name: 'Spring Boot', level: 'Proficient' },
      { name: 'Angular', level: 'Proficient' },
      { name: 'MySQL', level: 'Advanced' },
      { name: 'Hibernate / JPA', level: 'Proficient' },
    ],
  },
  {
    category: 'Tools & Architecture',
    order: 3,
    items: [
      { name: 'Git & GitHub', level: 'Advanced' },
      { name: 'Redis', level: 'Proficient' },
      { name: 'Postman', level: 'Advanced' },
      { name: 'RESTful Architecture', level: 'Advanced' },
      { name: 'VS Code & Eclipse', level: 'Advanced' },
    ],
  },
];

/**
 * Skiper104 Technical Capabilities Card with Bidirectional Scroll Rise & Fall Physics
 *
 * Sequence on PC/Laptop:
 * 1. Title Header reveals FIRST at top (0.00 -> 0.10 progress)
 * 2. Card 1 appears from bottom to top (0.10 -> 0.24)
 * 3. Card 2 appears from bottom to top (0.28 -> 0.42)
 * 4. Card 3 appears from bottom to top (0.46 -> 0.60)
 * 5. Card 4 appears from bottom to top (0.64 -> 0.78)
 * 6. Settle window for all 4 cards (0.78 -> 1.00)
 *
 * On reverse scroll, exact inverse: cards retreat top-to-bottom one-by-one.
 * On mobile: individual viewport-driven entrance (confirmed perfect by user).
 */
function Skiper104SkillCard({
  group,
  gIdx,
  desktopScrollYProgress,
  isDesktop,
  getCategoryIcon,
  shouldReduce,
}) {
  const cardRef = useRef(null);

  // Mobile individual scroll tracking (transitions happen from above the center of the screen)
  const mobileScroll = useScroll({
    target: cardRef,
    offset: ['start 55%', 'start 20%'],
    layoutEffect: false,
  });

  // Dedicated non-overlapping sequential ranges for PC/Laptop
  // Card 0: 0.10 -> 0.24
  // Card 1: 0.28 -> 0.42
  // Card 2: 0.46 -> 0.60
  // Card 3: 0.64 -> 0.78
  const start = 0.10 + gIdx * 0.18;
  const end = start + 0.14;

  // Desktop transforms (from bottom to top on scroll down, top to bottom on reverse scroll)
  const desktopY = useTransform(
    desktopScrollYProgress,
    [start, end],
    shouldReduce ? [0, 0] : [90, 0]
  );
  const desktopOpacity = useTransform(
    desktopScrollYProgress,
    [start, end],
    shouldReduce ? [1, 1] : [0, 1]
  );
  const desktopScale = useTransform(
    desktopScrollYProgress,
    [start, end],
    shouldReduce ? [1, 1] : [0.93, 1]
  );
  const desktopPointerEvents = useTransform(
    desktopOpacity,
    (val) => (val > 0.5 ? 'auto' : 'none')
  );

  // Mobile transforms (triggers individually per card as each scrolls into viewport)
  const mobileY = useTransform(
    mobileScroll.scrollYProgress,
    [0, 1],
    shouldReduce ? [0, 0] : [60, 0]
  );
  const mobileOpacity = useTransform(
    mobileScroll.scrollYProgress,
    [0, 1],
    shouldReduce ? [1, 1] : [0, 1]
  );
  const mobileScale = useTransform(
    mobileScroll.scrollYProgress,
    [0, 1],
    shouldReduce ? [1, 1] : [0.95, 1]
  );

  const y = isDesktop ? desktopY : mobileY;
  const opacity = isDesktop ? desktopOpacity : mobileOpacity;
  const scale = isDesktop ? desktopScale : mobileScale;
  const pointerEvents = isDesktop ? desktopPointerEvents : 'auto';

  return (
    <motion.div
      ref={cardRef}
      style={{ y, opacity, scale, pointerEvents }}
      className="relative flex flex-col justify-between h-full will-change-transform"
    >
      <motion.div
        whileHover={shouldReduce ? {} : { y: -6, transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] } }}
        className="h-full flex flex-col"
      >
        <SpotlightCard className="p-4 sm:p-5 lg:p-4 xl:p-6 2xl:p-7 rounded-xl border border-border bg-surface shadow-sm hover:shadow-xl hover:border-accent transition-all duration-300 flex-1 flex flex-col justify-between group">
          <div>
            {/* Category Header (Numbers Removed) */}
            <div className="flex items-center justify-between pb-2.5 sm:pb-3.5 border-b border-border/60 mb-3.5 lg:mb-3 xl:mb-4 2xl:mb-5">
              <span className="font-serif text-base sm:text-lg md:text-xl lg:text-base xl:text-xl 2xl:text-2xl text-text font-bold group-hover:text-accent transition-colors duration-200">
                {group.category}
              </span>
              <div className="p-1.5 sm:p-2 rounded-lg bg-surface-subtle border border-border text-accent group-hover:bg-accent group-hover:text-white group-hover:border-accent group-hover:rotate-6 transition-all duration-300 shadow-sm shrink-0">
                {getCategoryIcon(group.category)}
              </div>
            </div>

            {/* Skill Items List */}
            <ul className="space-y-1.5 sm:space-y-2 lg:space-y-1.5 xl:space-y-2 2xl:space-y-2.5">
              {group.items?.map((item, iIdx) => (
                <li
                  key={iIdx}
                  className="flex items-center justify-between text-xs font-mono group/item py-1 sm:py-1.5 lg:py-1 xl:py-1.5 border-b border-border/30 last:border-b-0 hover:translate-x-1 transition-transform duration-200 cursor-default"
                >
                  <span className="text-text font-sans font-medium text-xs sm:text-sm lg:text-xs xl:text-sm 2xl:text-base group-hover/item:text-accent transition-colors duration-150">
                    {item.name}
                  </span>
                  <span className="text-[9px] sm:text-[10px] xl:text-xs 2xl:text-xs font-mono px-1.5 sm:px-2 xl:px-2.5 py-0.5 rounded bg-surface-subtle border border-border text-muted group-hover/item:border-accent group-hover/item:bg-accent group-hover/item:text-white transition-all duration-200 shadow-2xs">
                    {item.level || 'Advanced'}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Card Footer (Stage Numbers Removed) */}
          <div className="pt-2.5 sm:pt-4 lg:pt-2.5 xl:pt-3.5 2xl:pt-4 mt-3 sm:mt-5 lg:mt-3 xl:mt-4 2xl:mt-5 border-t border-border/40 font-mono text-[9px] sm:text-[10px] text-muted flex justify-between items-center">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse group-hover:scale-125 transition-transform duration-200" />
              <span className="group-hover:text-text transition-colors duration-200 uppercase tracking-wider font-semibold">
                ACTIVE
              </span>
            </span>
            <span className="text-accent font-bold group-hover:translate-x-0.5 transition-transform duration-200">
              {group.items?.length || 0} MODULES
            </span>
          </div>
        </SpotlightCard>
      </motion.div>
    </motion.div>
  );
}

export default function SkillsSection({ skills, loading }) {
  const shouldReduce = useReducedMotion();
  const sectionRef = useRef(null);

  const [isDesktop, setIsDesktop] = useState(true);

  // Direct GPU-accelerated motion value tracking section progress in real time (0.0 to 1.0)
  // Completely immune to initial mount ref delays, async layout shifts, or document height changes
  const desktopProgress = useMotionValue(0);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      const rect = sectionRef.current.getBoundingClientRect();
      const windowH = window.innerHeight;
      const totalScrollable = rect.height - windowH;
      if (totalScrollable <= 0) return;

      // Starts when section reaches sticky point (top-20 / 80px)
      // Finishes when section bottom reaches viewport bottom
      const currentScroll = 80 - rect.top;
      const rawProgress = currentScroll / totalScrollable;
      const clamped = Math.max(0, Math.min(1, rawProgress));
      desktopProgress.set(clamped);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [desktopProgress]);

  const rawGroups = skills && skills.length > 0 ? skills : DEFAULT_SKILL_GROUPS;
  const skillGroups = rawGroups;

  const getCategoryIcon = (category) => {
    const c = (category || '').toLowerCase();
    if (c.includes('mern') || c.includes('full stack')) return <Server className="w-4 h-4 transition-colors duration-200" />;
    if (c.includes('front')) return <Code2 className="w-4 h-4 transition-colors duration-200" />;
    if (c.includes('java')) return <Terminal className="w-4 h-4 transition-colors duration-200" />;
    return <Wrench className="w-4 h-4 transition-colors duration-200" />;
  };

  return (
    <section
      id="skills"
      ref={sectionRef}
      className={
        shouldReduce
          ? 'relative border-t border-border py-20 sm:py-28'
          : 'relative border-t border-border lg:h-[280vh] max-lg:py-20 max-lg:sm:py-28'
      }
    >
      <div
        className={
          shouldReduce
            ? 'max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16'
            : 'lg:sticky lg:top-20 lg:min-h-[calc(100vh-5rem)] lg:flex lg:flex-col lg:justify-center max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-8 lg:py-0'
        }
      >
        {/* Standardized Section Header: Shows First at Top */}
        <SectionHeaderReveal
          badge="TECHNICAL CAPABILITIES"
          title="Specializations & Stack"
          subtitle="Technologies, frameworks, and tools I use to build modern full-stack applications and practical software solutions."
          className="max-w-none w-full mb-6 sm:mb-8 lg:mb-6 xl:mb-8 2xl:mb-12"
          subtitleClass="text-muted text-xs sm:text-sm md:text-sm lg:text-sm xl:text-base 2xl:text-lg font-sans mt-2.5 sm:mt-3 leading-relaxed max-w-none"
        />

        {/* Sequential 1-by-1 Bottom-to-Top and Reverse Top-to-Bottom Card Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-3.5 xl:gap-5 2xl:gap-6">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-72 w-full rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-3.5 xl:gap-5 2xl:gap-6 items-stretch">
            {skillGroups.map((group, gIdx) => (
              <Skiper104SkillCard
                key={group._id || gIdx}
                group={group}
                gIdx={gIdx}
                desktopScrollYProgress={desktopProgress}
                isDesktop={isDesktop}
                getCategoryIcon={getCategoryIcon}
                shouldReduce={shouldReduce}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
