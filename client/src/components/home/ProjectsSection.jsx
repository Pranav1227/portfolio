import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion';
import Skeleton from '../common/Skeleton';
import { ArrowUpRight, Github, ExternalLink, Sparkles } from 'lucide-react';
import { SectionHeaderReveal } from '../common/scrollMotion';
import { optimizeImageUrl } from '../../utils/imageHelper';

// Single project card inside the interactive shuffle deck
function ProjectDeckCard({
  project,
  index,
  total,
  scrollYProgress,
  onNextCard,
  onSelectCard,
  isActive,
  isMobile,
}) {
  const shouldReduce = useReducedMotion();
  const [showAllTags, setShowAllTags] = useState(false);
  const isAIProject = project.slug === 'oanix-ai' || project.slug === 'borade-ai' || (project.title || '').toLowerCase().includes('ai');
  const isFirst = index === 0;
  const isLast = index === total - 1;

  // Responsive resting angles, scales, and offsets for the physical fan deck
  // Stepped slightly UP (-Y) and fanned so that ALL 3 cards are clearly visible in the deck
  const restingAngles = shouldReduce
    ? [0, 0, 0, 0, 0]
    : isMobile
    ? [0, 1.8, -1.8, 1.5, -1.5]
    : [0, 3.2, -4.2, 3.5, -3.8];
  
  const restingAngle = restingAngles[index % restingAngles.length];
  // Stepped UPWARD (-Y) so cards behind peek out distinctly above the front card
  const restingY = -index * (isMobile ? 8 : 15);
  const restingScale = Math.max(isMobile ? 0.92 : 0.90, 1 - index * (isMobile ? 0.025 : 0.035));

  // Responsive values when a card shuffles to the back of the deck
  const backY = -(total - 1) * (isMobile ? 8 : 15);
  const backScale = Math.max(isMobile ? 0.92 : 0.90, 1 - (total - 1) * (isMobile ? 0.025 : 0.035));
  const backRotate = restingAngles[(index + 1) % restingAngles.length];

  // Right-slide properties when peeling to the back of the deck from the RIGHT
  const rightOutX = isMobile ? 320 : 480;
  const rightOutRotate = shouldReduce ? 0 : 5.5; // Natural dealing tilt to the right
  const rightOutScale = isMobile ? 1.02 : 1.03;
  const rightOutY = -6; // subtle lift

  // Timeline calculation:
  // N - 1 fluid transitions distributed across [0.06, 0.92] so each card has uniform scroll distance,
  // preventing slow sluggish dragging and eliminating abrupt fast acceleration at the end.
  const totalTransitions = Math.max(1, total - 1);
  const segWidth = 0.86 / totalTransitions;

  const transStart = (k) => 0.06 + k * segWidth + segWidth * 0.18;
  const transMidpoint = (k) => 0.06 + k * segWidth + segWidth * 0.52;
  const transEnd = (k) => 0.06 + (k + 1) * segWidth;
  const dwellEnd = (k) => transStart(k);

  let inputRange;
  let yOutput;
  let xOutput;
  let rotateOutput;
  let scaleOutput;
  let opacityOutput;

  if (total === 1) {
    inputRange = [0, 1];
    yOutput = [0, 0];
    xOutput = [0, 0];
    rotateOutput = [0, 0];
    scaleOutput = [1, 1];
    opacityOutput = [1, 1];
  } else if (index === 0) {
    // Card 0: Dwells centered on screen.
    // Transition: slides out to the RIGHT, drops behind the deck, and slides back under into the BACK of the deck!
    inputRange = [0, dwellEnd(0), transMidpoint(0), transEnd(0), 1.0];
    xOutput = [0, 0, rightOutX, 0, 0];
    yOutput = [0, 0, rightOutY, backY, backY];
    rotateOutput = [0, 0, rightOutRotate, backRotate, backRotate];
    scaleOutput = [1.0, 1.0, rightOutScale, backScale, backScale];
    opacityOutput = [1.0, 1.0, 1.0, 0.94, 0.94];
  } else if (index === total - 1) {
    // Last Card: Rests in deck until previous card shuffles behind,
    // then straightens up to front and center until section ends.
    inputRange = [0, transStart(index - 1), transEnd(index - 1), 1.0];
    xOutput = [0, 0, 0, 0];
    yOutput = [restingY, restingY, 0, 0];
    rotateOutput = [restingAngle, restingAngle, 0, 0];
    scaleOutput = [restingScale, restingScale, 1.0, 1.0];
    opacityOutput = [0.94, 0.94, 1.0, 1.0];
  } else {
    // Intermediate Card: Rests in deck, straightens when previous card moves behind,
    // dwells in front, then slides out to the RIGHT and tucks into the back of the deck.
    const enterStart = transStart(index - 1);
    const enterEnd = transEnd(index - 1);
    const exitStart = transStart(index);
    const exitMidpoint = transMidpoint(index);
    const exitEnd = transEnd(index);

    inputRange = [0, enterStart, enterEnd, exitStart, exitMidpoint, exitEnd, 1.0];
    xOutput = [0, 0, 0, 0, rightOutX, 0, 0];
    yOutput = [restingY, restingY, 0, 0, rightOutY, backY, backY];
    rotateOutput = [restingAngle, restingAngle, 0, 0, rightOutRotate, backRotate, backRotate];
    scaleOutput = [restingScale, restingScale, 1.0, 1.0, rightOutScale, backScale, backScale];
    opacityOutput = [0.94, 0.94, 1.0, 1.0, 1.0, 0.94, 0.94];
  }

  const y = useTransform(scrollYProgress, inputRange, yOutput);
  const x = useTransform(scrollYProgress, inputRange, xOutput);
  const rotate = useTransform(scrollYProgress, inputRange, rotateOutput);
  const scale = useTransform(scrollYProgress, inputRange, scaleOutput);
  const opacity = useTransform(scrollYProgress, inputRange, opacityOutput);

  // Dynamic z-index switches at the right-slide midpoint so the card smoothly slips behind the deck
  const zIndex = useTransform(scrollYProgress, (latest) => {
    if (total <= 1) return 20;

    // Has this card already shuffled past its midpoint?
    if (index < total - 1 && latest >= transMidpoint(index)) {
      return 1 + index; // Sits at the back of the deck
    }

    // Find the currently active front card
    let currentFront = 0;
    for (let k = 0; k < total - 1; k++) {
      if (latest >= transMidpoint(k)) {
        currentFront = k + 1;
      }
    }

    if (index === currentFront) {
      return 40; // Front active card
    }
    if (index > currentFront) {
      return 40 - (index - currentFront) * 2; // Waiting in deck behind front
    }
    return 1 + index; // At the back of the stack
  });

  return (
    <motion.div
      style={{
        y,
        x,
        rotate,
        scale,
        opacity,
        zIndex,
      }}
      onClick={() => {
        if (!isActive && onSelectCard) {
          onSelectCard(index);
        }
      }}
      className={`absolute inset-0 mx-auto w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl rounded-2xl sm:rounded-3xl border border-border/85 bg-surface shadow-[0_12px_36px_rgba(0,0,0,0.08)] sm:shadow-[0_22px_55px_rgba(0,0,0,0.12)] p-3.5 sm:p-5 lg:p-4 xl:p-6 2xl:p-7 will-change-transform origin-bottom transition-shadow duration-300 h-full flex flex-col justify-between overflow-hidden ${
        isActive ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      {/* Card Header Bar - No numbering pill on left side */}
      <div className="flex items-center justify-between pb-2 sm:pb-3.5 xl:pb-4 border-b border-border/70 mb-2 sm:mb-3.5 xl:mb-4 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
          <span className="font-mono text-xs xl:text-sm 2xl:text-base text-text font-bold uppercase tracking-wider">
            {project.company}
          </span>
          <span className="text-muted text-xs hidden sm:inline">&bull;</span>
          <span className="font-mono text-xs xl:text-sm 2xl:text-base text-muted hidden sm:inline">
            {project.role}
          </span>
        </div>
      </div>

      {/* Card Body: Split Grid on desktop, structured flex stack on mobile */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-5 xl:gap-7 items-start lg:items-center flex-1 min-h-0 justify-between">
        {/* Left Column: Title, Long Description, Tech tags, Actions (5 cols on lg) */}
        <div className="lg:col-span-5 space-y-1.5 sm:space-y-2 lg:space-y-2 xl:space-y-3 flex flex-col justify-center w-full shrink-0">
          <div>
            <span className="font-mono text-[9px] sm:text-[10px] xl:text-xs 2xl:text-sm text-accent uppercase tracking-wider font-semibold">
              ARCHITECTURE CASE STUDY
            </span>
            <Link to={`/projects/${project.slug}`}>
              <h3 className="font-serif text-base sm:text-xl md:text-xl lg:text-xl xl:text-2xl 2xl:text-3xl text-text hover:text-accent transition-colors font-bold tracking-tight flex items-center gap-1.5 sm:gap-2">
                <span className="break-words">{project.title}</span>
                <ArrowUpRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 xl:w-5 xl:h-5 text-muted hover:text-accent transition-transform hover:translate-x-0.5 hover:-translate-y-0.5 shrink-0" />
              </h3>
            </Link>
          </div>

          <p className="text-muted text-[11px] sm:text-xs md:text-sm lg:text-xs xl:text-sm 2xl:text-base font-sans leading-relaxed line-clamp-2 sm:line-clamp-4 lg:line-clamp-5">
            {project.shortDescription || project.description || project.longDescription}
          </p>

          {/* Tech Tags */}
          <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 pt-0.5 sm:pt-1">
            {project.techTags?.slice(0, showAllTags ? undefined : (isMobile ? 4 : 6)).map((tag, tIdx) => (
              <span
                key={tIdx}
                className="px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[8px] sm:text-[10px] xl:text-xs font-mono border border-border/80 bg-surface-subtle text-muted rounded-md shrink-0"
              >
                {tag}
              </span>
            ))}
            {project.techTags && project.techTags.length > (isMobile ? 4 : 6) && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowAllTags(!showAllTags);
                }}
                className="px-1.5 sm:px-2 py-0.5 sm:py-1 text-[8px] sm:text-[10px] xl:text-xs font-mono border border-accent/40 bg-accent/10 hover:bg-accent/20 text-accent font-semibold rounded-md transition-colors cursor-pointer select-none"
                aria-label={showAllTags ? 'Show fewer tags' : 'Show all technologies'}
              >
                {showAllTags ? 'Less' : `+${project.techTags.length - (isMobile ? 4 : 6)} more`}
              </button>
            )}
          </div>

          {/* Action Links */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 pt-0.5 sm:pt-1">
            <Link
              to={`/projects/${project.slug}`}
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 xl:px-4 py-1 sm:py-1.5 xl:py-2 bg-accent text-white hover:bg-accent-hover rounded-lg font-mono text-[9px] sm:text-xs xl:text-xs 2xl:text-sm uppercase tracking-wider font-semibold transition-colors shadow-sm"
            >
              <span>Case Study</span>
              <ArrowUpRight className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5" />
            </Link>

            {project.liveLink && (
              <a
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 xl:px-4 py-1 sm:py-1.5 xl:py-2 border border-border bg-surface hover:border-accent text-text rounded-lg font-mono text-[9px] sm:text-xs xl:text-xs 2xl:text-sm uppercase tracking-wider transition-colors"
                aria-label={`View ${project.title} live demo`}
              >
                <span>Live Demo</span>
                <ExternalLink className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-muted" />
              </a>
            )}

            {project.githubLink && (
              <a
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 sm:p-1.5 xl:p-2 border border-border bg-surface hover:border-accent text-muted hover:text-text rounded-lg transition-colors"
                aria-label={`View ${project.title} on GitHub`}
              >
                <Github className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Visual Preview (7 cols on lg) - Tall & prominent for mobile & portrait images */}
        <div className="lg:col-span-7 w-full flex items-center justify-center min-h-0 shrink-0 lg:shrink-initial my-auto">
          <Link
            to={`/projects/${project.slug}`}
            className="relative w-full h-52 xs:h-60 sm:h-64 md:h-72 lg:h-[260px] xl:h-[330px] 2xl:h-[390px] rounded-xl sm:rounded-2xl overflow-hidden border border-border bg-surface-subtle shadow-sm group/img flex items-center justify-center p-1 sm:p-2"
            aria-label={`View ${project.title} architecture case study`}
          >
            <img
              src={optimizeImageUrl(project.images?.[0]?.url || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71', { width: 1000 })}
              alt={project.title}
              loading="lazy"
              decoding="async"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=1000&auto=format&fit=crop';
              }}
              className="w-full h-full object-contain object-center rounded-lg group-hover/img:scale-[1.02] transition-transform duration-500"
            />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

export default function ProjectsSection({ projects, loading }) {
  // 1. ALL React Hooks are called unconditionally at the top level
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const containerRef = useRef(null);

  // Responsive device detector
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const displayedProjects = projects || [];
  const totalCards = Math.max(1, displayedProjects.length);

  // Link sticky scroll to container ref (layoutEffect: false prevents SSR/ref hydration warning)
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
    layoutEffect: false,
  });

  // Track currently active card index from scroll position
  useEffect(() => {
    if (totalCards <= 1) {
      setActiveCardIndex(0);
      return;
    }

    const totalTransitions = Math.max(1, totalCards - 1);
    const segWidth = 0.86 / totalTransitions;

    const unsubscribe = scrollYProgress.on('change', (latest) => {
      let calculatedIndex = 0;
      for (let k = 0; k < totalCards - 1; k++) {
        const transMidpoint = 0.06 + k * segWidth + segWidth * 0.52;
        if (latest >= transMidpoint) {
          calculatedIndex = k + 1;
        }
      }
      setActiveCardIndex(calculatedIndex);
    });

    return () => unsubscribe();
  }, [scrollYProgress, totalCards]);

  // Handle clicking next card or indicator dots to smoothly scroll directly to that card's dwell center
  const handleScrollToCard = (targetIndex) => {
    if (!containerRef.current || totalCards <= 1) return;
    const rect = containerRef.current.getBoundingClientRect();
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const containerTop = scrollTop + rect.top;
    const totalScrollableDistance = rect.height - window.innerHeight;

    const totalTransitions = Math.max(1, totalCards - 1);
    const segWidth = 0.86 / totalTransitions;
    let targetProgress = 0.04;
    if (targetIndex >= totalCards - 1) {
      targetProgress = 0.95;
    } else if (targetIndex > 0) {
      targetProgress = 0.06 + targetIndex * segWidth + segWidth * 0.08;
    }
    const targetScrollY = containerTop + targetProgress * totalScrollableDistance;

    if (window.__lenisInstance) {
      window.__lenisInstance.scrollTo(targetScrollY, { duration: 0.85 });
    } else {
      window.scrollTo({ top: targetScrollY, behavior: 'smooth' });
    }
  };

  const handleNextCard = () => {
    if (activeCardIndex < totalCards - 1) {
      handleScrollToCard(activeCardIndex + 1);
    }
  };

  // 2. Render loading skeleton AFTER all hooks are called
  if (loading) {
    return (
      <section ref={containerRef} style={{ position: 'relative' }} className="relative max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 py-20 border-t border-border">
        <Skeleton className="h-6 w-36 mb-6" />
        <Skeleton className="h-12 w-96 mb-12" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </section>
    );
  }

  // 3. Fallback when no projects exist
  if (displayedProjects.length === 0) {
    return (
      <section ref={containerRef} style={{ position: 'relative' }} className="relative max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 py-20 border-t border-border text-center">
        <p className="text-muted font-mono">No projects found.</p>
      </section>
    );
  }

  return (
    <section
      id="projects"
      ref={containerRef}
      // Uniform height calibrated for smooth, natural scroll tempo matching the rest of the site
      style={{
        height: `${Math.max(1.8, totalCards * 0.55 + 0.35) * 100}vh`,
        position: 'relative',
      }}
      className="relative border-t border-border"
    >
      {/* Sticky Full-Viewport Stage: Balanced top padding guarantees header has clean clearance below fixed Navbar without excessive gap */}
      <div className="sticky top-0 h-[100dvh] w-full flex flex-col justify-between overflow-hidden pt-16 sm:pt-18 lg:pt-14 xl:pt-16 2xl:pt-20 pb-2 sm:pb-3 lg:pb-2 xl:pb-4 select-none">
        {/* Stage Header: Matching max-w-[1540px] px-4 sm:px-8 lg:px-12 xl:px-16 alignment with Navbar & other sections */}
        <div className="w-full max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 shrink-0">
          <div className="pb-2 sm:pb-2.5">
            <SectionHeaderReveal
              badge="PRODUCTION WORKS • ARCHITECTURE"
              title="Built & Deployed"
              subtitle="Production applications, AI-powered platforms, and full-stack solutions built to solve real-world problems."
              className="max-w-none w-full mb-3 sm:mb-5 lg:mb-5 xl:mb-7"
              titleClass="font-serif text-3xl sm:text-4xl md:text-4xl lg:text-4xl xl:text-5xl 2xl:text-6xl tracking-tight text-text mt-1 font-bold"
              subtitleClass="text-muted text-xs sm:text-sm md:text-sm lg:text-sm xl:text-base 2xl:text-lg font-sans mt-1 leading-relaxed max-w-none"
            />
          </div>
        </div>

        {/* Center Playing Cards Stage: Calibrated for small laptops and large monitors alike */}
        <div className="relative w-full max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 flex-1 flex items-center justify-center min-h-0 my-auto mt-2 sm:mt-4">
          <div className="relative w-full max-w-5xl xl:max-w-6xl 2xl:max-w-7xl mx-auto h-[570px] xs:h-[590px] sm:h-[550px] md:h-[500px] lg:h-[400px] xl:h-[480px] 2xl:h-[540px] flex items-center justify-center">
            {displayedProjects.map((project, idx) => (
              <ProjectDeckCard
                key={project._id || project.slug || idx}
                project={project}
                index={idx}
                total={totalCards}
                scrollYProgress={scrollYProgress}
                onNextCard={handleNextCard}
                onSelectCard={handleScrollToCard}
                isActive={activeCardIndex === idx}
                isMobile={isMobile}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
