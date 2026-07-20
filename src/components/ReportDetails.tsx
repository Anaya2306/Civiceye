import React, { useState, useEffect } from "react";
import { ExtractionData, ReportRecord } from "../types";
import { LoggedInUser } from "./Auth";
import { 
  Building2, 
  Columns, 
  Route, 
  HelpCircle,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Code,
  FileText,
  Save,
  Check,
  Copy,
  Printer,
  ChevronRight,
  User,
  Phone,
  Mail,
  Lock,
  Unlock,
  Activity,
  Hammer,
  Gauge,
  Zap
} from "lucide-react";

interface ReportDetailsProps {
  data: ExtractionData;
  rawNote: string;
  source: string;
  onSave: (editedData: ExtractionData, engineerNotes: string) => void;
  onCancel: () => void;
  report?: ReportRecord;
  currentUser: LoggedInUser;
  onClaimTask?: (reportId: string) => void;
  onApproveClaim?: (reportId: string) => void;
  onDeclineClaim?: (reportId: string) => void;
  onMarkCompleted?: (reportId: string, notes: string) => void;
  onAssignEngineer?: (reportId: string, engineerEmail: string, engineerName: string) => void;
}


export const ReportDetails: React.FC<ReportDetailsProps> = ({
  data,
  rawNote,
  source,
  onSave,
  onCancel,
  report,
  currentUser,
  onClaimTask,
  onApproveClaim,
  onDeclineClaim,
  onMarkCompleted,
  onAssignEngineer
}) => {
  const [activeTab, setActiveTab] = useState<"visual" | "json">("visual");
  const [isEditing, setIsEditing] = useState(false);
  const [isApproved, setIsApproved] = useState(false);
  const [editedData, setEditedData] = useState<ExtractionData>({ ...data });
  const [engineerNotes, setEngineerNotes] = useState("");
  const [copied, setCopied] = useState(false);

  const [selectedEngEmail, setSelectedEngEmail] = useState("");
  const [selectedEngName, setSelectedEngName] = useState("");

  const AVAILABLE_ENGINEERS = [
    { name: "Dr. Sarah Chen", email: "sarah.chen@civiceye.gov", specialty: "Structural Bridge Dynamics" },
    { name: "Elena Rostova", email: "elena.rostova@civiceye.gov", specialty: "Highway Infrastructure Division" },
    { name: "Marcus Vance", email: "marcus.vance@civiceye.gov", specialty: "Public Safety Integrity Architect" },
    { name: "Senior Engineer", email: "engineer@civiceye.gov", specialty: "Structural Bridge Specialist" }
  ];

  // Sync edits if original data changes or report changes
  useEffect(() => {
    setEditedData({ ...data });
  }, [data]);

  useEffect(() => {
    if (report?.assigned_engineer_email) {
      setSelectedEngEmail(report.assigned_engineer_email);
      setSelectedEngName(report.assigned_engineer_name || "");
    } else {
      setSelectedEngEmail("");
      setSelectedEngName("");
    }
    setEngineerNotes(report?.engineer_notes || "");
  }, [report]);


  const copyToClipboard = () => {
    navigator.clipboard.writeText(JSON.stringify(editedData, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFieldChange = (key: keyof ExtractionData, value: string | number) => {
    setEditedData(prev => {
      const next = { ...prev, [key]: value };
      
      // Auto-update urgency level based on severity score
      if (key === "severity_score") {
        const score = Number(value);
        if (score >= 9) next.urgency_level = "Critical";
        else if (score >= 7) next.urgency_level = "High";
        else if (score >= 4) next.urgency_level = "Medium";
        else next.urgency_level = "Low";
      }
      return next;
    });
  };

  const handlePrint = () => {
    window.print();
  };

  const getUrgencyStyles = (level: string) => {
    switch (level) {
      case "Critical":
        return {
          bg: "bg-red-500",
          bgLight: "bg-red-950/40 text-red-300 border-red-500/30",
          text: "text-red-400",
          border: "border-red-500/30"
        };
      case "High":
        return {
          bg: "bg-amber-500",
          bgLight: "bg-amber-950/40 text-amber-300 border-amber-500/30",
          text: "text-amber-400",
          border: "border-amber-500/30"
        };
      case "Medium":
        return {
          bg: "bg-indigo-500",
          bgLight: "bg-indigo-950/40 text-indigo-300 border-indigo-500/30",
          text: "text-indigo-400",
          border: "border-indigo-500/30"
        };
      default:
        return {
          bg: "bg-emerald-500",
          bgLight: "bg-emerald-950/40 text-emerald-300 border-emerald-500/30",
          text: "text-emerald-400",
          border: "border-emerald-500/30"
        };
    }
  };

  const getAssetIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes("bridge")) return <Columns className="w-5 h-5 text-emerald-400" />;
    if (t.includes("overpass") || t.includes("highway")) return <Route className="w-5 h-5 text-emerald-400" />;
    if (t.includes("building") || t.includes("hall") || t.includes("library")) return <Building2 className="w-5 h-5 text-emerald-400" />;
    return <HelpCircle className="w-5 h-5 text-emerald-400" />;
  };

  const styles = getUrgencyStyles(editedData.urgency_level);

  return (
    <div id="report-details-panel" className="bg-polish-card border border-polish-border rounded-2xl shadow-xl overflow-hidden h-full flex flex-col">
      
      {/* Printable municipal report - ONLY visible during printing */}
      <div className="hidden print:block p-10 bg-white text-black font-sans max-w-4xl mx-auto space-y-8" style={{ color: "#000", backgroundColor: "#fff" }}>
        {/* State/Municipal Letterhead */}
        <div className="border-b-4 border-double border-slate-800 pb-5 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 uppercase">
            STATE DEPARTMENT OF SAFETY &amp; MUNICIPAL REPAIR
          </h1>
          <p className="text-xs font-mono text-slate-600 mt-1 uppercase tracking-widest">
            CIVICEYE INFRASTRUCTURE AUDIT DISPATCH REPORT
          </p>
          <div className="flex justify-between items-center text-[10px] font-mono text-slate-500 mt-4">
            <span>STAMP ID: CE-URG-{Math.floor(100000 + Math.random() * 900000)}</span>
            <span>DATE GENERATED: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString()}</span>
          </div>
        </div>

        {/* Audit Details Grid */}
        <div className="grid grid-cols-2 gap-6 border-b border-slate-300 pb-6">
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Structure ID / Location</p>
            <p className="text-base font-bold text-slate-900">{editedData.asset_id}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Infrastructure Classification</p>
            <p className="text-base font-semibold capitalize text-slate-900">{editedData.asset_type}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Extracted Defect Type</p>
            <p className="text-base font-bold text-red-800 uppercase">{editedData.defect_type}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Severity Assessment &amp; Priority Code</p>
            <p className="text-base font-bold text-slate-900">
              {editedData.severity_score} / 10 ({editedData.urgency_level} PRIORITY)
            </p>
          </div>
        </div>

        {/* Field Notes Summary */}
        <div className="space-y-2">
          <h2 className="text-sm font-bold text-slate-800 uppercase font-mono tracking-wider">Unstructured Inspector Field Note (Raw Input)</h2>
          <div className="p-4 bg-slate-100 border border-slate-300 rounded-lg text-xs italic leading-relaxed text-slate-800">
            "{rawNote}"
          </div>
        </div>

        {/* Structured Engineering Details */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-slate-800 uppercase font-mono tracking-wider">Technical Telemetry Breakdown</h2>
          <div className="space-y-3">
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Engineering Defect Summary</p>
              <p className="text-xs text-slate-800 mt-0.5 leading-relaxed">{editedData.defect_description}</p>
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase font-mono">Immediate Remediation Directives</p>
              <p className="text-xs text-slate-900 font-bold mt-0.5 leading-relaxed bg-slate-100 p-2 rounded-md border border-slate-300">{editedData.recommended_action}</p>
            </div>
          </div>
        </div>

        {/* Official Resolution Stamp if Completed */}
        {report?.status === "completed" && (
          <div className="my-6 p-4 border-2 border-emerald-600 bg-emerald-50 rounded-xl space-y-2 text-left">
            <div className="flex justify-between items-center text-emerald-800">
              <span className="text-xs font-bold uppercase tracking-wider font-mono">✓ MUNICIPAL ENGINEERING WORK RESOLUTION COMPLETED</span>
              <span className="text-[10px] font-mono font-bold bg-emerald-100 px-2 py-0.5 rounded">STATUS: RESOLVED</span>
            </div>
            <p className="text-xs text-slate-700 font-medium">
              This infrastructure asset has been formally repaired, inspected, and certified as structurally secure. Remediation was executed in full compliance with city code CE-109.
            </p>
            <div className="grid grid-cols-3 gap-4 text-[9px] font-mono text-slate-600 pt-2 border-t border-emerald-200">
              <div>
                <span className="font-bold block text-slate-400 uppercase">RESOLVED BY:</span>
                <span className="text-slate-800 font-bold">{report.assigned_engineer_name || "Assigned Engineer"}</span>
              </div>
              <div>
                <span className="font-bold block text-slate-400 uppercase">COMPLETION STAMP:</span>
                <span className="text-slate-800 font-bold">{report.completed_at ? new Date(report.completed_at).toLocaleDateString() : new Date().toLocaleDateString()}</span>
              </div>
              <div>
                <span className="font-bold block text-slate-400 uppercase">CREDENTIALS ACCRUED:</span>
                <span className="text-emerald-700 font-bold">+{report.credits_awarded || (editedData.severity_score * 10)} SECURE PTS</span>
              </div>
            </div>
          </div>
        )}

        {/* Engineering Approval & Signatures */}
        <div className="pt-10 border-t border-slate-300">
          <div className="grid grid-cols-2 gap-12 pt-8">
            <div className="space-y-8">
              <div className="border-t border-slate-400 pt-2 text-center">
                <p className="text-xs font-bold text-slate-800">Certified Structural Field Inspector</p>
                <p className="text-[10px] text-slate-500 mt-1 font-mono">Signature / Date Stamp</p>
              </div>
            </div>
            <div className="space-y-8">
              <div className="border-t border-slate-400 pt-2 text-center">
                <p className="text-xs font-bold text-slate-800">Assigned Committing Chief Engineer</p>
                <p className="text-[10px] text-slate-500 mt-1 font-mono">Signature / Date Stamp</p>
              </div>
            </div>
          </div>
        </div>

        <div className="text-center text-[9px] text-slate-500 pt-20">
          <p>© {new Date().getFullYear()} State Civil Safety Commission. All Rights Reserved. Form CE-A101.</p>
        </div>
      </div>

      {/* Header Tabs */}
      <div className="bg-slate-950/40 border-b border-polish-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-emerald-400" />
          <h3 className="font-display font-bold text-sm text-polish-text-primary tracking-tight">Structural Risk Analysis</h3>
        </div>
        <div className="flex bg-slate-950/60 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab("visual")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === "visual"
                ? "bg-[#1f293d] text-white font-bold shadow-xs border border-slate-700/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Engineering View
          </button>
          <button
            onClick={() => setActiveTab("json")}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all cursor-pointer ${
              activeTab === "json"
                ? "bg-[#1f293d] text-white font-bold shadow-xs border border-slate-700/50"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Raw Schema JSON
          </button>
        </div>
      </div>

      <div className="p-6 flex-1 overflow-y-auto space-y-6">
        {activeTab === "visual" ? (
          <>
            {/* Dispatch & Workflow Board */}
            <div className="p-5 rounded-xl border bg-slate-950/40 border-polish-border space-y-4">
              <div className="flex items-center justify-between border-b border-polish-border/60 pb-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-200 font-bold">Dispatch &amp; Repair Workflow</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400 font-mono">Status:</span>
                  <span className={`px-2.5 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase border ${
                    report?.status === "completed" 
                      ? "bg-emerald-950/40 text-emerald-300 border-emerald-500/30" 
                      : report?.status === "assigned"
                        ? "bg-blue-950/40 text-blue-300 border-blue-500/30"
                        : "bg-amber-950/40 text-amber-300 border-amber-500/30 animate-pulse"
                  }`}>
                    {report?.status || "Draft Report"}
                  </span>
                </div>
              </div>

              {!report ? (
                <div className="p-3 bg-slate-900/40 border border-slate-800 rounded-xl text-slate-400 text-xs text-left font-sans italic">
                  Commit this newly analyzed report to the official CivicEye log to activate engineer dispatches and task assignment.
                </div>
              ) : (
                <>
                  {/* Inspector and Manager Assignment Controls */}
                  {currentUser.role !== "engineer" && (
                    <div className="space-y-3">
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 text-left">
                        <div className="flex-1 space-y-1">
                          <label className="text-[9px] font-mono text-slate-500 block uppercase tracking-wider">ASSIGN DIVISION ENGINEER</label>
                          <select
                            id="assign-engineer-select-panel"
                            value={selectedEngEmail}
                            onChange={e => {
                              setSelectedEngEmail(e.target.value);
                              const eng = AVAILABLE_ENGINEERS.find(ae => ae.email === e.target.value);
                              if (eng) setSelectedEngName(eng.name);
                            }}
                            disabled={report.status === "completed"}
                            className="w-full px-3 py-2 text-xs bg-slate-950 border border-polish-border rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 text-slate-200"
                          >
                            <option value="" className="text-slate-500 bg-slate-950">-- Select Specialist --</option>
                            {AVAILABLE_ENGINEERS.map(ae => (
                              <option key={ae.email} value={ae.email} className="text-slate-200 bg-slate-900">
                                {ae.name} ({ae.specialty})
                              </option>
                            ))}
                          </select>
                        </div>

                        <button
                          onClick={() => {
                            if (selectedEngEmail && selectedEngName && onAssignEngineer) {
                              onAssignEngineer(report.id, selectedEngEmail, selectedEngName);
                            }
                          }}
                          disabled={!selectedEngEmail || report.status === "completed"}
                          className={`px-4 py-2 h-9 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 transition-all ${
                            !selectedEngEmail || report.status === "completed"
                              ? "bg-slate-800 border border-polish-border text-slate-500 cursor-not-allowed"
                              : "bg-emerald-400 hover:bg-emerald-300 cursor-pointer shadow-md"
                          }`}
                        >
                          Assign Task
                        </button>
                      </div>

                      {/* Display active assigned specialist if any */}
                      {report.assigned_engineer_name && (
                        <div className="p-3 bg-slate-900/60 border border-slate-800/80 rounded-xl text-xs text-left flex items-center justify-between text-slate-300">
                          <div className="flex items-center gap-2">
                            <User size={14} className="text-indigo-400" />
                            <span>Assigned: <strong className="text-slate-100">{report.assigned_engineer_name}</strong> ({report.assigned_engineer_email})</span>
                          </div>
                          {report.status === "completed" ? (
                            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
                              <CheckCircle2 size={12} />
                              RESOLVED
                            </span>
                          ) : (
                            <span className="text-[10px] text-blue-400 font-mono animate-pulse">
                              DISPATCH ACTIVE
                            </span>
                          )}
                        </div>
                      )}

                      {/* Inspector see pending claims */}
                      {report.claim_requested_by_email && !report.is_approved_by_inspector && (
                        <div className="p-3.5 bg-amber-950/30 border border-amber-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pulse text-left">
                          <div className="space-y-0.5">
                            <p className="text-xs font-bold text-amber-400 flex items-center gap-1.5 font-sans">
                              <Hammer className="w-3.5 h-3.5" />
                              Engineering Claim Pending Approval
                            </p>
                            <p className="text-[11px] text-slate-400 font-sans">
                              <strong className="text-slate-200">{report.claim_requested_by_name}</strong> requested to claim this task for <strong className="text-emerald-400">+{editedData.severity_score * 10} credits</strong>.
                            </p>
                          </div>
                          <div className="flex gap-2 shrink-0 self-end sm:self-center">
                            <button
                              onClick={() => onDeclineClaim && onDeclineClaim(report.id)}
                              className="px-3 py-1.5 bg-slate-900 border border-red-500/20 hover:bg-red-950/20 text-red-400 hover:text-red-300 rounded-lg text-[10px] font-bold uppercase transition cursor-pointer"
                            >
                              Decline
                            </button>
                            <button
                              onClick={() => onApproveClaim && onApproveClaim(report.id)}
                              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-lg text-[10px] font-extrabold uppercase transition cursor-pointer shadow-md"
                            >
                              Approve Claim
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Engineer Specific Actions: Claim, Complete */}
                  {currentUser.role === "engineer" && (
                    <div className="space-y-3">
                      {/* Task is completely unassigned */}
                      {(!report.assigned_engineer_email || report.status === "pending") && (
                        <div className="p-4 bg-slate-950/60 rounded-xl border border-polish-border space-y-3 text-left">
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-slate-200 font-sans tracking-wide">OPEN UNASSIGNED DIRECTIVE</p>
                            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                              This structural hazard is currently unassigned. Self-claim this dispatch to coordinate repairs. Upon completing this task, you will earn <strong className="text-emerald-400">+{editedData.severity_score * 10} Credits</strong>.
                            </p>
                          </div>

                          {report.claim_requested_by_email === currentUser.email ? (
                            <div className="p-3 bg-amber-950/20 border border-amber-500/20 text-amber-300 rounded-xl text-xs flex items-center gap-2 font-sans font-medium">
                              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping shrink-0" />
                              <span>Your claim request is submitted! Awaiting inspector approval.</span>
                            </div>
                          ) : (
                            <button
                              onClick={() => onClaimTask && onClaimTask(report.id)}
                              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold uppercase tracking-wider text-xs rounded-xl transition shadow-md flex items-center justify-center gap-1.5 border border-indigo-400/20 cursor-pointer"
                            >
                              <Save size={14} />
                              Request Task Claim (+{editedData.severity_score * 10} Credits)
                            </button>
                          )}
                        </div>
                      )}

                      {/* Assigned to another engineer */}
                      {report.assigned_engineer_email && report.assigned_engineer_email !== currentUser.email && (
                        <div className="p-3 bg-slate-900/40 border border-slate-800 text-slate-500 rounded-xl text-xs text-left italic">
                          This repair is locked. Currently assigned to specialist {report.assigned_engineer_name}.
                        </div>
                      )}

                      {/* Assigned to current engineer and active */}
                      {report.status === "assigned" && report.assigned_engineer_email === currentUser.email && (
                        <div className="p-4 bg-emerald-950/10 border border-emerald-500/20 rounded-xl space-y-3 text-left">
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase font-mono font-bold tracking-wide">
                              <Hammer size={14} className="animate-bounce text-emerald-400" />
                              Your Active Safety Dispatch
                            </p>
                            <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                              Remediate structural failures on site. Fill in resolving engineering notes in the comment section below, then certify resolution to complete the dispatch.
                            </p>
                          </div>

                          <button
                            onClick={() => onMarkCompleted && onMarkCompleted(report.id, engineerNotes)}
                            className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold uppercase tracking-widest text-xs rounded-xl transition shadow-lg flex items-center justify-center gap-1.5 cursor-pointer animate-pulse"
                          >
                            <Check size={14} />
                            Certify Repairs Complete &amp; Claim Credits
                          </button>
                        </div>
                      )}

                      {/* Task completed */}
                      {report.status === "completed" && (
                        <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl space-y-3.5 text-left">
                          <div className="space-y-1.5">
                            <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5 uppercase font-mono font-bold">
                              <CheckCircle2 size={14} />
                              ✓ ASSISTANT RESOLUTION COMPLETE
                            </p>
                            <p className="text-[11px] text-slate-300">
                              This defect was resolved on {report.completed_at ? new Date(report.completed_at).toLocaleDateString() : new Date().toLocaleDateString()} by {report.assigned_engineer_name}.
                            </p>
                          </div>

                          {report.assigned_engineer_email === currentUser.email && (
                            <div className="pt-2 border-t border-emerald-500/20">
                              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block mb-1.5">MUNICIPAL COMPLIANCE CONTROLS</span>
                              <button
                                onClick={handlePrint}
                                className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold uppercase tracking-wider text-[11px] rounded-xl transition shadow-md flex items-center justify-center gap-1.5 border border-indigo-400/20 cursor-pointer animate-pulse"
                              >
                                <Printer size={13} />
                                Print Completed Datasheet
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Municipal Severity Risk Rating Dashboard Panel */}
            <div className="rounded-2xl border border-polish-border bg-slate-950/45 p-6 space-y-5 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center justify-between border-b border-polish-border/40 pb-3">
                <div className="flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-slate-100 font-extrabold">Municipal Risk Assessment Scoreboard</h4>
                    <p className="text-[10px] text-slate-500">Live AI analysis matching structural notes input</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-3 py-1 rounded-full text-[10px] font-mono font-extrabold uppercase border shadow-inner ${
                    editedData.urgency_level === "Critical" ? "bg-red-950/60 text-red-400 border-red-500/30 animate-pulse" :
                    editedData.urgency_level === "High" ? "bg-amber-950/60 text-amber-400 border-amber-500/30" :
                    editedData.urgency_level === "Medium" ? "bg-indigo-950/60 text-indigo-400 border-indigo-500/30" :
                    "bg-emerald-950/60 text-emerald-400 border-emerald-500/30"
                  }`}>
                    {editedData.urgency_level} PRIORITY
                  </span>
                </div>
              </div>

              {/* Main Rating Layout: Big Gauge + Sub Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                
                {/* Visual Circle Gauge (Left) */}
                <div className="md:col-span-4 flex flex-col items-center justify-center bg-slate-950/80 rounded-xl p-4 border border-slate-850 text-center relative">
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    {/* Radial SVG background ring */}
                    <svg className="absolute w-full h-full transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className="stroke-slate-900"
                        strokeWidth="8"
                        fill="transparent"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className={`transition-all duration-1000 ${
                          editedData.severity_score >= 9 ? "stroke-red-500" :
                          editedData.severity_score >= 7 ? "stroke-amber-500" :
                          editedData.severity_score >= 4 ? "stroke-indigo-500" : "stroke-emerald-500"
                        }`}
                        strokeWidth="8"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 40}
                        strokeDashoffset={2 * Math.PI * 40 * (1 - editedData.severity_score / 10)}
                        strokeLinecap="round"
                      />
                    </svg>
                    
                    {/* Center text score */}
                    <div className="z-10 flex flex-col items-center justify-center">
                      <span className="text-3xl font-mono font-extrabold text-white tracking-tight">
                        {editedData.severity_score}
                      </span>
                      <span className="text-[8px] font-mono uppercase text-slate-500 tracking-wider">
                        Risk Scale
                      </span>
                    </div>
                  </div>
                  
                  <div className="mt-2.5">
                    <span className="text-[10px] font-mono text-slate-400 block font-bold">
                      {editedData.severity_score >= 9 ? "Hazardous Degradation" :
                       editedData.severity_score >= 7 ? "High Degradation" :
                       editedData.severity_score >= 4 ? "Moderate Damage" : "Nominal Security"}
                    </span>
                  </div>
                </div>

                {/* Technical Indicators Dashboard (Right) */}
                <div className="md:col-span-8 grid grid-cols-2 gap-3.5">
                  
                  <div className="p-3 bg-slate-900/40 border border-slate-850/60 rounded-xl space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Structural Grade</span>
                    <strong className={`text-xs font-display font-extrabold block uppercase ${
                      editedData.severity_score >= 9 ? "text-red-400" :
                      editedData.severity_score >= 7 ? "text-amber-400" :
                      editedData.severity_score >= 4 ? "text-indigo-400" : "text-emerald-400"
                    }`}>
                      {editedData.severity_score >= 9 ? "Grade E (Extreme Critical)" :
                       editedData.severity_score >= 7 ? "Grade D (High Fatigue)" :
                       editedData.severity_score >= 4 ? "Grade C (Moderate Strain)" : "Grade A/B (Highly Stable)"}
                    </strong>
                  </div>

                  <div className="p-3 bg-slate-900/40 border border-slate-850/60 rounded-xl space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Fail Probability</span>
                    <strong className="text-xs font-mono font-bold text-slate-200 block">
                      {editedData.severity_score >= 9 ? "91% - 98% Probability" :
                       editedData.severity_score >= 7 ? "74% - 90% Probability" :
                       editedData.severity_score >= 4 ? "35% - 73% Probability" : "< 15% Minimal Risk"}
                    </strong>
                  </div>

                  <div className="p-3 bg-slate-900/40 border border-slate-850/60 rounded-xl space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Dispatch Command</span>
                    <strong className="text-xs font-mono text-slate-300 block uppercase">
                      {editedData.severity_score >= 9 ? "🚨 EMERGENCY DISPATCH" :
                       editedData.severity_score >= 7 ? "⚡ EXPEDITED DISPATCH (72H)" :
                       editedData.severity_score >= 4 ? "🔧 ROUTINE MAINTENANCE" : "✓ ANNUAL WATCHLIST"}
                    </strong>
                  </div>

                  <div className="p-3 bg-slate-900/40 border border-slate-850/60 rounded-xl space-y-1">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Repair Rewards</span>
                    <strong className="text-xs font-mono text-emerald-400 block font-extrabold">
                      +{editedData.severity_score * 10} CREDITS AWARDED
                    </strong>
                  </div>

                </div>

              </div>

              {/* Linear Segmented Bar (Bottom footer of the scoreboard) */}
              <div className="space-y-1.5 pt-1">
                <div className="flex gap-1 h-2.5 w-full">
                  {Array.from({ length: 10 }).map((_, index) => {
                    const step = index + 1;
                    const isActive = step <= editedData.severity_score;
                    let colorClass = "bg-slate-900/80 border border-slate-800/30";
                    if (isActive) {
                      if (editedData.severity_score >= 9) colorClass = "bg-red-500 shadow-xs shadow-red-500/20";
                      else if (editedData.severity_score >= 7) colorClass = "bg-amber-500 shadow-xs shadow-amber-500/20";
                      else if (editedData.severity_score >= 4) colorClass = "bg-indigo-500 shadow-xs shadow-indigo-500/20";
                      else colorClass = "bg-emerald-500 shadow-xs shadow-emerald-500/20";
                    }
                    return (
                      <div 
                        key={index} 
                        className={`flex-1 rounded-sm transition-all duration-300 ${colorClass}`}
                      />
                    );
                  })}
                </div>
                <div className="flex justify-between text-[8px] font-mono text-slate-500 uppercase tracking-wider">
                  <span>1 (Low Hazard)</span>
                  <span>5 (Muncipal Dispatch Line)</span>
                  <span>10 (Structural Failure imminent)</span>
                </div>
              </div>

            </div>

            {/* Core Fields */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Asset ID */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Asset ID / Name</label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={editedData.asset_id}
                      onChange={e => handleFieldChange("asset_id", e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-slate-950/50 border border-polish-border text-slate-100 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                    />
                  ) : (
                    <div className="flex items-center gap-2 px-3 py-2 bg-slate-950/20 border border-polish-border rounded-lg text-sm text-polish-text-primary font-medium">
                      {getAssetIcon(editedData.asset_type)}
                      <span>{editedData.asset_id}</span>
                    </div>
                  )}
                </div>

                {/* Asset Type */}
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Asset Type</label>
                  {isEditing ? (
                    <select
                      value={editedData.asset_type}
                      onChange={e => handleFieldChange("asset_type", e.target.value)}
                      className="w-full px-3 py-1.5 text-sm bg-slate-950/50 border border-polish-border text-slate-100 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                    >
                      <option value="bridge" className="bg-slate-900 text-slate-100">bridge</option>
                      <option value="highway overpass" className="bg-slate-900 text-slate-100">highway overpass</option>
                      <option value="public building" className="bg-slate-900 text-slate-100">public building</option>
                      <option value="unspecified" className="bg-slate-900 text-slate-100">unspecified</option>
                    </select>
                  ) : (
                    <div className="px-3 py-2 bg-slate-950/20 border border-polish-border rounded-lg text-sm text-polish-text-primary capitalize font-medium">
                      {editedData.asset_type}
                    </div>
                  )}
                </div>
              </div>

              {/* Defect Type */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Primary Defect Type</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedData.defect_type}
                    onChange={e => handleFieldChange("defect_type", e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-slate-950/50 border border-polish-border text-slate-100 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                ) : (
                  <div className="px-3 py-2 bg-slate-950/20 border border-polish-border rounded-lg text-sm text-polish-text-primary font-bold font-display">
                    {editedData.defect_type}
                  </div>
                )}
              </div>

              {/* Defect Description */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Engineering Defect Summary</label>
                {isEditing ? (
                  <textarea
                    rows={2}
                    value={editedData.defect_description}
                    onChange={e => handleFieldChange("defect_description", e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-slate-950/50 border border-polish-border text-slate-100 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                ) : (
                  <div className="px-4 py-3 bg-slate-950/20 border border-polish-border rounded-lg text-sm text-slate-300 leading-relaxed font-sans">
                    {editedData.defect_description}
                  </div>
                )}
              </div>

              {/* Recommended Action */}
              <div className="space-y-1.5">
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Recommended Next Action</label>
                {isEditing ? (
                  <input
                    type="text"
                    value={editedData.recommended_action}
                    onChange={e => handleFieldChange("recommended_action", e.target.value)}
                    className="w-full px-3 py-1.5 text-sm bg-slate-950/50 border border-polish-border text-slate-100 rounded-lg focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-mono"
                  />
                ) : (
                  <div className="px-4 py-3 bg-emerald-950/20 border border-emerald-500/20 rounded-lg text-sm text-emerald-400 font-medium">
                    {editedData.recommended_action}
                  </div>
                )}
              </div>

              {/* Custom Engineer Notes */}
              <div className="space-y-1.5 pt-2">
                <label className="text-xs font-mono text-slate-400 uppercase tracking-wider">Add Field Engineer Notes (Optional)</label>
                <textarea
                  rows={2}
                  value={engineerNotes}
                  onChange={e => setEngineerNotes(e.target.value)}
                  placeholder="e.g. Weather conditions, site accessibility details, administrative approvals, or routing info..."
                  className="w-full px-4 py-2.5 text-sm bg-slate-950/50 border border-polish-border text-slate-100 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 placeholder-slate-600 transition-all font-sans"
                />
              </div>
            </div>

            {/* Verification Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-polish-border text-xs text-slate-500 font-mono">
              <span className="flex items-center gap-1.5">
                Confidence Level: 
                <span className={`font-bold ${
                  editedData.confidence === "High" ? "text-emerald-400" :
                  editedData.confidence === "Medium" ? "text-amber-400" : "text-red-400"
                }`}>{editedData.confidence}</span>
              </span>
              <span className="flex items-center gap-1.5">
                Source Engine: 
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold font-mono uppercase border shadow-sm ${
                  source && source.toLowerCase().includes("gemma")
                    ? "bg-indigo-950/75 text-indigo-350 border-indigo-500/40 font-extrabold animate-pulse"
                    : "bg-slate-900 text-slate-400 border-slate-800"
                }`}>
                  {source && source.toLowerCase().includes("gemma") && <Zap className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />}
                  {source || "gemma-4-27b-it"}
                </span>
              </span>
            </div>
          </>
        ) : (
          /* JSON Schema Output View */
          <div className="relative h-full flex flex-col">
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs font-mono text-slate-500">OUTPUT_SCHEMA compliance verification</span>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1.5 px-3 py-1 bg-slate-900 border border-polish-border hover:border-slate-800 rounded-lg text-xs font-mono text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                {copied ? "Copied" : "Copy JSON"}
              </button>
            </div>
            <pre className="flex-1 bg-slate-950 text-emerald-400 p-5 rounded-xl font-mono text-xs overflow-auto leading-relaxed border border-polish-border shadow-inner">
              <code>{JSON.stringify(editedData, null, 2)}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="bg-slate-950/40 border-t border-polish-border px-6 py-4 flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        
        {/* Toggle Edit and Print Fields */}
        <div className="flex items-center gap-2">
          {activeTab === "visual" && (
            <>
              <button
                onClick={() => setIsEditing(!isEditing)}
                className={`px-4 py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                  isEditing 
                    ? "bg-[#1f293d] border-slate-700 text-white hover:bg-slate-800" 
                    : "bg-slate-900 border-polish-border hover:border-slate-800 text-slate-300 hover:text-slate-100 shadow-sm"
                }`}
              >
                {isEditing ? "Decline Edits" : "Refine Extraction"}
              </button>

              {((currentUser.role !== "engineer") || (report?.status === "completed")) && (
                <button
                  onClick={handlePrint}
                  className="px-4 py-2 rounded-xl text-xs font-medium bg-slate-900 border border-polish-border hover:border-slate-800 text-slate-300 hover:text-slate-100 shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Printer size={13} />
                  Print Municipal PDF
                </button>
              )}
            </>
          )}
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 sm:flex-initial px-5 py-2 border border-polish-border hover:bg-red-950/30 hover:border-red-500/20 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 transition cursor-pointer"
          >
            Discard
          </button>
          <button
            onClick={() => onSave(editedData, engineerNotes)}
            className="flex-1 sm:flex-initial flex items-center justify-center gap-2 px-6 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold uppercase tracking-wider rounded-xl text-xs shadow-md transition cursor-pointer border border-emerald-400/20"
          >
            <Save className="w-4 h-4 text-white" />
            Commit to Log
          </button>
        </div>
      </div>
    </div>
  );
};
