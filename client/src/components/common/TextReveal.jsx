import React from 'react';
import { motion } from 'framer-motion';

export default function TextReveal({
  children,
  className = '',
  as = 'h2',
  delay = 0,
  duration = 0.75,
}) {
  const Component = as;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: false, margin: "0px 0px -48% 0px" }}
      transition={{
        duration: duration,
        ease: [0.16, 1, 0.3, 1],
        delay: delay,
      }}
    >
      <Component className={className}>{children}</Component>
    </motion.div>
  );
}
