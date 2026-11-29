import React, { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import { Sparkles, UserPen } from 'lucide-react';
import { SectionHeaderReveal } from '../common/scrollMotion';

function ManifestoWord({ word, index, total, scrollYProgress, shouldReduce }) {
  // Manifesto words illuminate from 0.05 and complete fully by 0.62
  const start = 0.05 + (index / total) * 0.52;
  const end = Math.min(start + 0.06, 0.62);

  // Smoothly transitions from light gray (#C5C2BA) to rich dark text (#16181B)
  const color = useTransform(
    scrollYProgress,
    [start, end],
    shouldReduce ? ['#16181B', '#16181B'] : ['#C5C2BA', '#16181B']
  );
  const opacity = useTransform(
    scrollYProgress,
    [start, end],
    shouldReduce ? [1, 1] : [0.35, 1.0]
  );

  return (
    <motion.span
      style={{ color, opacity }}
      className="inline-block transition-colors will-change-transform"
    >
      {word}&nbsp;
    </motion.span>
  );
}

function AboutPillarCard({ pillar, index, total = 3, scrollYProgress, isDesktop, shouldReduce }) {
  // Reveal each pillar one by one on scroll strictly AFTER manifesto is fully displayed (0.65 to 0.96)
  const step = 0.28 / total;
  const start = 0.66 + index * step;
  const end = Math.min(start + 0.09, 0.98);

  const opacity = useTransform(
    scrollYProgress,
    [start, end],
    isDesktop && !shouldReduce ? [0, 1] : [1, 1]
  );
  const y = useTransform(
    scrollYProgress,
    [start, end],
    isDesktop && !shouldReduce ? [28, 0] : [0, 0]
  );

  return (
    <motion.div
      style={isDesktop && !shouldReduce ? { opacity, y } : { opacity: 1, y: 0 }}
      className="p-4 sm:p-5 lg:p-3.5 xl:p-6 2xl:p-7 border border-border bg-surface hover:border-accent transition-colors duration-200 rounded-xl space-y-2 lg:space-y-1.5 xl:space-y-2.5 shadow-sm group will-change-transform"
    >
      <h3 className="font-serif text-base sm:text-lg md:text-xl lg:text-base xl:text-xl 2xl:text-2xl text-text group-hover:text-accent transition-colors font-semibold">
        {pillar.title}
      </h3>
      <p className="text-muted text-xs sm:text-sm md:text-sm lg:text-xs xl:text-sm 2xl:text-base font-sans leading-relaxed">
        {pillar.description}
      </p>
    </motion.div>
  );
}

export default function About({ profile }) {
  const shouldReduce = useReducedMotion();
  const sectionRef = useRef(null);
  const mobileTrackRef = useRef(null);

  const [isDesktop, setIsDesktop] = useState(true);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 1024);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // Desktop pins the full About spread; mobile pins the Title Header + Manifesto Card together
  const desktopScroll = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
    layoutEffect: false,
  });

  const mobileScroll = useScroll({
    target: mobileTrackRef,
    offset: ['start 80px', 'end end'],
    layoutEffect: false,
  });

  const activeScrollYProgress = isDesktop ? desktopScroll.scrollYProgress : mobileScroll.scrollYProgress;

  const pillarsTitleOpacity = useTransform(
    activeScrollYProgress,
    [0.63, 0.68],
    isDesktop && !shouldReduce ? [0, 1] : [1, 1]
  );

  const intro =
    profile?.intro ||
    'Software engineer based in Mumbai, India. I specialize in designing and engineering high-throughput web applications with clean architecture, resilient REST APIs, and minimal, accessible interfaces. Proficient in both modern JavaScript/TypeScript ecosystems and Java enterprise stacks.';

  const principles = profile?.principles?.length > 0 ? profile.principles : [
    {
      title: 'Clean Architecture',
      description:
        'Building structured applications with reusable components, organized backend logic, modular code, and clear API communication between frontend and backend.',
    },
    {
      title: 'Latency & Resilience',
      description:
        'Improving application performance through efficient API handling, optimized database operations, responsive interfaces, and practical performance improvements.',
    },
    {
      title: 'AI & Dual-Stack Versatility',
      description:
        'Working across React, Node.js, Express, MongoDB, and Java Spring Boot while exploring AI integrations to build smarter and more useful digital experiences.',
    },
  ];

  const words = intro.split(' ');

  return (
    <section
      id="about"
      ref={sectionRef}
      className={
        shouldReduce
          ? 'relative border-t border-border py-20 sm:py-28'
          : 'relative border-t border-border lg:h-[220vh] max-lg:py-12 max-lg:sm:py-16'
      }
    >
      <div
        className={
          shouldReduce
            ? 'max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16'
            : 'lg:sticky lg:top-20 lg:min-h-[calc(100vh-5rem)] lg:flex lg:flex-col lg:justify-center max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-4 lg:py-0'
        }
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 xl:gap-12 2xl:gap-14 items-start">
          {/* Desktop Left Column: Heading (shown on desktop >= 1024px) */}
          <div className="hidden lg:block lg:col-span-5 space-y-4">
            <SectionHeaderReveal
              badge="PHILOSOPHY & ENGINEERING CORE"
              title="Engineering resilient digital foundations."
              subtitle="I build modern web applications by combining practical engineering, thoughtful UI/UX, and problem-solving. My focus is on creating maintainable, scalable solutions that solve real-world problems through clean code and reliable architecture."
              className="space-y-4"
            />
          </div>

          {/* Right Column (desktop) / Full Content Column (mobile) */}
          <div className="lg:col-span-7 space-y-8 sm:space-y-10">
            {/* Mobile Pinned Runway: Pins BOTH the Title Header AND Manifesto Card together! */}
            <div
              ref={mobileTrackRef}
              className={shouldReduce ? 'relative' : 'relative max-lg:min-h-[125vh]'}
            >
              <div className={shouldReduce ? '' : 'max-lg:sticky max-lg:top-20 max-lg:z-10'}>
                {/* Mobile Title Header: STOPS right below the navbar on mobile, never goes above! */}
                <div className="lg:hidden pb-3.5 space-y-1.5 bg-bg">
                  <SectionHeaderReveal
                    badge="PHILOSOPHY & ENGINEERING CORE"
                    title="Engineering resilient digital foundations."
                    subtitle="Graduated with a Bachelor of Engineering in Computer Engineering from Mumbai."
                    className="space-y-1.5"
                    titleClass="font-serif text-3xl sm:text-4xl md:text-4xl lg:text-4xl xl:text-5xl 2xl:text-6xl tracking-tight text-text font-bold"
                    subtitleClass="text-muted text-xs sm:text-sm md:text-sm lg:text-sm xl:text-base 2xl:text-lg font-sans leading-relaxed"
                  />
                </div>

                {/* Manifesto Card: Sits directly beneath the stopped Title Header */}
                <div className="border border-border p-4 sm:p-6 lg:p-5 xl:p-7 2xl:p-8 rounded-xl bg-surface shadow-sm relative will-change-transform">
                  <div className="flex items-center gap-2 mb-2 sm:mb-3">
                    <UserPen className="w-4 h-4 text-accent" />
                    <span className="mono-label text-accent font-bold text-xs">MANIFESTO</span>
                  </div>

                  {/* Scroll-driven word-by-word text reveal with pinning until the last letter is visible */}
                  <p className="font-serif text-lg sm:text-xl md:text-xl lg:text-lg xl:text-2xl 2xl:text-3xl leading-relaxed italic font-medium select-none">
                    <span className="text-accent mr-1 inline-block select-none font-serif">&ldquo;</span>
                    {words.map((word, wIdx) => (
                      <ManifestoWord
                        key={wIdx}
                        word={word}
                        index={wIdx}
                        total={words.length}
                        scrollYProgress={activeScrollYProgress}
                        shouldReduce={shouldReduce}
                      />
                    ))}
                    <span className="text-accent ml-0.5 inline-block select-none font-serif">&rdquo;</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Core Pillars: Reveals one by one strictly after manifesto is fully displayed */}
            <motion.div
              style={isDesktop && !shouldReduce ? { opacity: pillarsTitleOpacity } : { opacity: 1 }}
              className="space-y-4 pt-2 lg:pt-0"
            >
              <span className="mono-label block text-muted font-bold text-xs sm:text-sm">CORE PILLARS</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 lg:gap-3 xl:gap-4 2xl:gap-6">
                {principles.map((p, idx) => (
                  <AboutPillarCard
                    key={idx}
                    pillar={p}
                    index={idx}
                    total={principles.length}
                    scrollYProgress={activeScrollYProgress}
                    isDesktop={isDesktop}
                    shouldReduce={shouldReduce}
                  />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
