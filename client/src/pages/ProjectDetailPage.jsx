import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ArrowUpRight, Github, ExternalLink, CheckCircle2, Sparkles } from 'lucide-react';
import { getProjectBySlug } from '../services/api';
import Skeleton from '../components/common/Skeleton';
import MagneticButton from '../components/common/MagneticButton';
import TextReveal from '../components/common/TextReveal';
import { optimizeImageUrl } from '../utils/imageHelper';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [navigation, setNavigation] = useState({ prev: null, next: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    window.scrollTo({ top: 0, behavior: 'instant' });

    getProjectBySlug(slug)
      .then((res) => {
        if (isMounted && res.data && res.data.data) {
          setProject(res.data.data);
          setNavigation(res.data.navigation || { prev: null, next: null });
          setError(null);
        }
      })
      .catch(() => {
        if (isMounted) setError('Project specification could not be retrieved.');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-16 w-3/4" />
        <Skeleton className="h-96 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
        <span className="mono-label text-accent font-semibold">ERROR 404 / RECORD NOT FOUND</span>
        <h1 className="font-serif text-5xl text-text mt-4 mb-4 font-bold">Project Not Located</h1>
        <p className="text-muted mb-8 font-sans">The requested project profile may have been updated or repositioned.</p>
        <MagneticButton
          as={Link}
          to="/#projects"
          onClick={() => {
            sessionStorage.setItem('scroll_to_section', 'projects');
          }}
          className="px-5 py-2.5 border border-border bg-surface text-text font-mono text-xs uppercase tracking-wider rounded-lg shadow-sm"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span>Return to Projects</span>
        </MagneticButton>
      </div>
    );
  }

  const isAI = project.slug === 'oanix-ai' || project.slug === 'borade-ai' || project.title.toLowerCase().includes('ai');

  return (
    <>
      <Helmet>
        <title>{project.title} — Pranav Bandagle Architecture Case Study</title>
        <meta name="description" content={project.shortDescription} />
        <meta name="robots" content="index, follow" />
        <meta property="og:type" content="article" />
        <meta property="og:title" content={`${project.title} — Pranav Bandagle`} />
        <meta property="og:description" content={project.shortDescription} />
        {project.images?.[0]?.url && <meta property="og:image" content={project.images[0].url} />}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={`${project.title} — Pranav Bandagle`} />
        <meta name="twitter:description" content={project.shortDescription} />
        {project.images?.[0]?.url && <meta name="twitter:image" content={project.images[0].url} />}
      </Helmet>

      <article className="max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 pt-3 sm:pt-6 pb-12 sm:pb-16 overflow-x-hidden">
        {/* Navigation Breadcrumb */}
        <div className="pb-4 sm:pb-6 border-b border-border flex items-center justify-between">
          <Link
            to="/#projects"
            onClick={() => {
              sessionStorage.setItem('scroll_to_section', 'projects');
            }}
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-widest text-muted hover:text-accent transition-colors group min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 text-accent transition-transform group-hover:-translate-x-1" />
            <span><span className="hidden xs:inline">Return to </span>Portfolio</span>
          </Link>
        </div>

        {/* Title & Metadata Hero */}
        <header className="pt-6 sm:pt-10 pb-8 sm:pb-10 space-y-4 sm:space-y-5">
          <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted">
            <span className="px-2.5 py-0.5 border border-accent/40 text-accent rounded bg-accent/10 font-semibold">
              {project.role}
            </span>
            <span>&bull;</span>
            <span className="font-medium text-text">{project.company}</span>
            {isAI && (
              <>
                <span>&bull;</span>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent/15 border border-accent/40 text-accent text-[10px] uppercase font-bold">
                  <Sparkles className="w-3 h-3" />
                  <span>AI Powered</span>
                </span>
              </>
            )}
          </div>

          <TextReveal as="h1" className="font-serif text-3xl xs:text-4xl sm:text-6xl md:text-7xl text-text tracking-tight leading-tight font-bold break-words">
            {project.title}
          </TextReveal>

          <p className="font-sans text-sm sm:text-lg xl:text-xl text-muted leading-relaxed max-w-none w-full">
            {project.shortDescription}
          </p>

          {/* Action Links */}
          <div className="flex flex-col xs:flex-row flex-wrap items-stretch xs:items-center gap-3 pt-2">
            {project.liveLink && (
              <MagneticButton
                as="a"
                href={project.liveLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full xs:w-auto px-5 py-3 bg-accent text-white font-mono text-xs uppercase tracking-widest font-semibold rounded-lg hover:bg-accent-hover transition-colors shadow-sm text-center justify-center min-h-[44px]"
              >
                <span>Live Deployment</span>
                <ExternalLink className="w-4 h-4 ml-2" />
              </MagneticButton>
            )}

            {project.githubLink && (
              <MagneticButton
                as="a"
                href={project.githubLink}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full xs:w-auto px-5 py-3 border border-border bg-surface hover:border-accent text-text font-mono text-xs uppercase tracking-widest rounded-lg transition-colors shadow-sm text-center justify-center min-h-[44px]"
              >
                <Github className="w-4 h-4 mr-2" />
                <span>Source Repository</span>
              </MagneticButton>
            )}
          </div>
        </header>

        {/* Main Hero Gallery Image - Fits full image without cropping */}
        {project.images && project.images.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="rounded-xl border border-border overflow-hidden bg-surface-subtle mb-10 sm:mb-16 shadow-md flex flex-col items-center justify-center"
          >
            <img
              src={optimizeImageUrl(project.images[0].url, { width: 1400 })}
              alt={project.images[0].caption || project.title}
              loading="lazy"
              decoding="async"
              className="w-full h-auto max-h-[450px] sm:max-h-[650px] md:max-h-[850px] object-contain rounded-t-xl"
            />
            {project.images[0].caption && (
              <div className="w-full px-4 py-2.5 bg-surface border-t border-border font-mono text-xs text-muted">
                {project.images[0].caption}
              </div>
            )}
          </motion.div>
        )}

        {/* Technical Specification Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 sm:gap-12 py-8 sm:py-10 border-t border-border">
          <div className="md:col-span-4 space-y-6">
            <div>
              <span className="mono-label block mb-2 font-bold text-accent">ENGINEERING STACK</span>
              <div className="flex flex-wrap gap-1.5 sm:gap-2">
                {project.techTags?.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 text-xs font-mono border border-border bg-surface text-text rounded-md shadow-sm"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="pt-4 border-t border-border/60">
              <span className="mono-label block mb-1 font-bold text-accent">ROLE SPECIFICATION</span>
              <p className="text-sm font-sans text-text font-medium">{project.role}</p>
            </div>

            <div className="pt-4 border-t border-border/60">
              <span className="mono-label block mb-1 font-bold text-accent">ORGANIZATION</span>
              <p className="text-sm font-sans text-text font-medium">{project.company}</p>
            </div>
          </div>

          <div className="md:col-span-8 space-y-8">
            <div>
              <span className="mono-label text-accent font-bold block mb-2">ARCHITECTURAL OVERVIEW</span>
              <div className="text-muted font-sans text-sm sm:text-base leading-relaxed space-y-4">
                <p>{project.longDescription || project.shortDescription}</p>
              </div>
            </div>

            {/* Bullet Points Architecture Features */}
            {project.bulletPoints && project.bulletPoints.length > 0 && (
              <div className="pt-6 border-t border-border/60">
                <span className="mono-label text-accent font-bold block mb-3">KEY FEATURES &amp; SYSTEM MODULES</span>
                <div className="space-y-3">
                  {project.bulletPoints.map((point, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 sm:p-3.5 border border-border rounded-lg bg-surface shadow-sm">
                      <CheckCircle2 className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                      <p className="text-xs sm:text-sm font-sans text-text leading-relaxed">
                        {point}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Next / Previous Project Navigation */}
        <div className="pt-8 sm:pt-16 border-t border-border grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
          {navigation.prev ? (
            <Link
              to={`/projects/${navigation.prev.slug}`}
              className="p-4 sm:p-6 border border-border bg-surface hover:border-accent rounded-xl transition-all duration-200 group block shadow-sm"
            >
              <div className="flex items-center gap-2 font-mono text-xs text-muted mb-1.5">
                <ArrowLeft className="w-3.5 h-3.5 text-accent group-hover:-translate-x-1 transition-transform" />
                <span>PREVIOUS PROJECT</span>
              </div>
              <h4 className="font-serif text-lg sm:text-2xl text-text group-hover:text-accent transition-colors font-bold truncate">
                {navigation.prev.title}
              </h4>
            </Link>
          ) : <div className="hidden sm:block" />}

          {navigation.next ? (
            <Link
              to={`/projects/${navigation.next.slug}`}
              className="p-4 sm:p-6 border border-border bg-surface hover:border-accent rounded-xl transition-all duration-200 group block text-left sm:text-right shadow-sm"
            >
              <div className="flex items-center justify-start sm:justify-end gap-2 font-mono text-xs text-muted mb-1.5">
                <span>NEXT PROJECT</span>
                <ArrowRight className="w-3.5 h-3.5 text-accent group-hover:translate-x-1 transition-transform" />
              </div>
              <h4 className="font-serif text-lg sm:text-2xl text-text group-hover:text-accent transition-colors font-bold truncate">
                {navigation.next.title}
              </h4>
            </Link>
          ) : <div className="hidden sm:block" />}
        </div>
      </article>
    </>
  );
}
