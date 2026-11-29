import React from 'react';
import { motion } from 'framer-motion';
import Skeleton from '../common/Skeleton';
import { Calendar } from 'lucide-react';
import { SectionHeaderReveal } from '../common/scrollMotion';

export default function ExperienceTimeline({ experiences, loading }) {
  if (loading) {
    return (
      <section className="max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 py-20 border-t border-border">
        <Skeleton className="h-6 w-40 mb-6" />
        <Skeleton className="h-12 w-80 mb-12" />
        <div className="space-y-8">
          <Skeleton className="h-44 w-full" />
          <Skeleton className="h-44 w-full" />
        </div>
      </section>
    );
  }

  const items = experiences && experiences.length > 0 ? experiences : [];

  return (
    <section id="experience" className="max-w-[1540px] mx-auto px-4 sm:px-8 lg:px-12 xl:px-16 py-8 sm:py-16 lg:py-16 xl:py-24 2xl:py-28 border-t border-border">
      {/* Standardized Section Header */}
      <SectionHeaderReveal
        badge="INDUSTRY TIMELINE"
        title="Experience & Track Record"
        subtitle="Contributing to production web applications, building full stack features, and delivering practical solutions across frontend and backend development."
        className="max-w-none w-full mb-8 sm:mb-10 lg:mb-10 xl:mb-12 2xl:mb-16"
        subtitleClass="text-muted text-xs sm:text-sm md:text-sm lg:text-sm xl:text-base 2xl:text-lg font-sans mt-2.5 sm:mt-3 leading-relaxed max-w-none"
      />

      {/* Experience Cards Grid/List without left dots per user request */}
      <div className="space-y-4 sm:space-y-6 xl:space-y-8">
        {items.map((exp, index) => (
          <motion.div
            key={exp._id || index}
            initial={{ opacity: 0, y: 35 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, margin: "0px 0px -48% 0px" }}
            transition={{
              duration: 0.6,
              delay: index * 0.1,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="w-full"
          >
            <div className="border border-border bg-surface p-5 sm:p-6 lg:p-5 xl:p-7 2xl:p-8 rounded-2xl shadow-sm hover:border-accent hover:shadow-md transition-all duration-300 group">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pb-3.5 sm:pb-4 border-b border-border/50">
                <div>
                  <h3 className="font-serif text-xl sm:text-2xl lg:text-xl xl:text-2xl 2xl:text-3xl text-text tracking-tight font-bold group-hover:text-accent transition-colors">
                    {exp.role}
                  </h3>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="font-sans text-sm sm:text-base text-accent font-semibold">
                      {exp.company}
                    </span>
                    <span className="text-muted text-xs">&bull;</span>
                    <span className="font-mono text-xs text-muted uppercase font-medium">
                      {exp.type}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 font-mono text-xs text-muted whitespace-nowrap">
                  <Calendar className="w-3.5 h-3.5 text-accent" />
                  <span>
                    {exp.startDate} &mdash; {exp.isCurrent ? 'Present' : exp.endDate}
                  </span>
                  {exp.isCurrent && (
                    <span className="ml-2 px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider bg-accent/15 border border-accent/40 text-accent rounded">
                      Current
                    </span>
                  )}
                </div>
              </div>

              <p className="text-muted text-xs sm:text-sm lg:text-xs xl:text-sm 2xl:text-base font-sans mt-3 sm:mt-4 leading-relaxed">
                {exp.description}
              </p>

              {/* Tech Tags */}
              {exp.techTags && exp.techTags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 sm:gap-2 mt-4 sm:mt-6 pt-3 sm:pt-4 border-t border-border/40">
                  {exp.techTags.map((tech, tIdx) => (
                    <span
                      key={tIdx}
                      className="px-2 sm:px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-mono tracking-wider border border-border bg-surface-subtle text-muted rounded-md hover:text-text hover:border-accent transition-colors"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
