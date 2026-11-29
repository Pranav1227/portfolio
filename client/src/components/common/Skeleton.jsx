import React from 'react';

export default function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse bg-surface-subtle border border-border/40 rounded ${className}`}
    />
  );
}
