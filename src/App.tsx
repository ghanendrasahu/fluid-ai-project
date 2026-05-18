import React, { useState, useEffect, useRef } from "react";
import { CodeIDE } from "./components/CodeIDE";
import { 
  Play, 
  Settings, 
  Terminal, 
  FileText, 
  Download, 
  Sparkles, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  Activity, 
  AlertCircle,
  Code2,
  RefreshCw,
  BookOpen,
  Check,
  ChevronRight,
  GitBranch
} from "lucide-react";
import { Task, AgentLog, AgentState } from "./types";

const STANDARD_CASE = "Draft an extensive Business Case and Marketing Proposal for our new AI-powered smart coffee brewer named 'Barista-AI'. Target it at high-growth tech corporate offices, and include a styled subscription pricing model table.";

const COMPLEX_CASE = "Write a deep, technically rigorous Software Engineering Specification for an offline-first decentralized note-organizer. The product should sync notes securely across devices without centralized servers. Make reasonable engineering assumptions, design a local Conflict-Free Replicated Data Type (CRDT) data flow outline, list core milestones, and define a fallback SLA for multi-user sync lag.";

export default function App() {
  const [request, setRequest] = useState<string>(STANDARD_CASE);
  const [guidelines, setGuidelines] = useState<string>("Use strict professional business tone, detailed KPI matrices, specific SLAs, and structured bullet items.");
  
  const [state, setState] = useState<AgentState>({
    isExecuting: false,
    currentStep: "idle",
    tasks: [],
    logs: [],
    elapsedTime: 0,
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll the log container as logs arrive
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [state.logs]);

  // Manage elapsed time timer
  useEffect(() => {
    if (state.isExecuting) {
      timerRef.current = setInterval(() => {
        setState(prev => ({
          ...prev,
          elapsedTime: prev.elapsedTime + 1
        }));
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [state.isExecuting]);

  const selectTestCase = (type: "standard" | "complex") => {
    if (state.isExecuting) return;
    setErrorMessage(null);
    if (type === "standard") {
      setRequest(STANDARD_CASE);
      setGuidelines("Use strict professional business tone, detailed KPI matrices, specific SLAs, and structured bullet items.");
    } else {
      setRequest(COMPLEX_CASE);
      setGuidelines("Outline explicit threat models, detail local peer-to-peer data replication assumptions, explain local SQLite structure, and compile high-density engineering specifications.");
    }
  };

  const handleRunChallenge = async () => {
    if (state.isExecuting) return;

    setErrorMessage(null);
    setState({
      isExecuting: true,
      currentStep: "planning",
      tasks: [],
      logs: [
        {
          id: "init-log",
          timestamp: new Date().toLocaleTimeString(),
          type: "info",
          message: "Triggering Python Autonomous Agent Challenge endpoint POST /api/agent..."
        }
      ],
      elapsedTime: 0,
    });

    try {
      // Small simulated delay for planning start so user can see step transitions
      await new Promise(resolve => setTimeout(resolve, 800));
      
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request, guidelines }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || "Agent execution failed on the backend.");
      }

      setState(prev => ({
        ...prev,
        isExecuting: false,
        currentStep: "completed",
        tasks: data.tasks,
        logs: [...prev.logs, ...data.logs],
        docxUrl: `/api/download/${data.downloadId}`,
        docxSize: `${Math.round((data.wordCount * 6) / 1024) + 12} KB`, // estimate file size
        wordCount: data.wordCount,
        docTitle: data.docTitle,
        improvementReport: data.improvementReport,
      }));

    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An unexpected error occurred during execution.");
      setState(prev => ({
        ...prev,
        isExecuting: false,
        currentStep: "idle",
        logs: [
          ...prev.logs,
          {
            id: "error-log",
            timestamp: new Date().toLocaleTimeString(),
            type: "error",
            message: `FATAL: ${err.message || "Execution crash."}`
          }
        ]
      }));
    }
  };

  // Helper styles for log line decoration
  const getLogColor = (type: string) => {
    switch(type) {
      case "plan": return "text-cyan-400 font-medium";
      case "tool": return "text-amber-300";
      case "reflection": return "text-indigo-300";
      case "success": return "text-emerald-400 font-bold";
      case "error": return "text-rose-400 font-semibold";
      default: return "text-slate-300";
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F7] text-[#1A1A1E] flex flex-col font-sans select-none">
      {/* Top Navigation */}
      <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-8 sticky top-0 z-50 shrink-0">
        <div className="flex items-center space-x-4">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
          <h1 className="text-xs font-bold tracking-[0.2em] uppercase text-gray-500 flex items-center gap-2">
            Python AI Engineer Challenge 
            <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded font-mono font-bold tracking-normal">
              60-Min Build Challenge
            </span>
          </h1>
        </div>

        <div className="flex items-center space-x-6">
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-gray-400 uppercase font-bold tracking-wider">Build Time Elapsed</span>
            <span className="text-xs font-mono font-bold text-indigo-600">{state.elapsedTime}s / 3600s</span>
          </div>
          <div className="h-8 w-px bg-gray-200"></div>
          <div className="flex flex-col items-end">
            <span className="text-[9px] text-gray-400 uppercase font-bold tracking-wider">System Status</span>
            <span className="text-xs font-bold text-emerald-600 uppercase flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              FastAPI Online
            </span>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 overflow-hidden select-text">
        
        {/* Left Column: Code Workspace / IDE (7 of 12) */}
        <section className="lg:col-span-7 flex flex-col space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Code2 className="w-4 h-4 text-emerald-600" />
              <h2 className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.25em]">Python FastAPI Codebase</h2>
            </div>
            <span className="text-[10px] font-mono text-gray-400">Click files below to review dynamic agent planning logic</span>
          </div>
          
          <CodeIDE />

          {/* Core Architectural Tradeoffs */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm space-y-4">
            <div className="flex items-center space-x-2 text-emerald-600">
              <BookOpen className="w-4 h-4" />
              <h3 className="text-xs font-bold tracking-wider uppercase text-gray-700">Engineering Tradeoff & Architectural Analysis</h3>
            </div>
            <p className="text-xs leading-relaxed text-gray-600">
              When designing autonomous agents for structured enterprise content production, we balance several key constraints:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg space-y-1.5">
                <h4 className="font-bold text-gray-800">Autonomous Planning vs. Deterministic</h4>
                <p className="text-gray-600 leading-relaxed text-[11px]">
                  Dynamic planning allows the agent to handle vague and conflicting requirements on the fly. However, for contract/SOP generation, deterministic state graphs guarantee precise structure. Our hybrid model plans section structures dynamically while conforming to formatted Word schemas.
                </p>
              </div>
              <div className="p-4 bg-gray-50 border border-gray-100 rounded-lg space-y-1.5">
                <h4 className="font-bold text-gray-800">Speed vs. Quality Reflection</h4>
                <p className="text-gray-600 leading-relaxed text-[11px]">
                  Single-pass generation is extremely fast (2-3 seconds) but prone to hallucinating shallow boilerplate. Introducing a <strong>Critic-Reflection</strong> agent loop triples quality and adds specific details (pricing grids, SLAs) at the cost of multiple API calls and a slight processing latency.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Execution Control Center (5 of 12) */}
        <section className="lg:col-span-5 flex flex-col space-y-6">
          
          {/* Agent Triggering Console */}
          <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Settings className="w-4 h-4 text-emerald-600" />
                <h2 className="text-xs font-bold uppercase text-gray-500 tracking-wider">Active Execution Sandbox</h2>
              </div>
              <div className="flex items-center space-x-1 bg-gray-50 px-2.5 py-1 border border-gray-200 rounded">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span className="text-gray-700 font-mono text-xs">{state.elapsedTime}s elapsed</span>
              </div>
            </div>

            {/* Test Case Selectors */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Select Test Case Input</label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => selectTestCase("standard")}
                  className={`px-3 py-2.5 rounded-lg border text-left transition-all ${
                    request === STANDARD_CASE 
                      ? "bg-emerald-50/50 border-emerald-500/40 text-emerald-800 font-semibold shadow-sm" 
                      : "bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  } ${state.isExecuting ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <span className="block text-xs font-bold mb-0.5">Test 1: Standard</span>
                  <span className="block text-[10px] text-gray-400 truncate">Smart Brewer Proposal</span>
                </button>

                <button
                  type="button"
                  onClick={() => selectTestCase("complex")}
                  className={`px-3 py-2.5 rounded-lg border text-left transition-all ${
                    request === COMPLEX_CASE 
                      ? "bg-emerald-50/50 border-emerald-500/40 text-emerald-800 font-semibold shadow-sm" 
                      : "bg-white border-gray-200 text-gray-500 hover:border-gray-300 hover:text-gray-700"
                  } ${state.isExecuting ? "opacity-50 cursor-not-allowed" : ""}`}
                >
                  <span className="block text-xs font-bold mb-0.5">Test 2: Complex</span>
                  <span className="block text-[10px] text-gray-400 truncate">Decentralized Notes Spec</span>
                </button>
              </div>
            </div>

            {/* Prompt Detail Textareas */}
            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Natural Language Request</span>
                <textarea
                  value={request}
                  onChange={(e) => !state.isExecuting && setRequest(e.target.value)}
                  disabled={state.isExecuting}
                  className="w-full h-24 bg-gray-50 border border-gray-200 hover:border-gray-300 focus:border-indigo-500 focus:bg-white rounded-lg p-3 text-xs text-gray-800 font-mono resize-none focus:outline-none transition-all disabled:opacity-60"
                  placeholder="Specify what document the agent should formulate..."
                />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Agent Focus & Guidelines</span>
                <input
                  type="text"
                  value={guidelines}
                  onChange={(e) => !state.isExecuting && setGuidelines(e.target.value)}
                  disabled={state.isExecuting}
                  className="w-full bg-gray-50 border border-gray-200 hover:border-gray-300 focus:border-indigo-500 focus:bg-white rounded-lg px-3 py-2 text-xs text-gray-800 font-mono focus:outline-none transition-all disabled:opacity-60"
                  placeholder="e.g. Include SLA metrics and pricing models..."
                />
              </div>
            </div>

            {/* Run Button */}
            <button
              onClick={handleRunChallenge}
              disabled={state.isExecuting}
              className={`w-full py-3 px-4 rounded-lg font-bold text-xs uppercase tracking-widest flex items-center justify-center space-x-2 transition-all active:scale-95 ${
                state.isExecuting
                  ? "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
                  : "bg-[#1A1A1E] hover:bg-black text-white shadow-sm cursor-pointer"
              }`}
            >
              {state.isExecuting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-gray-400" />
                  <span>Agent Working: Synthesizing document...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Review & Run Challenge</span>
                </>
              )}
            </button>

            {errorMessage && (
              <div className="p-3.5 bg-rose-50 border border-rose-100 rounded-lg flex items-start space-x-2 text-rose-800">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0 text-rose-600" />
                <span className="text-xs leading-relaxed">{errorMessage}</span>
              </div>
            )}
          </div>

          {/* Stepper progress tracking */}
          {(state.isExecuting || state.currentStep === "completed") && (
            <div className="bg-white border border-gray-200 rounded-lg p-6 shadow-sm space-y-4">
              <h3 className="text-[10px] font-bold uppercase text-gray-500 tracking-wider">Agent State Orchestrator</h3>
              
              <div className="space-y-3 font-mono">
                <div className="flex items-center space-x-3 text-xs">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    state.currentStep !== "planning" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-emerald-600 text-white animate-pulse"
                  }`}>
                    {state.currentStep !== "planning" ? <Check className="w-3 h-3" /> : "1"}
                  </div>
                  <span className={state.currentStep === "planning" ? "text-emerald-700 font-bold bg-emerald-50 px-1" : "text-gray-500"}>
                    [PLANNING] Decomposing request parameter tasks...
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    state.currentStep === "executing" ? "bg-emerald-600 text-white animate-pulse" : 
                    state.currentStep === "reflecting" || state.currentStep === "compiling" || state.currentStep === "completed" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-gray-100 text-gray-400 border border-gray-200"
                  }`}>
                    {state.currentStep === "reflecting" || state.currentStep === "compiling" || state.currentStep === "completed" ? <Check className="w-3 h-3" /> : "2"}
                  </div>
                  <span className={state.currentStep === "executing" ? "text-emerald-700 font-bold bg-emerald-50 px-1" : "text-gray-500"}>
                    [EXECUTING] Dynamic chapter & prose drafting...
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    state.currentStep === "reflecting" ? "bg-emerald-600 text-white animate-pulse" : 
                    state.currentStep === "compiling" || state.currentStep === "completed" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-gray-100 text-gray-400 border border-gray-200"
                  }`}>
                    {state.currentStep === "compiling" || state.currentStep === "completed" ? <Check className="w-3 h-3" /> : "3"}
                  </div>
                  <span className={state.currentStep === "reflecting" ? "text-emerald-700 font-bold bg-emerald-50 px-1" : "text-gray-500"}>
                    [REFLECTION] Quality Audit & Correction loop...
                  </span>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                    state.currentStep === "compiling" ? "bg-emerald-600 text-white animate-pulse" : 
                    state.currentStep === "completed" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-gray-100 text-gray-400 border border-gray-200"
                  }`}>
                    {state.currentStep === "completed" ? <Check className="w-3 h-3" /> : "4"}
                  </div>
                  <span className={state.currentStep === "compiling" ? "text-emerald-700 font-bold bg-emerald-50 px-1" : "text-gray-500"}>
                    [COMPILING] Document Compiler formatting...
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Terminal / Agent Execution Feed */}
          <div className="bg-slate-900 border border-slate-850 rounded-xl overflow-hidden shadow-lg flex flex-col h-[280px]">
            <div className="bg-slate-950 px-4 py-2.5 flex items-center justify-between border-b border-slate-850">
              <div className="flex items-center space-x-1.5 text-[11px] text-slate-300 font-mono">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Agent Execution Feed</span>
              </div>
              <span className="text-[10px] font-mono text-slate-500">FastAPI logs</span>
            </div>

            <div className="flex-1 p-4 overflow-y-auto font-mono text-xs space-y-2 select-text bg-slate-900 text-slate-200">
              {state.logs.length === 0 ? (
                <div className="text-slate-500 italic h-full flex items-center justify-center">
                  Terminal inactive. Click run above to begin...
                </div>
              ) : (
                state.logs.map((logItem) => (
                  <div key={logItem.id} className="flex items-start space-x-2 hover:bg-slate-800/40 py-0.5 rounded px-1">
                    <span className="text-slate-500 text-[10px] pt-0.5">{logItem.timestamp}</span>
                    <span className={getLogColor(logItem.type)}>{logItem.message}</span>
                  </div>
                ))
              )}
              <div ref={logEndRef} />
            </div>
          </div>

          {/* Compilation Result / Output Download */}
          {state.currentStep === "completed" && state.docxUrl && (
            <div className="bg-slate-900 text-white rounded-lg p-6 flex flex-col justify-between shadow-xl space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-12 bg-blue-500 rounded flex flex-col items-center justify-center text-[10px] font-bold text-white shadow-inner">
                    <FileText className="w-5 h-5 text-white/90" />
                    <span>DOCX</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-400 uppercase tracking-widest block font-bold">Ready for Export</span>
                    <h4 className="text-sm font-bold text-white leading-tight truncate max-w-[200px]">{state.docTitle}</h4>
                    <p className="text-[10px] text-gray-400 font-mono">Size: {state.docxSize} | Words: {state.wordCount}</p>
                  </div>
                </div>

                <a
                  href={state.docxUrl}
                  download
                  className="bg-white hover:bg-gray-100 text-slate-900 font-bold text-[10px] tracking-wider uppercase px-4 py-2.5 rounded shadow-md transition-all active:scale-95 cursor-pointer"
                >
                  Export .docx
                </a>
              </div>

              {/* Reflection report */}
              {state.improvementReport && (
                <div className="border-t border-slate-800 pt-4 space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-emerald-400 uppercase tracking-wider text-[10px]">Quality Reflection Metric</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-slate-400 line-through font-mono">Score {state.improvementReport.originalScore}</span>
                      <span className="text-emerald-400 font-bold font-mono">→ Score {state.improvementReport.improvedScore}/100</span>
                    </div>
                  </div>

                  <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-[11px] leading-relaxed text-slate-300 space-y-1.5">
                    <p className="font-semibold text-slate-400 uppercase text-[9px] tracking-wider">Critique Feedback:</p>
                    <p className="text-slate-400 italic">"{state.improvementReport.feedback}"</p>
                    <div className="border-t border-slate-800/80 pt-2.5 mt-2.5">
                      <p className="font-semibold text-slate-400 uppercase text-[9px] tracking-wider">Self-Correction Action:</p>
                      <p className="text-slate-400">{state.improvementReport.changesMade}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

        </section>

      </main>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white py-6 text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex space-x-12">
            <div className="flex flex-col">
              <span className="text-[9px] uppercase text-gray-400 font-bold tracking-widest">Tech Stack</span>
              <span className="text-[11px] font-medium text-gray-800">FastAPI (Python), Express (Node proxy), python-docx</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] uppercase text-gray-400 font-bold tracking-widest">Architecture</span>
              <span className="text-[11px] font-medium text-gray-800">Multi-Step Plan-ReAct Cycle</span>
            </div>
            <div className="flex flex-col">
              <span className="text-[9px] uppercase text-gray-400 font-bold tracking-widest">Engineering Tradeoff</span>
              <span className="text-[11px] font-medium text-gray-800">Speed vs Quality Reflection</span>
            </div>
          </div>
          <div className="text-right text-[10px] text-gray-400">
            © 2026 60-Minute Python Autonomous Agent Challenge Sandbox
          </div>
        </div>
      </footer>
    </div>
  );
}
