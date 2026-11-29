import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function IntroLoader({ onComplete }) {
  const [visible, setVisible] = useState(() => {
    return !sessionStorage.getItem('pb_intro_played');
  });

  const finishIntro = () => {
    sessionStorage.setItem('pb_intro_played', 'true');
    setVisible(false);
    if (onComplete) onComplete();
  };

  useEffect(() => {
    if (!visible) return;

    const timer = setTimeout(() => {
      finishIntro();
    }, 2000);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.code === 'Space') {
        finishIntro();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
        onClick={finishIntro}
        className="fixed inset-0 z-50 flex flex-col justify-between p-6 sm:p-12 md:p-16 bg-[#F6F4EF] text-[#16181B] select-none cursor-pointer"
      >
        <div className="flex justify-between items-center text-xs font-mono uppercase tracking-widest text-[#686C74]">
          <span>SYSTEM INITIALIZING</span>
          <span className="opacity-70 hover:opacity-100 transition-opacity">Click or ESC to skip &rarr;</span>
        </div>

        <div className="max-w-4xl space-y-3">
          <div className="overflow-hidden">
            <motion.p
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
              className="font-mono text-xs md:text-sm tracking-widest uppercase text-[#8A6A3B] font-semibold"
            >
              PORTFOLIO ARCHIVE / 2026
            </motion.p>
          </div>

          <div className="overflow-hidden py-1">
            <motion.h1
              initial={{ y: '110%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
              className="font-serif text-5xl sm:text-7xl md:text-8xl tracking-tight leading-none text-[#16181B] font-bold"
            >
              Pranav Bandagle
            </motion.h1>
          </div>

          <div className="overflow-hidden pt-1">
            <motion.p
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.35 }}
              className="text-[#686C74] text-sm sm:text-base font-sans tracking-wide max-w-xl"
            >
              Full Stack MERN &amp; Java Engineer. Architecting high-throughput web applications with AI and clean architecture in Mumbai, India.
            </motion.p>
          </div>
        </div>

        <div className="flex justify-between items-end border-t border-[#E3DFD6] pt-4 text-xs font-mono text-[#686C74]">
          <span>MUMBAI, IN</span>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: 100 }}
            transition={{ duration: 1.8, ease: 'easeInOut' }}
            className="h-[2px] bg-[#8A6A3B]"
          />
          <span>MERN + JAVA SPRING BOOT</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
