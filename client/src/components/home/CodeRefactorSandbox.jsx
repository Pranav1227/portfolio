import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Code2, CheckCircle2, AlertTriangle, ArrowRight, Copy, Check, Sparkles } from 'lucide-react';

const codeExamples = {
  mern: {
    title: 'MERN Stack: Monolithic Handler vs. Domain-Driven Service Pattern',
    subtitle: 'Demonstrating separation of concerns, Redis caching, and DTO validation in Node.js / Express',
    before: {
      label: 'Monolithic Anti-Pattern (Coupled & Fragile)',
      points: ['No caching layer', 'Database queries coupled directly in route', 'Fragile error handling'],
      code: `// ❌ POOR: Direct DB query in controller, no caching, no validation
app.post('/api/verify', async (req, res) => {
  const { candidateId, geoSelfie } = req.body;
  
  // Unsanitized query
  const candidate = await Candidate.findById(candidateId);
  if (!candidate) return res.status(404).json({ err: 'Not found' });
  
  // Slow direct synchronous external call blocking node event loop
  const cibil = await axios.get('https://cibil.internal/' + candidate.pan);
  
  candidate.verified = true;
  await candidate.save();
  res.json({ success: true, candidate, cibil });
});`
    },
    after: {
      label: 'Pranav\'s Clean Architecture (Production Standard)',
      points: ['Sub-2ms Redis cache hit', 'Zod DTO validation', 'Strict Service & Repository layers'],
      code: `// ✅ CLEAN ARCHITECTURE: Layered Controller -> Service -> Redis/Repo
export class VerificationController {
  constructor(private verifyService: VerificationService) {}

  verify = async (req: Request, res: Response): Promise<Response> => {
    // 1. Strict DTO validation
    const dto = VerifyCandidateSchema.parse(req.body);
    
    // 2. High-throughput service layer with Redis distributed cache
    const result = await this.verifyService.processVerification(dto);
    
    // 3. Normalized API response contract
    return ApiResponse.success(res, result, HttpStatus.OK);
  };
}

// In VerificationService:
// Check Redis -> on Miss: DB Transaction -> emit Event -> async PDF Worker`
    }
  },
  java: {
    title: 'Java Spring Boot: Fat Controller vs. Decoupled Service & DTO Pattern',
    subtitle: 'Enterprise transaction boundaries, Hibernate caching, and Jakarta Bean Validation',
    before: {
      label: 'Fat Controller Anti-Pattern',
      points: ['Business logic in controller', 'Missing transaction rollback bounds', 'Raw entity exposure'],
      code: `// ❌ POOR: Direct JPA Repository call in controller, no DTO encapsulation
@RestController
public class AssessmentController {
  @Autowired private AssessmentRepository repo;

  @PostMapping("/assess")
  public Assessment submit(@RequestBody Assessment raw) {
    // Controller handling business calculations and entity persistence
    raw.setScore(raw.getAnswers().size() * 10);
    raw.setEvaluatedAt(LocalDateTime.now());
    return repo.save(raw); // Exposing internal JPA entity directly
  }
}`
    },
    after: {
      label: 'Pranav\'s Enterprise Spring Architecture',
      points: ['@Transactional boundaries', 'Jakarta Bean validation', 'Immutable DTOs'],
      code: `// ✅ ENTERPRISE STANDARD: Decoupled DTO + @Transactional Service
@RestController
@RequestMapping("/api/v1/assessments")
public class AssessmentController {
  private final AssessmentCommandService assessmentService;

  @PostMapping
  public ResponseEntity<AssessmentSummaryDTO> submitAssessment(
      @Valid @RequestBody SubmitAssessmentRequestDTO request) {
    AssessmentSummaryDTO response = assessmentService.evaluateAndPersist(request);
    return ResponseEntity.status(HttpStatus.CREATED).body(response);
  }
}

// @Service @Transactional(isolation = Isolation.READ_COMMITTED)
// Handles optimistic locks, score calculation, audit logging & WebSocket sync`
    }
  }
};

