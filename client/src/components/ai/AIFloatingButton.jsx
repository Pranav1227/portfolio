import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export default function AIFloatingButton({ onClick }) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-2.5 rounded-full bg-surface border-2 border-accent text-accent shadow-xl hover:bg-accent hover:text-white transition-all duration-200 group"
      aria-label="Open Pranav AI Copilot"
    >
      <div className="relative flex items-center justify-center">
        <Sparkles className="w-4 h-4 text-accent group-hover:text-white animate-ai-pulse" />
      </div>
      <span className="font-mono text-xs uppercase tracking-wider font-semibold">
        Ask AI
      </span>
      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
    </motion.button>
  );
}
