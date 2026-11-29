import React, { useEffect, useRef } from 'react';

/**
 * Lightweight HTML5 Canvas Party Popper.
 * Fires exactly 2 celebratory bursts (Wave 1 at 0ms, Wave 2 at 350ms),
 * lets particles flutter and fade, and then cleanly terminates.
 * Guaranteed not to loop or continuously fire.
 */
export default function ConfettiPopper({ active, onComplete }) {
  const canvasRef = useRef(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const hasFiredRef = useRef(false);

  useEffect(() => {
    if (!active) {
      hasFiredRef.current = false;
      return;
    }

    // Guard: Only fire once per active cycle (prevents parent timer re-renders from re-triggering)
    if (hasFiredRef.current) return;
    hasFiredRef.current = true;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const colors = [
      '#D4A373', // Portfolio Warm Gold / Accent
      '#E76F51', // Festive Coral Red
      '#2A9D8F', // Emerald Teal
      '#E9C46A', // Bright Champagne Yellow
      '#6C5CE7', // Royal Purple
      '#00CEC9', // Cyan
      '#FD79A8', // Party Pink
    ];

    const particles = [];

    const createParticle = (x, y, angleMin, angleMax, speedMin = 14, speedMax = 22) => {
      const angle = (Math.random() * (angleMax - angleMin) + angleMin) * (Math.PI / 180);
      const speed = Math.random() * (speedMax - speedMin) + speedMin;
      return {
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: -Math.sin(angle) * speed,
        size: Math.random() * 8 + 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        wobble: Math.random() * 10,
        wobbleSpeed: Math.random() * 0.12 + 0.05,
        opacity: 1,
        shape: Math.random() > 0.4 ? 'rect' : 'circle',
        decay: Math.random() * 0.008 + 0.012, // Faster decay (~2-2.5s duration)
      };
    };

    // --- POP 1 (Immediate: Left & Right Cannons) ---
    const pop1Count = 70;
    for (let i = 0; i < pop1Count / 2; i++) {
      particles.push(createParticle(canvas.width * 0.12, canvas.height * 0.88, 50, 80));
      particles.push(createParticle(canvas.width * 0.88, canvas.height * 0.88, 100, 130));
    }

    // --- POP 2 (Follow-up burst 350ms later for a lively double-pop) ---
    const timeoutId = setTimeout(() => {
      if (!canvas) return;
      const pop2Count = 50;
      for (let i = 0; i < pop2Count / 2; i++) {
        particles.push(createParticle(canvas.width * 0.25, canvas.height * 0.85, 55, 85, 12, 18));
        particles.push(createParticle(canvas.width * 0.75, canvas.height * 0.85, 95, 125, 12, 18));
      }
    }, 350);

    let animationId;
    const gravity = 0.48;
    const drag = 0.982;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      let aliveCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (p.opacity <= 0 || p.y > canvas.height + 25) continue;

        aliveCount++;

        p.vx *= drag;
        p.vy *= drag;
        p.vy += gravity;

        p.x += p.vx;
        p.y += p.vy;

        p.rotation += p.rotationSpeed;
        p.wobble += p.wobbleSpeed;
        p.opacity -= p.decay;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = Math.max(0, p.opacity);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.6);
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size / 2.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      if (aliveCount > 0) {
        animationId = requestAnimationFrame(render);
      } else {
        // All particles have finished fluttering and disappeared
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (onCompleteRef.current) onCompleteRef.current();
      }
    };

    render();

    // Absolute hard safety timeout: stops after 3.2 seconds max
    const hardStopTimeout = setTimeout(() => {
      cancelAnimationFrame(animationId);
      if (ctx && canvas) ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (onCompleteRef.current) onCompleteRef.current();
    }, 3200);

    const handleResize = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearTimeout(timeoutId);
      clearTimeout(hardStopTimeout);
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', handleResize);
    };
  }, [active]);

  if (!active) return null;

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[100]"
      style={{ width: '100vw', height: '100vh' }}
    />
  );
}
