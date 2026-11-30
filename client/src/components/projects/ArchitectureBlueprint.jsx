import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Database, Server, Cpu, Globe, ArrowRight, ShieldCheck, Sparkles, Layers, Zap } from 'lucide-react';

const blueprints = {
  'open4all': {
    title: 'Open4All — Distributed Verification Pipeline',
    subTitle: 'Event-driven multi-service pipeline with Redis in-memory lookup & dynamic PDF engine',
    nodes: [
      { id: 'client', name: 'React 18 + Tailwind UI', type: 'Frontend Client', tech: 'Client SPA', latency: '4ms', icon: Globe },
      { id: 'gateway', name: 'Auth & Geo-Selfie Gateway', type: 'API Gateway', tech: 'Express + JWT', latency: '12ms', icon: ShieldCheck },
      { id: 'redis', name: 'Redis Cache Cluster', type: 'In-Memory Cache', tech: 'Redis 7.2', latency: '1.2ms', icon: Zap },
      { id: 'services', name: 'Verification Microservices', type: 'Domain Services', tech: 'Node.js Cluster', latency: '28ms', icon: Server },
      { id: 'pdf', name: 'Dynamic HTML-to-PDF Engine', type: 'Report Engine', tech: 'Puppeteer/Node', latency: '85ms', icon: Cpu },
      { id: 'db', name: 'MongoDB Replicas', type: 'Document DB', tech: 'Mongoose / Atlas', latency: '6ms', icon: Database },
    ],
    flows: [
      '1. Client submits geo-tagged selfie + CIBIL query with signed JWT token',
      '2. Gateway validates payload with Zod and queries Redis for cached candidate record',
      '3. Cache HIT: returns verified profile in < 2ms. Cache MISS: queries MongoDB and hydrates Redis',
      '4. Verification worker parallelizes background legal, address, and employer credential verification',
      '5. Node HTML-to-PDF engine compiles tamper-evident cryptographic verification report',
    ],
    metrics: { throughput: '1,200 req/min', avgLatency: '32ms', cacheHitRate: '94.8%' }
  },
  'oanix-ai': {
    title: 'Oanix AI — Real-Time SEO & Multichannel Publishing Engine',
    subTitle: 'Scalable MERN architecture integrated with LLMs and social publishing webhooks',
    nodes: [
      { id: 'client', name: 'Interactive Analytics Dashboard', type: 'Frontend Client', tech: 'React 18 + Redux', latency: '3ms', icon: Globe },
      { id: 'gateway', name: 'API Security & Rate Limiter', type: 'Gateway', tech: 'Express + Helmet', latency: '8ms', icon: ShieldCheck },
      { id: 'crawler', name: 'Headless SEO Crawler', type: 'Audit Engine', tech: 'Node Worker Stream', latency: '140ms', icon: Cpu },
      { id: 'ai', name: 'Neural Generation Service', type: 'AI Microservice', tech: 'LLM Orchestration', latency: '320ms', icon: Sparkles },
      { id: 'scheduler', name: 'Social Publishing Queue', type: 'Job Scheduler', tech: 'BullMQ / Redis', latency: '15ms', icon: Layers },
      { id: 'db', name: 'Analytics & Audit Store', type: 'Database', tech: 'MongoDB Sharded', latency: '5ms', icon: Database },
    ],
    flows: [
      '1. User submits domain for SEO ranking audit; Redux tracks multi-step progress state',
      '2. Crawler worker asynchronously crawls site metadata, sitemap, backlinks, and performance metrics',
      '3. AI neural engine parses weaknesses and synthesizes high-converting social campaigns',
      '4. Publishing engine schedules and automatically publishes to LinkedIn, Instagram, YouTube, X, Pinterest',
    ],
    metrics: { throughput: '850 analyses/day', avgLatency: '240ms', crawlDepth: '100+ pages' }
  },
  'borade-ai': {
    title: 'Oanix AI — Real-Time SEO & Multichannel Publishing Engine',
    subTitle: 'Scalable MERN architecture integrated with LLMs and social publishing webhooks',
    nodes: [
      { id: 'client', name: 'Interactive Analytics Dashboard', type: 'Frontend Client', tech: 'React 18 + Redux', latency: '3ms', icon: Globe },
      { id: 'gateway', name: 'API Security & Rate Limiter', type: 'Gateway', tech: 'Express + Helmet', latency: '8ms', icon: ShieldCheck },
      { id: 'crawler', name: 'Headless SEO Crawler', type: 'Audit Engine', tech: 'Node Worker Stream', latency: '140ms', icon: Cpu },
      { id: 'ai', name: 'Neural Generation Service', type: 'AI Microservice', tech: 'LLM Orchestration', latency: '320ms', icon: Sparkles },
      { id: 'scheduler', name: 'Social Publishing Queue', type: 'Job Scheduler', tech: 'BullMQ / Redis', latency: '15ms', icon: Layers },
      { id: 'db', name: 'Analytics & Audit Store', type: 'Database', tech: 'MongoDB Sharded', latency: '5ms', icon: Database },
    ],
    flows: [
      '1. User submits domain for SEO ranking audit; Redux tracks multi-step progress state',
      '2. Crawler worker asynchronously crawls site metadata, sitemap, backlinks, and performance metrics',
      '3. AI neural engine parses weaknesses and synthesizes high-converting social campaigns',
      '4. Publishing engine schedules and automatically publishes to LinkedIn, Instagram, YouTube, X, Pinterest',
    ],
    metrics: { throughput: '850 analyses/day', avgLatency: '240ms', crawlDepth: '100+ pages' }
  },
  'exam-point': {
    title: 'Exam Point — Enterprise Spring Boot Assessment Platform',
    subTitle: 'Clean multi-tiered Java Spring Boot enterprise architecture with MySQL and real-time sockets',
    nodes: [
      { id: 'client', name: 'Angular Assessment Client', type: 'SPA Client', tech: 'Angular + RxJS', latency: '5ms', icon: Globe },
      { id: 'security', name: 'Spring Security Filter Chain', type: 'Security Layer', tech: 'JWT + BCrypt', latency: '10ms', icon: ShieldCheck },
      { id: 'controller', name: 'Spring REST Controllers', type: 'Web Layer', tech: 'Spring MVC', latency: '14ms', icon: Server },
      { id: 'service', name: 'Transactional Service Tier', type: 'Business Logic', tech: 'Java 17 Spring Boot', latency: '18ms', icon: Cpu },
      { id: 'chat', name: 'WebSocket Broadcast Service', type: 'Real-Time Sync', tech: 'STOMP / SockJS', latency: '8ms', icon: Zap },
      { id: 'db', name: 'MySQL Relational Cluster', type: 'RDBMS', tech: 'Hibernate / JPA', latency: '7ms', icon: Database },
    ],
    flows: [
      '1. Student / Proctor authenticates via Spring Security JWT with role-based authorities (RBAC)',
      '2. Randomized assessment questions retrieved with JPA optimistic locking to prevent concurrent answer collisions',
      '3. Real-time test-timer, live proctor messaging, and instant submission sync over WebSocket STOMP channel',
      '4. Strict ACID transactional evaluation with instant automated grading and analytics persist to MySQL',
    ],
    metrics: { concurrency: '500+ active examinees', isolationLevel: 'READ_COMMITTED', uptime: '99.98%' }
  }
};

