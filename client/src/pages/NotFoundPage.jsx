import React from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft } from 'lucide-react';
import MagneticButton from '../components/common/MagneticButton';

export default function NotFoundPage() {
  return (
    <>
      <Helmet>
        <title>404 — Page Not Found | Pranav Bandagle</title>
        <meta name="description" content="The requested page could not be located." />
      </Helmet>

      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
        <span className="mono-label text-accent mb-4">ERROR 404 / RESOURCE NOT FOUND</span>
        <h1 className="font-serif text-6xl sm:text-8xl md:text-9xl tracking-tight text-text mb-6">
          Null Pointer
        </h1>
        <p className="text-muted text-base sm:text-lg max-w-md mb-8 font-sans">
          The requested endpoint or document does not exist in this archive or has been migrated.
        </p>

        <MagneticButton
          as={Link}
          to="/"
          className="inline-flex items-center gap-2 px-5 py-3 border border-border bg-surface hover:border-accent text-text text-xs font-mono uppercase tracking-wider rounded"
        >
          <ArrowLeft className="w-4 h-4 text-accent" />
          <span>Return to Index</span>
        </MagneticButton>
      </div>
    </>
  );
}
