import React, { useRef, useCallback } from 'react';

/**
 * SpotlightCard
 * Premium card wrapper with GPU-accelerated cursor spotlight border and subtle inner sheen.
 * Directly updates CSS custom properties (--mouse-x, --mouse-y) for 60fps zero-react-render physics.
 */
export default function SpotlightCard({
  children,
  className = '',
  as: Component = 'div',
  onClick,
  ...props
}) {
  const cardRef = useRef(null);

  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cardRef.current.style.setProperty('--mouse-x', `${x}px`);
    cardRef.current.style.setProperty('--mouse-y', `${y}px`);
  }, []);

  return (
    <Component
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onClick={onClick}
      className={`spotlight-card relative overflow-hidden transition-all duration-300 ${className}`}
      {...props}
    >
      {/* Subtle radial inner glow tracking mouse */}
      <div className="spotlight-sheen" aria-hidden="true" />
      {/* Card Content */}
      <div className="relative z-10 w-full h-full flex flex-col justify-between">
        {children}
      </div>
    </Component>
  );
}