export default function ArchitectureBlueprint({ projectSlug }) {
  const blueprintKey = (projectSlug || '').toLowerCase().includes('open')
    ? 'open4all'
    : (projectSlug || '').toLowerCase().includes('oanix') || (projectSlug || '').toLowerCase().includes('borade')
    ? 'oanix-ai'
    : 'exam-point';

  const bp = blueprints[blueprintKey] || blueprints['open4all'];
  const [selectedNode, setSelectedNode] = useState(bp.nodes[1]);
  const [activeStep, setActiveStep] = useState(0);

  return (
    <div className="w-full h-full bg-[#111215] text-[#ECEAE4] p-5 sm:p-7 flex flex-col justify-between font-mono text-xs select-none">
      {/* Blueprint Header */}
      <div className="border-b border-[#26292E] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#8A6A3B] animate-pulse" />
            <span className="text-accent text-[11px] font-bold tracking-wider uppercase">SYSTEM ARCHITECTURE BLUEPRINT</span>
          </div>
          <h4 className="font-serif text-lg sm:text-xl text-white font-bold tracking-tight mt-0.5">
            {bp.title}
          </h4>
          <p className="text-[#8C9097] text-[11px] font-sans mt-0.5 max-w-xl">
            {bp.subTitle}
          </p>
        </div>

        {/* Live Metrics Badge */}
        <div className="flex items-center gap-2 bg-[#17191C] border border-[#26292E] px-3 py-1.5 rounded-lg text-[10px] shrink-0">
          <div>
            <span className="text-[#8C9097] block">LATENCY</span>
            <span className="text-accent font-bold">{bp.metrics.avgLatency}</span>
          </div>
          <div className="w-[1px] h-6 bg-[#26292E] mx-1" />
          <div>
            <span className="text-[#8C9097] block">THROUGHPUT</span>
            <span className="text-white font-bold">{bp.metrics.throughput || bp.metrics.concurrency}</span>
          </div>
        </div>
      </div>

      {/* Interactive Node Graph */}
      <div className="py-6">
        <div className="text-[10px] text-[#8C9097] mb-2 uppercase tracking-widest flex justify-between items-center">
          <span>Component Topology (Click node to inspect contract)</span>
          <span className="text-accent">Active: {selectedNode?.name}</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {bp.nodes.map((node, nIdx) => {
            const Icon = node.icon;
            const isSelected = selectedNode?.id === node.id;
            return (
              <motion.button
                key={node.id}
                type="button"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedNode(node)}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between min-h-[105px] transition-all relative ${
                  isSelected
                    ? 'border-accent bg-accent/15 shadow-sm text-white'
                    : 'border-[#26292E] bg-[#17191C] text-[#8C9097] hover:border-[#3E4249] hover:text-[#ECEAE4]'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <Icon className={`w-4 h-4 ${isSelected ? 'text-accent' : 'text-[#8C9097]'}`} />
                  <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/40 text-accent font-semibold">
                    {node.latency}
                  </span>
                </div>
                <div>
                  <div className="text-[10px] font-bold text-white tracking-tight line-clamp-1">{node.name}</div>
                  <div className="text-[9px] text-[#8C9097] mt-0.5">{node.tech}</div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Dataflow Execution Pipeline */}
      <div className="border-t border-[#26292E] pt-4 grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Step-by-Step Flow */}
        <div className="md:col-span-8 space-y-2">
          <span className="text-[10px] text-accent font-bold uppercase tracking-wider block">EXECUTION PIPELINE</span>
          <div className="space-y-1.5 max-h-[110px] overflow-y-auto pr-1">
            {bp.flows.map((step, sIdx) => (
              <div
                key={sIdx}
                onClick={() => setActiveStep(sIdx)}
                className={`text-[11px] p-1.5 rounded cursor-pointer transition-colors font-sans flex items-start gap-2 ${
                  activeStep === sIdx
                    ? 'bg-accent/20 text-white border-l-2 border-accent'
                    : 'text-[#A0A4AC] hover:bg-[#1A1D22]'
                }`}
              >
                <ArrowRight className="w-3.5 h-3.5 shrink-0 text-accent mt-0.5" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Selected Node Spec Inspector */}
        <div className="md:col-span-4 bg-[#17191C] border border-[#26292E] p-3 rounded-xl flex flex-col justify-between">
          <div>
            <div className="text-[9px] text-[#8C9097] uppercase">LAYER CLASSIFICATION</div>
            <div className="text-xs font-bold text-white mt-0.5">{selectedNode?.type}</div>
            <div className="text-[10px] text-accent mt-1">{selectedNode?.name}</div>
          </div>
          <div className="pt-2 border-t border-[#26292E] text-[10px] text-[#8C9097] flex justify-between">
            <span>Stack: <strong className="text-white">{selectedNode?.tech}</strong></span>
            <span>Hop Latency: <strong className="text-accent">{selectedNode?.latency}</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}