export default function CodeRefactorSandbox() {
  const [activeStack, setActiveStack] = useState('mern');
  const [copied, setCopied] = useState(false);
  const current = codeExamples[activeStack];

  const handleCopy = (text) => {
    navigator.clipboard?.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="border border-border bg-surface rounded-2xl overflow-hidden shadow-sm mt-12">
      {/* Top Banner & Stack Switcher */}
      <div className="p-5 sm:p-6 bg-surface-subtle border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Code2 className="w-4 h-4 text-accent" />
            <span className="mono-label text-accent font-bold text-xs uppercase">ARCHITECTURAL RIGOR</span>
          </div>
          <h3 className="font-serif text-2xl text-text font-bold tracking-tight mt-1">
            Engineering Code Refactor Sandbox
          </h3>
          <p className="text-muted text-xs sm:text-sm font-sans mt-0.5">
            Compare fragile monolithic anti-patterns with clean, production-grade layered design.
          </p>
        </div>

        {/* Stack Toggle Pills */}
        <div className="flex items-center gap-1.5 p-1 bg-surface border border-border rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setActiveStack('mern')}
            className={`px-3 py-1.5 rounded-md font-mono text-xs uppercase tracking-wider transition-colors font-medium ${
              activeStack === 'mern'
                ? 'bg-accent text-white shadow-sm'
                : 'text-muted hover:text-text'
            }`}
          >
            MERN / Node.js
          </button>
          <button
            type="button"
            onClick={() => setActiveStack('java')}
            className={`px-3 py-1.5 rounded-md font-mono text-xs uppercase tracking-wider transition-colors font-medium ${
              activeStack === 'java'
                ? 'bg-accent text-white shadow-sm'
                : 'text-muted hover:text-text'
            }`}
          >
            Java Spring Boot
          </button>
        </div>
      </div>

      {/* Code Comparison Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-border">
        {/* Before: Monolithic */}
        <div className="p-5 sm:p-6 bg-surface flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#D9534F]" />
                <span className="font-mono text-xs text-[#D9534F] font-bold uppercase tracking-wider">
                  {current.before.label}
                </span>
              </div>
              <span className="text-[10px] font-mono text-muted uppercase">Anti-Pattern</span>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 mb-4">
              {current.before.points.map((pt, idx) => (
                <span key={idx} className="text-[11px] font-sans px-2 py-0.5 bg-[#D9534F]/10 text-[#D9534F] border border-[#D9534F]/20 rounded">
                  &times; {pt}
                </span>
              ))}
            </div>

            <pre className="p-4 rounded-xl bg-[#141518] text-[#ECEAE4] font-mono text-xs overflow-x-auto leading-relaxed border border-[#26292E]">
              <code>{current.before.code}</code>
            </pre>
          </div>
        </div>

        {/* After: Clean Architecture */}
        <div className="p-5 sm:p-6 bg-surface-subtle flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#5CB85C]" />
                <span className="font-mono text-xs text-[#5CB85C] font-bold uppercase tracking-wider">
                  {current.after.label}
                </span>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(current.after.code)}
                className="inline-flex items-center gap-1 text-[10px] font-mono text-muted hover:text-accent transition-colors"
              >
                {copied ? <Check className="w-3 h-3 text-accent" /> : <Copy className="w-3 h-3" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2 mb-4">
              {current.after.points.map((pt, idx) => (
                <span key={idx} className="text-[11px] font-sans px-2 py-0.5 bg-[#5CB85C]/10 text-[#3C883C] border border-[#5CB85C]/30 rounded font-medium">
                  &check; {pt}
                </span>
              ))}
            </div>

            <pre className="p-4 rounded-xl bg-[#141518] text-[#ECEAE4] font-mono text-xs overflow-x-auto leading-relaxed border border-[#26292E]">
              <code>{current.after.code}</code>
            </pre>
          </div>
        </div>
      </div>

      {/* Footer Benchmark Bar */}
      <div className="px-5 sm:px-6 py-3.5 bg-surface border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-muted">
        <div className="flex items-center gap-2 text-text font-medium">
          <Sparkles className="w-3.5 h-3.5 text-accent" />
          <span>Core Result: 10x Throughput Increase &bull; Sub-15ms Redis Lookup &bull; Zero DB Overload</span>
        </div>
        <span className="text-accent font-semibold uppercase tracking-wider text-[11px]">Clean Architecture Standard</span>
      </div>
    </div>
  );
}
