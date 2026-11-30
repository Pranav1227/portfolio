import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';

export default function SmoothScroll({ children }) {
  const lenisRef = useRef(null);
  const location = useLocation();

  useEffect(() => {
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 0.85,
      touchMultiplier: 1.0,
    });
    lenisRef.current = lenis;
    window.__lenisInstance = lenis;

    let animId;
    function raf(time) {
      lenis.raf(time);
      animId = requestAnimationFrame(raf);
    }
    animId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(animId);
      lenis.destroy();
      window.__lenisInstance = null;
    };
  }, []);

  // Handle cross-page and internal section navigation
  useEffect(() => {
    let timerIds = [];

    const scrollToTarget = (targetId, attempt = 0) => {
      const el = document.getElementById(targetId);
      if (!el) {
        if (attempt < 12) {
          const t = setTimeout(() => scrollToTarget(targetId, attempt + 1), 100);
          timerIds.push(t);
        }
        return;
      }

      // Check offset position relative to document
      const headerOffset = 70;
      const elementPosition = el.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

      if (window.__lenisInstance) {
        window.__lenisInstance.scrollTo(el, { offset: -70, immediate: attempt === 0 });
      }

      window.scrollTo({
        top: offsetPosition,
        behavior: attempt === 0 ? 'auto' : 'smooth',
      });

      // Re-verify as dynamic home page content finishes rendering (Hero, About, Tech)
      if (attempt < 3) {
        const t = setTimeout(() => scrollToTarget(targetId, attempt + 1), 250);
        timerIds.push(t);
      }
    };

    const pendingSection = sessionStorage.getItem('scroll_to_section');
    const hashTarget = location.hash ? location.hash.replace('#', '') : null;
    const targetId = hashTarget || pendingSection;

    if (targetId) {
      if (pendingSection) sessionStorage.removeItem('scroll_to_section');
      // Kick off target resolution
      const t = setTimeout(() => scrollToTarget(targetId, 0), 50);
      timerIds.push(t);
    } else if (location.pathname === '/' && !location.hash) {
      window.scrollTo(0, 0);
      if (window.__lenisInstance) {
        window.__lenisInstance.scrollTo(0, { immediate: true });
      }
    }

    return () => {
      timerIds.forEach(clearTimeout);
    };
  }, [location.pathname, location.hash]);

  return <>{children}</>;
}
