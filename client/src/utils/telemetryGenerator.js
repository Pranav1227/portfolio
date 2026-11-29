/**
 * Dynamic Telemetry Generator
 * Generates authentic, randomized, non-repeating systems engineering logs
 * so the terminal loading state never looks familiar or static to users.
 */
export function generateLoadingSequence(commandName = 'query') {
  const hex = (len = 4) => {
    let res = '';
    const chars = '0123456789ABCDEF';
    for (let i = 0; i < len; i++) {
      res += chars[Math.floor(Math.random() * chars.length)];
    }
    return res;
  };

  const pid = Math.floor(1024 + Math.random() * 8976);
  const latency = (Math.random() * 3.8 + 1.2).toFixed(1);
  const cmdUpper = (commandName || 'CORE').toUpperCase();

  const phase1List = [
    `[KERNEL_DISPATCH: 0x${hex(4)}] Initializing runtime sandbox for "${cmdUpper}"...`,
    `[SYS_PIPE: PID_${pid}] Allocating virtual execution registers (addr: 0x${hex(4)})...`,
    `[DMA_HANDSHAKE: 0x${hex(4)}] Negotiating high-throughput telemetry stream...`,
    `[SECURITY_GATE: PASS] Decrypting domain kernel segments (PID: ${pid})...`,
    `[IO_ALLOC: BUS_${hex(3)}] Mounting encrypted portfolio database volume...`,
  ];

  const phase2List = [
    `[AST_INDEX: 0x${hex(4)}] Querying MongoDB & Spring Boot architecture graphs...`,
    `[CACHE_LOOKUP: REDIS] Found cached records in L2 memory segment (${latency}ms)...`,
    `[DATA_STREAM: 0x${hex(4)}] Ingesting verified platform telemetry (${pid} bytes)...`,
    `[SCHEMA_SYNC] Resolving domain contracts and clean architectural boundaries...`,
    `[TRACE_EVAL: OK] Validating production throughput and latency benchmarks...`,
  ];

  const phase3List = [
    `[SYNTH_BUFFER: 0x${hex(4)}] Compiling verified response packet...`,
    `[STDOUT_STREAM: OK] Serializing formatted output to terminal display...`,
    `[DRAIN_QUEUE: 0x${hex(4)}] Flushing verified payload to virtual TTY...`,
  ];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  return [pick(phase1List), pick(phase2List), pick(phase3List)];
}

/**
 * Dynamic Telemetry Generator for AI Copilot Modal
 */
export function generateAILoadingSequence(queryPrompt = 'portfolio') {
  const hex = () => Math.floor(Math.random() * 0xFFFF).toString(16).toUpperCase().padStart(4, '0');
  const tokens = Math.floor(128 + Math.random() * 384);

  const phase1List = [
    `[NEURAL_GATE: 0x${hex()}] Ingesting query prompt into vector reasoning pipeline...`,
    `[CORE_DISPATCH: 0x${hex()}] Extracting live portfolio telemetry and production records...`,
    `[AST_PARSER: ACTIVE] Decompressing platform architecture context...`,
  ];

  const phase2List = [
    `[VECTOR_MATCH: REDIS] Cross-referencing Open4All & Borade AI implementation specs...`,
    `[SEMANTIC_EVAL: 0x${hex()}] Synthesizing full-stack MERN & Spring Boot architecture proofs...`,
    `[CONTEXT_ENRICH] Grounding candidate engineering telemetry (${tokens} tokens)...`,
  ];

  const phase3List = [
    `[NEURAL_DECODE: 0x${hex()}] Formulating verified architectural copilot response...`,
    `[CONFIRMATION_PASS] Running safety and technical accuracy validation checks...`,
    `[STREAM_FLUSH: OK] Emitting finalized intelligence synthesis...`,
  ];

  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

  return [pick(phase1List), pick(phase2List), pick(phase3List)];
}
