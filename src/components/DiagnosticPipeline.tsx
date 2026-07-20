import React, { useState, useEffect } from "react";
import { 
  Cpu, 
  CheckCircle2, 
  Activity, 
  Database, 
  FileText, 
  ShieldAlert, 
  MapPin, 
  UserCheck, 
  Terminal,
  Send
} from "lucide-react";

interface DiagnosticPipelineProps {
  onComplete: () => void;
}

const PIPELINE_STEPS = [
  {
    id: 1,
    title: "Raw Note Ingestion",
    desc: "Ingesting unstructured field inspector report into processing buffer",
    icon: <FileText className="w-4 h-4 text-indigo-400" />
  },
  {
    id: 2,
    title: "Civil Jargon Resolver",
    desc: "Applying linguistic corrections, spelling heuristics & civil jargon mapping",
    icon: <Cpu className="w-4 h-4 text-cyan-400" />
  },
  {
    id: 3,
    title: "Boundary Tokenizer",
    desc: "Segmenting structural descriptors, defect types & asset coordinates",
    icon: <Activity className="w-4 h-4 text-sky-400" />
  },
  {
    id: 4,
    title: "Gemini Telemetry Extractor",
    desc: "Running AI-driven extraction onto structural safety schemas",
    icon: <Terminal className="w-4 h-4 text-emerald-400" />
  },
  {
    id: 5,
    title: "Severity Rubric Compiler",
    desc: "Evaluating concrete spalling & fracture widths against municipal thresholds",
    icon: <ShieldAlert className="w-4 h-4 text-amber-400" />
  },
  {
    id: 6,
    title: "Specialist Assignment Division",
    desc: "Mapping seniors to active structural assets (Sarah Chen, Elena Rostova, Marcus Vance)",
    icon: <UserCheck className="w-4 h-4 text-purple-400" />
  },
  {
    id: 7,
    title: "SMTP / Voice Dispatch Trigger",
    desc: "Compiling robocall voice transcripts & outbound alert outbox frames",
    icon: <Send className="w-4 h-4 text-red-400" />
  }
];

export const DiagnosticPipeline: React.FC<DiagnosticPipelineProps> = ({ onComplete }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);
  const [activeLog, setActiveLog] = useState<string>("INITIALIZING PIPELINE LOG...");

  useEffect(() => {
    // Generate simple pseudo-terminal logs
    const logInterval = setInterval(() => {
      const logs = [
        `[SYS] Buffer allocated at 0x7FFF56B3A8`,
        `[LING] Resolving: "spallin", "overpas", "rebar-exposed"`,
        `[TOKEN] Identified: BRIDGE_PIER, HIGHWAY_OVERPASS, SPLIT_COLUMN`,
        `[LLM] Requesting Gemini-2.5 Flash model...`,
        `[RUBRIC] Severity calculated using 10-tier safety handbook`,
        `[MAPPING] Route: ${currentStep >= 5 ? "Dr. Sarah Chen / Structural Division" : "Pending Assignment"}`,
        `[SMTP] Preparing automatic SMTP email dispatch payloads`,
        `[DISPATCH] Executing robocall text-to-speech audio streams`
      ];
      setActiveLog(logs[Math.min(currentStep, logs.length - 1)]);
    }, 400);

    return () => clearInterval(logInterval);
  }, [currentStep]);

  useEffect(() => {
    const stepInterval = setInterval(() => {
      setCurrentStep(prev => {
        if (prev < PIPELINE_STEPS.length - 1) {
          setCompletedSteps(comp => [...comp, PIPELINE_STEPS[prev].id]);
          return prev + 1;
        } else {
          setCompletedSteps(comp => [...comp, PIPELINE_STEPS[prev].id]);
          clearInterval(stepInterval);
          setTimeout(() => {
            onComplete();
          }, 800);
          return prev;
        }
      });
    }, 650);

    return () => clearInterval(stepInterval);
  }, [onComplete]);

  const progressPercentage = Math.round(((currentStep + 1) / PIPELINE_STEPS.length) * 100);

  return (
    <div className="bg-polish-card border border-polish-border rounded-2xl p-6 shadow-2xl relative overflow-hidden space-y-6">
      
      {/* Upper Status Header */}
      <div className="flex justify-between items-start border-b border-polish-border pb-4">
        <div>
          <h3 className="font-display font-bold text-slate-100 text-sm tracking-tight flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
            AI Telemetry Processing Pipeline Active
          </h3>
          <p className="text-[10px] font-mono text-slate-400 mt-1 uppercase">
            SECURE CIVIL INTEGRITY MULTI-STEP DIAGNOSTIC WORKFLOW
          </p>
        </div>
        <div className="text-right font-mono text-xs">
          <span className="text-indigo-400 font-bold">{progressPercentage}%</span>
          <span className="text-slate-500"> STAGE</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/60 p-[1px]">
        <div 
          className="h-full bg-gradient-to-r from-indigo-500 via-sky-400 to-emerald-500 rounded-full transition-all duration-300"
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      {/* 7-Step Telemetry pipeline */}
      <div className="space-y-3">
        {PIPELINE_STEPS.map((step, idx) => {
          const isActive = idx === currentStep;
          const isCompleted = completedSteps.includes(step.id);
          const isPending = !isActive && !isCompleted;

          return (
            <div 
              key={step.id}
              className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-300 ${
                isActive 
                  ? "bg-indigo-950/20 border-indigo-500/30 shadow-md" 
                  : isCompleted 
                    ? "bg-slate-950/20 border-polish-border/40 opacity-70" 
                    : "bg-transparent border-transparent opacity-30"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg border shrink-0 transition-colors ${
                  isActive 
                    ? "bg-indigo-500/10 border-indigo-500/30" 
                    : isCompleted 
                      ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400" 
                      : "bg-slate-900 border-slate-800 text-slate-600"
                }`}>
                  {step.icon}
                </div>
                <div>
                  <h4 className={`text-xs font-bold leading-tight ${isActive ? "text-slate-100" : isCompleted ? "text-slate-300" : "text-slate-500"}`}>
                    {step.title}
                  </h4>
                  <p className="text-[10px] text-slate-400 leading-snug mt-0.5 max-w-sm sm:max-w-md md:max-w-lg">
                    {step.desc}
                  </p>
                </div>
              </div>

              <div className="shrink-0 font-mono text-[9px] uppercase tracking-wider font-semibold">
                {isActive && (
                  <span className="text-indigo-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full animate-ping" />
                    PROCESSING
                  </span>
                )}
                {isCompleted && (
                  <span className="text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 size={11} />
                    RESOLVED
                  </span>
                )}
                {isPending && (
                  <span className="text-slate-600">PENDING BUFFER</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Real-time pseudo console log output */}
      <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 font-mono text-[10px] text-slate-400 flex items-center gap-2">
        <span className="text-indigo-400 shrink-0 font-bold uppercase">&gt; [CIVICEYE_LOG]:</span>
        <span className="truncate italic">{activeLog}</span>
      </div>
    </div>
  );
};
