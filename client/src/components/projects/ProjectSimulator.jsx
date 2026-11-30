import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, Sparkles, FileText, CheckCircle2, Loader2, ArrowRight, RefreshCw, Share2 } from 'lucide-react';

export default function ProjectSimulator({ projectSlug, onClose }) {
  const isAI = (projectSlug || '').toLowerCase().includes('oanix') || (projectSlug || '').toLowerCase().includes('borade');

  // Open4All state
  const [candidateName, setCandidateName] = useState('Arjun Mehta');
  const [candidatePan, setCandidatePan] = useState('ABCDE1234F');
  const [verifying, setVerifying] = useState(false);
  const [verifyResult, setVerifyResult] = useState(null);

  // Oanix AI state
  const [auditUrl, setAuditUrl] = useState('https://mytek.in');
  const [analyzing, setAnalyzing] = useState(false);
  const [auditResult, setAuditResult] = useState(null);

  const handleRunOpen4All = () => {
    setVerifying(true);
    setVerifyResult(null);
    setTimeout(() => {
      setVerifyResult({
        candidate: candidateName,
        pan: candidatePan,
        identityStatus: 'VERIFIED (UIDAI & NSDL Validated)',
        cibilScore: 785,
        cibilCategory: 'Prime Tier (Low Credit Risk)',
        addressVerification: 'Geo-Tagged Selfie Matches Registered Lat/Long (19.0760° N, 72.8777° E, Mumbai)',
        employerFeedback: 'Positive Verification from Mytek Innovations HR',
        redisLatency: '1.4ms (Cache Hit)',
        pdfReportHash: 'SHA256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069',
      });
      setVerifying(false);
    }, 900);
  };

  const handleRunOanixAI = (e) => {
    e.preventDefault();
    setAnalyzing(true);
    setAuditResult(null);
    setTimeout(() => {
      setAuditResult({
        domain: auditUrl,
        seoScore: 92,
        organicRankPotential: '+44% in 30 Days',
        crawledPages: 14,
        coreKeywords: ['MERN Clean Architecture', 'Enterprise Java Spring Boot', 'High Latency Optimization'],
        generatedCampaign: {
          title: 'Scaling High-Throughput Web Platforms: Architecture Blueprint',
          linkedinPost: '🚀 Scalability isn\'t about adding more servers—it\'s about clean boundaries. By moving query caching to Redis and decoupling service transactions, latency drops by 80%. Here is the architectural breakdown...',
          instagramCaption: 'Architecture first. Syntax second. Crafting production-grade MERN + Java apps that withstand real load. ⚡ #SoftwareEngineering #CleanCode #FullStack',
          publishStatus: 'Queued to BullMQ Scheduler (LinkedIn, IG, X)'
        }
      });
      setAnalyzing(false);
    }, 1100);
  };

  return (
    <div className="w-full bg-[#111215] text-[#ECEAE4] border border-[#26292E] rounded-2xl p-6 sm:p-8 font-mono text-xs shadow-2xl relative">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-[#26292E]">
        <div className="flex items-center gap-2">
          {isAI ? <Sparkles className="w-4 h-4 text-accent" /> : <ShieldCheck className="w-4 h-4 text-accent" />}
          <span className="text-accent uppercase tracking-wider font-bold">
            {isAI ? 'OANIX AI &bull; REAL-TIME LIVE SIMULATOR' : 'OPEN4ALL &bull; VERIFICATION ENGINE SIMULATOR'}
          </span>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="text-[#8C9097] hover:text-white px-2 py-0.5 rounded text-[11px]"
          >
            Close &times;
          </button>
        )}
      </div>

      {/* Simulator Content */}
      <div className="py-6">
        {isAI ? (
          /* Oanix AI Simulator */
          <div className="space-y-6">
            <form onSubmit={handleRunOanixAI} className="space-y-3">
              <label className="text-[11px] text-[#8C9097] block">ENTER TARGET DOMAIN OR TOPIC TO AUDIT &amp; SYNTHESIZE:</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={auditUrl}
                  onChange={(e) => setAuditUrl(e.target.value)}
                  placeholder="e.g. https://mytek.in"
                  className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#2A2D34] bg-[#16181C] text-white focus:outline-none focus:border-accent text-xs"
                />
                <button
                  type="submit"
                  disabled={analyzing}
                  className="px-5 py-2.5 bg-accent hover:bg-accent-hover text-white rounded-lg uppercase tracking-wider font-bold flex items-center gap-2 shrink-0 shadow-sm"
                >
                  {analyzing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                  <span>{analyzing ? 'Crawling...' : 'Run Neural Audit'}</span>
                </button>
              </div>
            </form>

            <AnimatePresence>
              {auditResult && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 rounded-xl border border-[#2A2D34] bg-[#17191C] space-y-4 font-sans text-xs"
                >
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center border-b border-[#2A2D34] pb-3">
                    <div className="p-2 rounded bg-[#101114]">
                      <span className="text-[#8C9097] text-[10px] uppercase font-mono block">SEO Score</span>
                      <span className="text-xl font-bold font-mono text-accent">{auditResult.seoScore}/100</span>
                    </div>
                    <div className="p-2 rounded bg-[#101114]">
                      <span className="text-[#8C9097] text-[10px] uppercase font-mono block">Rank Potential</span>
                      <span className="text-sm font-bold font-mono text-[#5CB85C]">{auditResult.organicRankPotential}</span>
                    </div>
                    <div className="p-2 rounded bg-[#101114]">
                      <span className="text-[#8C9097] text-[10px] uppercase font-mono block">Pages Parsed</span>
                      <span className="text-xl font-bold font-mono text-white">{auditResult.crawledPages}</span>
                    </div>
                    <div className="p-2 rounded bg-[#101114]">
                      <span className="text-[#8C9097] text-[10px] uppercase font-mono block">Scheduler</span>
                      <span className="text-xs font-bold font-mono text-accent">Active Queue</span>
                    </div>
                  </div>

                  {/* Generated Post */}
                  <div className="space-y-2">
                    <span className="text-accent font-mono text-[10px] uppercase font-bold flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5" />
                      <span>Synthesized Multi-Channel Campaign</span>
                    </span>
                    <div className="p-3 rounded-lg bg-[#111215] border border-[#26292E] text-[#ECEAE4] space-y-2">
                      <div className="font-bold text-accent">{auditResult.generatedCampaign.title}</div>
                      <p className="text-xs text-[#A0A4AC] leading-relaxed">
                        {auditResult.generatedCampaign.linkedinPost}
                      </p>
                      <div className="pt-2 border-t border-[#26292E] text-[10px] font-mono text-[#5CB85C] flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{auditResult.generatedCampaign.publishStatus}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          /* Open4All Simulator */
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] text-[#8C9097] uppercase block mb-1">CANDIDATE FULL NAME</label>
                <input
                  type="text"
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#2A2D34] bg-[#16181C] text-white text-xs"
                />
              </div>
              <div>
                <label className="text-[10px] text-[#8C9097] uppercase block mb-1">GOVERNMENT IDENTIFIER (PAN)</label>
                <input
                  type="text"
                  value={candidatePan}
                  onChange={(e) => setCandidatePan(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-lg border border-[#2A2D34] bg-[#16181C] text-white text-xs font-mono uppercase"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleRunOpen4All}
              disabled={verifying}
              className="w-full py-3 bg-accent hover:bg-accent-hover text-white rounded-lg font-mono text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 shadow-sm"
            >
              {verifying ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
              <span>{verifying ? 'Simulating Distributed Verification...' : 'Execute Full Verification & Generate PDF Report'}</span>
            </button>

            <AnimatePresence>
              {verifyResult && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="p-4 sm:p-5 rounded-xl border border-[#2A2D34] bg-[#17191C] space-y-3"
                >
                  <div className="flex items-center justify-between pb-2 border-b border-[#2A2D34]">
                    <span className="text-accent font-bold">VERIFICATION DISPATCH COMPLETED</span>
                    <span className="text-[#5CB85C] flex items-center gap-1 font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{verifyResult.redisLatency}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px] font-sans">
                    <div className="p-2.5 rounded bg-[#111215] border border-[#26292E]">
                      <span className="font-mono text-[10px] text-[#8C9097] block">CIBIL RECORD</span>
                      <span className="font-bold text-accent font-mono text-sm">{verifyResult.cibilScore}</span> &bull; {verifyResult.cibilCategory}
                    </div>
                    <div className="p-2.5 rounded bg-[#111215] border border-[#26292E]">
                      <span className="font-mono text-[10px] text-[#8C9097] block">IDENTITY STATUS</span>
                      <span className="text-[#5CB85C] font-semibold">{verifyResult.identityStatus}</span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded bg-[#111215] border border-[#26292E] text-[11px] font-sans">
                    <span className="font-mono text-[10px] text-[#8C9097] block">GEO-TAGGED ADDRESS &amp; SELFIE</span>
                    <span>{verifyResult.addressVerification}</span>
                  </div>

                  <div className="p-2.5 rounded bg-[#111215] border border-[#26292E] text-[10px] font-mono flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-accent">
                      <FileText className="w-3.5 h-3.5" />
                      <span>Report Generated (Dynamic PDF)</span>
                    </div>
                    <span className="text-[#8C9097] truncate max-w-[200px]">{verifyResult.pdfReportHash}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
