import React, { useState } from 'react';
import Navbar from './Navbar';
import CustomCursor from './CustomCursor';
import ProgressBar from './ProgressBar';
import IntroLoader from './IntroLoader';
import SmoothScroll from './SmoothScroll';
import AICopilotModal from '../ai/AICopilotModal';

export default function Layout({ children }) {
  const [isAIOpen, setIsAIOpen] = useState(false);

  return (
    <SmoothScroll>
      <div className="min-h-screen bg-bg text-text flex flex-col relative selection:bg-accent selection:text-white">
        <CustomCursor />
        <ProgressBar />
        <IntroLoader />
        <Navbar onOpenAI={() => setIsAIOpen(true)} />
        <main className="flex-1 pt-20 sm:pt-24">
          {children}
        </main>

        {/* Global AI Copilot Modal - opened via Navbar 'Ask AI' button */}
        <AICopilotModal isOpen={isAIOpen} onClose={() => setIsAIOpen(false)} />
      </div>
    </SmoothScroll>
  );
}
