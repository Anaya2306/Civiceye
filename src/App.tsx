import React, { useState, useEffect } from "react";
import { ReportRecord, ExtractionData } from "./types";
import { PRELOADED_SAMPLES, INITIAL_REPORTS } from "./data";
import { MetricCards } from "./components/MetricCards";
import { ReportDetails } from "./components/ReportDetails";
import { ReportHistory } from "./components/ReportHistory";
import { Auth, LoggedInUser } from "./components/Auth";
import { AlertTerminal, AlertLog } from "./components/AlertTerminal";
import { DiagnosticPipeline } from "./components/DiagnosticPipeline";
import { ManagementDashboard } from "./components/ManagementDashboard";
import { 
  Compass, 
  Sparkles, 
  ShieldAlert, 
  AlertTriangle,
  CheckCircle2,
  FileText,
  Activity,
  Plus,
  HelpCircle,
  Undo2,
  Cpu,
  LogOut,
  User,
  ShieldCheck,
  Hammer,
  Bell,
  Mail,
  PhoneCall,
  UserCheck,
  Info,
  Radio,
  Send
} from "lucide-react";

// Helper to find/assign an engineer based on asset type
function getAssignedEngineer(assetType: string) {
  const type = assetType.toLowerCase();
  if (type.includes("bridge")) {
    return {
      name: "Dr. Sarah Chen",
      email: "sarah.chen@civiceye.gov",
      phone: "+1 (555) 333-8822",
      specialty: "Structural Bridge Dynamics"
    };
  } else if (type.includes("overpass") || type.includes("highway")) {
    return {
      name: "Elena Rostova",
      email: "elena.rostova@civiceye.gov",
      phone: "+1 (555) 211-5050",
      specialty: "Highway Infrastructure Division"
    };
  } else if (type.includes("building") || type.includes("hall") || type.includes("library") || type.includes("basement")) {
    return {
      name: "Marcus Vance",
      email: "marcus.vance@civiceye.gov",
      phone: "+1 (555) 545-9898",
      specialty: "Public Safety Integrity Architect"
    };
  } else {
    return {
      name: "Marcus Vance",
      email: "marcus.vance@civiceye.gov",
      phone: "+1 (555) 545-9898",
      specialty: "Public Safety Integrity Architect"
    };
  }
}

// Helper to generate a standardized alert log
function createAlert(
  reportId: string, 
  assetId: string, 
  severity: number, 
  defectType: string, 
  recAction: string, 
  assetType: string,
  timestamp?: string
): AlertLog {
  const eng = getAssignedEngineer(assetType);
  const code = reportId.split("-").pop() || "999";
  
  const emailSubject = `[CRITICAL REPAIR DISPATCH] EMERGENCY ALERT: Asset ${assetId} (Severity ${severity}/10)`;
  const emailBody = `ATTENTION SENIOR ENGINEER ${eng.name.toUpperCase()}:

A critical risk rating of ${severity}/10 has been parsed on Asset: "${assetId}".
Under safety protocol integrity-code CE-109, you have been assigned this task for repairs.

FIELD DETAILS:
------------------
- Assessment Log ID: ${reportId}
- Structure Location: ${assetId}
- Primary Defect: ${defectType}
- Urgency Level: ${severity >= 9 ? "CRITICAL" : "HIGH"}
- Maintenance Directive: ${recAction}

Please mobilize appropriate repair tools and update field notes in the CivicEye assessment registry.

CIVICEYE AUTOMATED SAFETY PROPAGATION SYSTEM`;

  const callTranscript = `Attention Senior Engineer ${eng.name}. This is an automated structural dispatch from CivicEye. Asset ${assetId} has exceeded safety thresholds with a severity score of ${severity} out of ten. Repairs have been assigned to your specialty. Action directive is: ${recAction}. An official email brief has been dispatched to ${eng.email}. Goodbye.`;

  return {
    id: `ALRT-DS-${Math.floor(1000 + Math.random() * 9000)}`,
    reportId,
    assetId,
    severity,
    defectType,
    timestamp: timestamp || new Date().toISOString(),
    engineerName: eng.name,
    engineerEmail: eng.email,
    engineerPhone: eng.phone,
    emailSubject,
    emailBody,
    callTranscript,
    status: "dispatched"
  };
}

export default function App() {
  // User Authentication State
  const [currentUser, setCurrentUser] = useState<LoggedInUser | null>(() => {
    const saved = localStorage.getItem("civiceye_user");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Default auto-login to Field Inspector to bypass the login page on mobile/web!
    return {
      id: "U-101",
      name: "Field Inspector",
      email: "inspector@civiceye.gov",
      role: "inspector",
      phone: "+1 (555) 432-8821"
    };
  });

  const getEngineerCredits = () => {
    if (!currentUser || currentUser.role !== "engineer") return 0;
    const key = `civiceye_credits_${currentUser.email}`;
    const saved = localStorage.getItem(key);
    return saved ? Number(saved) : 100; // start with a nice 100 base
  };

  // Main Reports Log State
  const [reports, setReports] = useState<ReportRecord[]>(() => {
    const saved = localStorage.getItem("civiceye_reports");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved reports", e);
      }
    }
    return INITIAL_REPORTS;
  });

  // Automated Dispatch Logs State
  const [alerts, setAlerts] = useState<AlertLog[]>(() => {
    const saved = localStorage.getItem("civiceye_alerts");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    
    // Seed initial alerts from the default reports that are above score 5
    const initialAlerts: AlertLog[] = [];
    INITIAL_REPORTS.forEach(r => {
      if (r.extraction.severity_score > 5) {
        initialAlerts.push(
          createAlert(
            r.id, 
            r.extraction.asset_id, 
            r.extraction.severity_score, 
            r.extraction.defect_type, 
            r.extraction.recommended_action, 
            r.extraction.asset_type,
            r.timestamp
          )
        );
      }
    });
    return initialAlerts;
  });

  const [inputText, setInputText] = useState("");
  const [chatMessages, setChatMessages] = useState<{
    sender: "user" | "bot";
    text: string;
    rating?: number;
    defectType?: string;
    reportId?: string;
  }[]>(() => [
    {
      sender: "bot" as const,
      text: "Welcome to CivicEye Copilot Chat, fully powered by Gemma 4 (gemma-4-27b-it)! I am your AI structural risk-assessment assistant. Paste or type any structural query, field inspection observation, or coordinate log below to assess structural safety, retrieve instant risk-assessment ratings, and trigger telemetry alerts."
    }
  ]);
  const [analyzing, setAnalyzing] = useState(false);
  const [showPipelineAnimation, setShowPipelineAnimation] = useState(false);
  const [pendingAnalysisResult, setPendingAnalysisResult] = useState<{ data: ExtractionData; source: string } | null>(null);
  const [managementViewMode, setManagementViewMode] = useState<"analytics" | "workspace">("analytics");
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  
  // Real-time toast state for critical triggers
  const [activeToast, setActiveToast] = useState<{
    id: string;
    assetId: string;
    severity: number;
    engineerName: string;
    engineerPhone: string;
    defectType: string;
  } | null>(null);

  // States to represent active view
  const [activeAnalysis, setActiveAnalysis] = useState<ExtractionData | null>(null);
  const [activeSource, setActiveSource] = useState<string>("");
  const [selectedReport, setSelectedReport] = useState<ReportRecord | null>(null);
  const [filterUrgency, setFilterUrgency] = useState<string | null>(null);
  const [showMyAssignmentsOnly, setShowMyAssignmentsOnly] = useState(false);

  // Sync session and reports to local storage
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem("civiceye_user", JSON.stringify(currentUser));
    } else {
      localStorage.removeItem("civiceye_user");
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem("civiceye_reports", JSON.stringify(reports));
  }, [reports]);

  useEffect(() => {
    localStorage.setItem("civiceye_alerts", JSON.stringify(alerts));
  }, [alerts]);

  // Set default filter for engineers to show their assignments only
  useEffect(() => {
    if (currentUser?.role === "engineer") {
      setShowMyAssignmentsOnly(true);
    } else {
      setShowMyAssignmentsOnly(false);
    }
  }, [currentUser]);

  // Auto dismiss critical toast after 10s
  useEffect(() => {
    if (activeToast) {
      const timer = setTimeout(() => {
        setActiveToast(null);
      }, 10000);
      return () => clearTimeout(timer);
    }
  }, [activeToast]);

  // Handle note analysis request
  const handleAnalyze = async (textToAnalyze = inputText) => {
    if (!textToAnalyze.trim()) {
      setError("Please write or paste an inspection note to analyze.");
      return;
    }

    setAnalyzing(true);
    setShowPipelineAnimation(true); // Trigger 7-step telemetry pipeline animation!
    setError(null);
    setSelectedReport(null); // Clear selected record while analyzing

    // Add user's query/field note to the chat stream
    setChatMessages(prev => [...prev, { sender: "user" as const, text: textToAnalyze }]);

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ note: textToAnalyze })
      });

      const result = await response.json();

      if (response.ok && result.success) {
        setPendingAnalysisResult({ data: result.data, source: result.source });
      } else {
        setError(result.error || "Analysis failed. Please try again.");
        setShowPipelineAnimation(false);
        setAnalyzing(false);
      }
    } catch (err) {
      console.error(err);
      setError("Failed to communicate with CivicEye assessment server.");
      setShowPipelineAnimation(false);
      setAnalyzing(false);
    }
  };

  const handlePipelineComplete = () => {
    if (pendingAnalysisResult) {
      setActiveAnalysis(pendingAnalysisResult.data);
      setActiveSource(pendingAnalysisResult.source);
      
      const rating = pendingAnalysisResult.data.severity_score;
      const defect = pendingAnalysisResult.data.defect_type;
      const asset = pendingAnalysisResult.data.asset_id;

      // Add AI Response with Rating & Defect Type to the chat stream
      setChatMessages(prev => [
        ...prev,
        {
          sender: "bot" as const,
          text: `🚨 ASSESSMENT COPILOT RESPONSE: Extracted assessment for "${asset}". Detected Primary Defect: "${defect}" with an Assessment Severity Rating of ${rating}/10 (${pendingAnalysisResult.data.urgency_level} Urgency).`,
          rating,
          defectType: defect
        }
      ]);

      setInputText(""); // Clear input on successful extraction
      setSuccessMsg("Analysis complete! Review the extracted structural telemetry below.");
      setTimeout(() => setSuccessMsg(null), 4000);

      // Smooth scroll to results panel so mobile users see the rating details instantly
      setTimeout(() => {
        const panel = document.getElementById("assessment-results-panel");
        if (panel) {
          panel.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 200);
    }
    setShowPipelineAnimation(false);
    setAnalyzing(false);
    setPendingAnalysisResult(null);
  };

  // Commit verified report to log
  const handleSaveReport = (dataToSave: ExtractionData, engineerNotes: string) => {
    const reportId = selectedReport ? selectedReport.id : `REP-${new Date().getFullYear()}-${String(Math.floor(100 + Math.random() * 900))}`;
    
    const newRecord: ReportRecord = {
      id: reportId,
      timestamp: selectedReport ? selectedReport.timestamp : new Date().toISOString(),
      raw_note: selectedReport ? selectedReport.raw_note : inputText || activeAnalysis?.defect_description || "",
      extraction: dataToSave,
      source: activeSource || "manual-override",
      engineer_notes: engineerNotes || undefined
    };

    let updatedReports = [...reports];

    if (selectedReport) {
      // Edit mode: replace existing report in place
      updatedReports = reports.map(r => r.id === selectedReport.id ? newRecord : r);
      setReports(updatedReports);
      setSelectedReport(null);
      setSuccessMsg("Log record updated successfully.");
    } else {
      // Add new record
      updatedReports = [newRecord, ...reports];
      setReports(updatedReports);
      setActiveAnalysis(null);
      setSuccessMsg("Assessment successfully added to the engineering log database.");
    }

    // Check if task is above rating of 5 to trigger alerts (notification, email, and automated call)
    if (dataToSave.severity_score > 5) {
      const assignedEng = getAssignedEngineer(dataToSave.asset_type);
      
      // Check if alert already exists for this report
      const alertExists = alerts.some(a => a.reportId === reportId);
      if (!alertExists) {
        const newAlert = createAlert(
          reportId, 
          dataToSave.asset_id, 
          dataToSave.severity_score, 
          dataToSave.defect_type, 
          dataToSave.recommended_action, 
          dataToSave.asset_type
        );
        
        // Add to alert outbox
        setAlerts(prev => [newAlert, ...prev]);

        // Trigger real-time visual popup toast on screen
        setActiveToast({
          id: newAlert.id,
          assetId: dataToSave.asset_id,
          severity: dataToSave.severity_score,
          engineerName: assignedEng.name,
          engineerPhone: assignedEng.phone,
          defectType: dataToSave.defect_type
        });
      }
    }

    setTimeout(() => setSuccessMsg(null), 3500);
  };

  // Engineer claims an unassigned task
  const handleClaimTask = (reportId: string) => {
    if (!currentUser) return;
    
    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          claim_requested_by_email: currentUser.email,
          claim_requested_by_name: currentUser.name,
        };
      }
      return r;
    });

    setReports(updatedReports);
    
    // Update active selections
    const updatedReport = updatedReports.find(r => r.id === reportId);
    if (updatedReport) {
      if (selectedReport?.id === reportId) setSelectedReport(updatedReport);
      if (activeAnalysis?.asset_id === updatedReport.extraction.asset_id) setActiveAnalysis(updatedReport.extraction);
    }

    setSuccessMsg(`Claim request for task ${reportId} submitted to inspectors for verification.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Inspector approves engineer's claim request
  const handleApproveClaim = (reportId: string) => {
    const updatedReports = reports.map(r => {
      if (r.id === reportId && r.claim_requested_by_email) {
        return {
          ...r,
          assigned_engineer_email: r.claim_requested_by_email,
          assigned_engineer_name: r.claim_requested_by_name,
          status: "assigned" as const,
          is_approved_by_inspector: true,
          claim_requested_by_email: undefined,
          claim_requested_by_name: undefined
        };
      }
      return r;
    });

    setReports(updatedReports);

    const updatedReport = updatedReports.find(r => r.id === reportId);
    if (updatedReport) {
      if (selectedReport?.id === reportId) setSelectedReport(updatedReport);
    }

    setSuccessMsg(`Engineering claim for task ${reportId} has been approved.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Inspector declines engineer's claim request
  const handleDeclineClaim = (reportId: string) => {
    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          claim_requested_by_email: undefined,
          claim_requested_by_name: undefined,
          is_approved_by_inspector: false
        };
      }
      return r;
    });

    setReports(updatedReports);

    const updatedReport = updatedReports.find(r => r.id === reportId);
    if (updatedReport) {
      if (selectedReport?.id === reportId) setSelectedReport(updatedReport);
    }

    setSuccessMsg(`Claim request for task ${reportId} has been declined.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Engineer completes their assigned task & earns credits
  const handleMarkCompleted = (reportId: string, notes: string) => {
    if (!currentUser) return;

    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        const sev = r.extraction.severity_score || 5;
        const credits = sev * 10;
        return {
          ...r,
          engineer_notes: notes || r.engineer_notes,
          status: "completed" as const,
          completed_at: new Date().toISOString(),
          credits_awarded: credits
        };
      }
      return r;
    });

    setReports(updatedReports);

    const updatedReport = updatedReports.find(r => r.id === reportId);
    if (updatedReport) {
      if (selectedReport?.id === reportId) setSelectedReport(updatedReport);
    }

    // Award credits to persistent local storage for this email
    const key = `civiceye_credits_${currentUser.email}`;
    const savedExtra = localStorage.getItem(key);
    const extra = savedExtra ? Number(savedExtra) : 100;
    const addedCredits = (updatedReport?.extraction.severity_score || 5) * 10;
    localStorage.setItem(key, String(extra + addedCredits));

    setSuccessMsg(`Congratulations! Task marked done. You have earned +${addedCredits} credits.`);
    setTimeout(() => setSuccessMsg(null), 4000);
  };

  // Inspector assigns task to engineer
  const handleAssignEngineer = (reportId: string, engineerEmail: string, engineerName: string) => {
    const updatedReports = reports.map(r => {
      if (r.id === reportId) {
        return {
          ...r,
          assigned_engineer_email: engineerEmail,
          assigned_engineer_name: engineerName,
          status: "assigned" as const,
          is_approved_by_inspector: true
        };
      }
      return r;
    });

    setReports(updatedReports);

    const updatedReport = updatedReports.find(r => r.id === reportId);
    if (updatedReport) {
      if (selectedReport?.id === reportId) setSelectedReport(updatedReport);
    }

    setSuccessMsg(`Task ${reportId} assigned to specialist ${engineerName}.`);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  // Delete a report
  const handleDeleteReport = (id: string) => {
    if (confirm("Are you sure you want to delete this assessment record? This action is irreversible.")) {
      setReports(prev => prev.filter(r => r.id !== id));
      if (selectedReport?.id === id) {
        setSelectedReport(null);
      }
      setSuccessMsg("Assessment deleted.");
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  // View historical report details
  const handleSelectReport = (report: ReportRecord) => {
    setSelectedReport(report);
    setActiveAnalysis(null); // Hide active analysis view
    setError(null);
  };

  // Pre-load quick note text
  const injectSample = (text: string) => {
    setInputText(text);
    setError(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleAnalyze();
    }
  };

  // Reset demo state back to default reports
  const handleResetDatabase = () => {
    if (confirm("Reset database back to standard sample reports? Custom records will be cleared.")) {
      setReports(INITIAL_REPORTS);
      setSelectedReport(null);
      setActiveAnalysis(null);
      
      // Reset alerts from initial reports > 5
      const initialAlerts: AlertLog[] = [];
      INITIAL_REPORTS.forEach(r => {
        if (r.extraction.severity_score > 5) {
          initialAlerts.push(
            createAlert(
              r.id, 
              r.extraction.asset_id, 
              r.extraction.severity_score, 
              r.extraction.defect_type, 
              r.extraction.recommended_action, 
              r.extraction.asset_type,
              r.timestamp
            )
          );
        }
      });
      setAlerts(initialAlerts);
      
      setSuccessMsg("Database reset to original sample state.");
      setTimeout(() => setSuccessMsg(null), 3000);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("civiceye_user");
    setCurrentUser(null);
    setSelectedReport(null);
    setActiveAnalysis(null);
  };

  // Quick Switcher for Testing Clearance Levels (maintaining user's dynamic name)
  const handleQuickRoleSwitch = (roleType: "inspector" | "engineer" | "management") => {
    if (currentUser) {
      setCurrentUser({
        ...currentUser,
        role: roleType,
        specialty: roleType === "engineer" ? "Structural Bridge Specialist" : undefined
      });
    } else {
      setCurrentUser({
        id: "U-999",
        name: roleType === "inspector" ? "Field Inspector" : roleType === "engineer" ? "Senior Engineer" : "Infrastructure Manager",
        email: `${roleType}@civiceye.gov`,
        role: roleType,
        phone: "+1 (555) 999-9999",
        specialty: roleType === "engineer" ? "Structural Bridge Specialist" : undefined
      });
    }
  };

  // Determine which reports to show based on Role Filters
  const getFilteredReports = () => {
    let list = reports;
    
    if (currentUser?.role === "engineer" && showMyAssignmentsOnly) {
      list = reports.filter(r => {
        const eng = getAssignedEngineer(r.extraction.asset_type);
        return eng.email === currentUser.email;
      });
    }

    return list;
  };

  const displayedReports = getFilteredReports();

  // If not logged in, render the login page!
  if (!currentUser) {
    return <Auth onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="min-h-screen bg-polish-bg flex flex-col font-sans text-polish-text-secondary relative">
      
      {/* Floating In-App Real-time Dispatch Toast */}
      {activeToast && (
        <div className="fixed top-20 right-4 z-50 max-w-sm w-full bg-slate-900 text-white rounded-2xl shadow-2xl border border-red-500/40 p-4 animate-shake overflow-hidden">
          <div className="absolute top-0 left-0 w-1.5 h-full bg-red-500" />
          <div className="space-y-3">
            <div className="flex justify-between items-start">
              <span className="text-[10px] bg-red-500/20 text-red-400 font-mono font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1">
                <Radio size={10} className="animate-pulse" />
                Safety Threshold Triggered
              </span>
              <button 
                onClick={() => setActiveToast(null)}
                className="text-slate-400 hover:text-white font-mono text-xs cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div>
              <h5 className="font-display font-bold text-xs text-slate-100">
                CRITICAL DISPATCH COMPLETED
              </h5>
              <p className="text-[11px] text-slate-400 font-mono mt-0.5">
                Asset ID: {activeToast.assetId} (Score: {activeToast.severity}/10)
              </p>
            </div>

            <div className="p-2 bg-slate-850 rounded-lg space-y-1 text-[10px] font-mono border border-slate-800">
              <div className="flex items-center gap-1 text-sky-400">
                <CheckCircle2 size={10} />
                <span>Urgent Push Notification Sent</span>
              </div>
              <div className="flex items-center gap-1 text-blue-400">
                <CheckCircle2 size={10} />
                <span>SMTP email routed to: {activeToast.engineerName}</span>
              </div>
              <div className="flex items-center gap-1 text-purple-400">
                <CheckCircle2 size={10} />
                <span>Automated dialout call placed to: {activeToast.engineerPhone}</span>
              </div>
            </div>

            <p className="text-[10px] text-red-400 italic">
              Robocall voice synthesis initialized. Dial out logs appended below.
            </p>
          </div>
        </div>
      )}

      {/* Upper Blueprint Header Bar */}
      <header className="bg-slate-950 border-b border-polish-border/40 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg text-emerald-400 flex items-center justify-center shadow-xs">
              <Compass className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-slate-100 flex items-center gap-1.5">
                CIVIC<span className="text-emerald-400 font-extrabold">EYE</span>
              </span>
              <p className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">
                Structural Risk-Assessment Portal <span className="text-[9px] font-mono ml-1 text-slate-500">v2.4.0_PORTAL</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            
            {/* Logged in User Profile Info */}
            <div className="flex items-center gap-2.5 px-3 py-1.5 bg-slate-900 border border-polish-border/60 rounded-xl">
              <div className="p-1.5 bg-slate-950 border border-slate-800 text-emerald-400 rounded-lg shrink-0">
                {currentUser.role === "inspector" && <User size={13} className="text-indigo-400" />}
                {currentUser.role === "engineer" && <Hammer size={13} className="text-emerald-400" />}
                {currentUser.role === "management" && <ShieldCheck size={13} className="text-amber-400" />}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-xs font-bold text-slate-200 leading-tight">{currentUser.name}</p>
                <p className="text-[9px] font-mono text-slate-400 uppercase leading-none mt-0.5 tracking-wider">
                  {currentUser.role}
                </p>
              </div>
              
              <button
                onClick={handleLogout}
                className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/20 rounded-lg transition-colors cursor-pointer"
                title="Log Out Terminal"
              >
                <LogOut size={13} />
              </button>
            </div>

            {currentUser.role === "management" && (
              <button
                onClick={handleResetDatabase}
                className="hidden sm:block px-3 py-1.5 text-xs border border-polish-border/60 hover:border-slate-500 hover:bg-slate-900 rounded-xl text-slate-400 hover:text-slate-100 transition font-mono cursor-pointer"
              >
                Reset Db
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Role-adaptive Quick Assistance Bar */}
      <div className="bg-slate-950 py-2.5 text-white text-xs font-medium border-b border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <span className="font-mono text-[10px] tracking-wide uppercase">
              Current Clearance: <strong className={
                currentUser.role === "engineer" ? "text-emerald-400" :
                currentUser.role === "management" ? "text-amber-400" : "text-indigo-400"
              }>{currentUser.role.toUpperCase()}</strong>
            </span>
            <span className="text-slate-700 hidden md:inline">|</span>
            <span className="text-[11px] hidden md:inline text-slate-400">
              {currentUser.role === "inspector" && "You can write, test, and extract raw field report data via our AI-Model."}
              {currentUser.role === "engineer" && (
                <span className="flex items-center gap-1.5">
                  <span>Filtered to dispatches matching your specialty. Accumulated rewards:</span>
                  <strong className="text-emerald-400 font-mono font-extrabold bg-emerald-950/50 border border-emerald-500/30 px-2 py-0.5 rounded-sm">
                    {getEngineerCredits()} CREDITS
                  </strong>
                </span>
              )}
              {currentUser.role === "management" && "Complete clearance. Access to all telemetry metrics and dispatcher voice lines."}
            </span>
          </div>


        </div>
      </div>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 flex flex-col gap-6 w-full">
        
        {/* Alerts & Messages */}
        {error && (
          <div className="p-4 bg-red-950/20 border-l-4 border-red-500 rounded-xl text-xs text-red-200 flex justify-between items-center shadow-md border border-red-500/10">
            <div className="flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              <span>{error}</span>
            </div>
            <button onClick={() => setError(null)} className="text-xs font-mono font-bold hover:underline text-red-400 cursor-pointer">Dismiss</button>
          </div>
        )}

        {successMsg && (
          <div className="p-4 bg-emerald-950/20 border-l-4 border-emerald-500 rounded-xl text-xs text-emerald-200 flex items-center gap-2 shadow-md border border-emerald-500/10">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Bento Metrics Bar (Only fully useful for management and inspector, but visible with helpful labels) */}
        <MetricCards 
          reports={reports} 
          onFilterUrgency={setFilterUrgency} 
          selectedUrgency={filterUrgency} 
        />

        {/* Management Clearance View Switcher Tab bar */}
        {currentUser.role === "management" && (
          <div className="flex bg-slate-950/60 p-1 rounded-2xl border border-polish-border/60 max-w-sm shrink-0 self-start select-none">
            <button
              onClick={() => setManagementViewMode("analytics")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                managementViewMode === "analytics"
                  ? "bg-amber-500 text-slate-950 shadow-md font-extrabold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Activity size={14} />
              Command Center
            </button>
            <button
              onClick={() => setManagementViewMode("workspace")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-xs font-bold transition-all duration-150 cursor-pointer ${
                managementViewMode === "workspace"
                  ? "bg-amber-500 text-slate-950 shadow-md font-extrabold"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Compass size={14} />
              Field Workspace
            </button>
          </div>
        )}

        {/* Dashboard Panels Layout */}
        {currentUser.role === "management" && managementViewMode === "analytics" ? (
          <ManagementDashboard 
            reports={reports}
            onDeleteReport={handleDeleteReport}
            onSelectReport={handleSelectReport}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Left Column: Note entry & Report History */}
            <div className="lg:col-span-5 flex flex-col gap-6">
              
              {/* CivicEye Copilot AI Chat & Assessment Terminal */}
              <div className={`bg-polish-card border border-polish-border rounded-2xl shadow-xl p-5 flex flex-col gap-4 relative overflow-hidden transition-all duration-200 ${
                currentUser.role !== "inspector" ? "opacity-95 hover:opacity-100" : ""
              }`}>
                
                {currentUser.role !== "inspector" && (
                  <div className="absolute top-0 left-0 right-0 bg-amber-500/10 border-b border-amber-500/20 text-amber-300 px-4 py-1.5 flex items-center gap-1.5 text-[10px] font-semibold z-10">
                    <Info size={12} className="text-amber-400 shrink-0" />
                    <span>Inspector clearance recommended, but feel free to chat with the AI as {currentUser.role}!</span>
                  </div>
                )}

                <div className="flex items-center justify-between pt-3">
                  <h3 className="font-display font-bold text-sm text-slate-100 flex items-center gap-2">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                    </span>
                    <span>CivicEye AI Chat Copilot</span>
                  </h3>
                  <span className="text-[10px] font-mono bg-slate-900 border border-polish-border/60 text-slate-400 px-2.5 py-0.5 rounded-full">COPILOT_ONLINE</span>
                </div>

                {/* Simulated Conversational Chat Screen */}
                <div className="flex-1 bg-slate-950/60 rounded-xl p-3 border border-polish-border/40 h-48 overflow-y-auto space-y-3 font-sans text-xs scrollbar-thin">
                  {chatMessages.map((msg, idx) => (
                    <div 
                      key={idx}
                      className={`flex flex-col max-w-[85%] ${
                        msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                      }`}
                    >
                      <span className="text-[9px] font-mono text-slate-500 mb-0.5 uppercase tracking-wide">
                        {msg.sender === "user" ? "Inspector" : "CivicEye AI"}
                      </span>
                      <div 
                        className={`p-3 rounded-2xl leading-relaxed whitespace-pre-line shadow-sm border ${
                          msg.sender === "user"
                            ? "bg-slate-900 border-slate-700/60 text-slate-200 rounded-tr-none"
                            : "bg-indigo-950/20 border-indigo-500/20 text-indigo-200 rounded-tl-none"
                        }`}
                      >
                        {msg.text}
                        
                        {/* Interactive Assessment Rating Badge inside Chat Bubble */}
                        {msg.rating !== undefined && (
                          <div className="mt-2.5 pt-2 border-t border-indigo-500/10 flex flex-wrap items-center gap-2">
                            <span className="text-[10px] font-mono uppercase bg-indigo-900/40 px-2 py-0.5 rounded-sm font-bold text-indigo-300">
                              Assessment Rating:
                            </span>
                            <span className={`px-2 py-0.5 rounded-sm font-mono font-extrabold text-[10px] ${
                              msg.rating >= 9 ? "bg-red-950/60 text-red-400 border border-red-500/30" :
                              msg.rating >= 7 ? "bg-amber-950/60 text-amber-400 border border-amber-500/30" :
                              "bg-emerald-950/60 text-emerald-400 border border-emerald-500/30"
                            }`}>
                              {msg.rating}/10 SEVERITY ({msg.rating >= 9 ? "CRITICAL" : msg.rating >= 7 ? "HIGH" : "MODERATE"})
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Query Input Textarea Container */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono uppercase tracking-wider">
                    <span>Type Structural Query or Field Observation</span>
                    <span>Press Enter to Send</span>
                  </div>
                  <div className="relative flex flex-col sm:flex-row gap-2">
                    <textarea
                      id="raw-inspection-note-input"
                      rows={2}
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder="e.g. checked the River Bridge pillar 3, major cracks widening..."
                      className="flex-1 px-4 py-3 bg-slate-950/50 border border-polish-border rounded-xl text-xs text-slate-100 placeholder-slate-600 focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-colors duration-150 font-sans resize-none"
                    />
                    
                    {/* Send Option/Button - Highly Visible & Interactive */}
                    <button
                      id="run-analysis-button"
                      onClick={() => handleAnalyze()}
                      disabled={analyzing || !inputText.trim()}
                      style={{ minHeight: "44px" }}
                      className={`px-5 py-3 sm:w-28 rounded-xl text-xs font-bold uppercase tracking-wider text-slate-950 transition-all shadow-md cursor-pointer flex items-center justify-center gap-2 shrink-0 ${
                        analyzing 
                          ? "bg-slate-700 text-slate-400 cursor-not-allowed" 
                          : !inputText.trim() 
                            ? "bg-slate-900 border border-polish-border text-slate-500 cursor-not-allowed" 
                            : currentUser.role === "engineer" 
                              ? "bg-emerald-500 hover:bg-emerald-400 text-slate-950" 
                              : currentUser.role === "management" 
                                ? "bg-amber-500 hover:bg-amber-400 text-slate-950" 
                                : "bg-indigo-500 text-white hover:bg-indigo-400"
                      }`}
                    >
                      {analyzing ? (
                        <div className="w-4 h-4 border-2 border-slate-950/30 border-t-slate-950 rounded-full animate-spin" />
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Send</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Sample Injectors */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center text-[9px] text-slate-500 font-mono uppercase tracking-wider">
                    <span>Quick Field Benchmark Snippets</span>
                    <span>Click to load &amp; assess</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {PRELOADED_SAMPLES.map((sample, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => {
                          setInputText(sample.text);
                          // Auto trigger the assessment directly for a super responsive, easy sandbox experience
                          handleAnalyze(sample.text);
                        }}
                        className="px-2.5 py-1.5 bg-slate-900 border border-polish-border hover:bg-slate-800 rounded-lg text-[10px] font-medium text-slate-300 hover:text-white transition-all duration-150 cursor-pointer"
                      >
                        ⚡ {sample.title}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Assessment Log History */}
              <div className="flex-1 min-h-[350px] lg:min-h-0 flex flex-col">
                
                {/* Engineer Assignment Highlight Toggle */}
                {currentUser.role === "engineer" && (
                  <div className="bg-amber-950/20 border border-amber-500/20 rounded-2xl p-4 mb-4 flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-slate-900 border border-slate-800 text-amber-400 rounded-xl shrink-0">
                        <Hammer size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-200 leading-tight">My Active Dispatches Only</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">Showing assets mapped to your specialty Division.</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setShowMyAssignmentsOnly(!showMyAssignmentsOnly)}
                      className={`px-3 py-1 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                        showMyAssignmentsOnly 
                          ? "bg-amber-500 text-slate-950" 
                          : "bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      {showMyAssignmentsOnly ? "Assigned Division" : "Showing All"}
                    </button>
                  </div>
                )}

                <div className="flex-1">
                  <ReportHistory 
                    reports={displayedReports}
                    selectedReportId={selectedReport?.id || null}
                    onSelectReport={handleSelectReport}
                    onDeleteReport={currentUser.role !== "engineer" ? handleDeleteReport : () => alert("Engineers do not have clearance to delete records. Contact Management.")}
                    filterUrgency={filterUrgency}
                    onFilterUrgency={setFilterUrgency}
                    userRole={currentUser.role}
                  />
                </div>
              </div>
            </div>

            {/* Right Column: Structured Output, Diagnostic Pipeline, or Welcome screen */}
            <div id="assessment-results-panel" className="lg:col-span-7 flex flex-col h-full scroll-mt-20">
              {showPipelineAnimation ? (
                <DiagnosticPipeline onComplete={handlePipelineComplete} />
              ) : activeAnalysis ? (
                <ReportDetails 
                  data={activeAnalysis}
                  rawNote={inputText}
                  source={activeSource}
                  onSave={handleSaveReport}
                  onCancel={() => setActiveAnalysis(null)}
                  currentUser={currentUser}
                />
              ) : selectedReport ? (
                <ReportDetails 
                  key={selectedReport.id} // Re-mount if selection changes
                  data={selectedReport.extraction}
                  rawNote={selectedReport.raw_note}
                  source={selectedReport.source}
                  onSave={handleSaveReport}
                  onCancel={() => setSelectedReport(null)}
                  report={selectedReport}
                  currentUser={currentUser}
                  onClaimTask={handleClaimTask}
                  onApproveClaim={handleApproveClaim}
                  onDeclineClaim={handleDeclineClaim}
                  onMarkCompleted={handleMarkCompleted}
                  onAssignEngineer={handleAssignEngineer}
                />
              ) : (
                /* Welcome screen if nothing is selected or active */
                <div className="flex-1 bg-polish-card border border-polish-border rounded-2xl p-12 text-center flex flex-col items-center justify-center min-h-[400px] shadow-xl">
                  <div className="w-16 h-16 bg-slate-950 text-emerald-400 rounded-2xl flex items-center justify-center mb-6 shadow-md border border-slate-800">
                    <Compass className="w-8 h-8 text-emerald-400 animate-spin-slow" />
                  </div>
                  <h3 className="font-display font-bold text-slate-100 text-base mb-1">
                    CivicEye Assessment Workspace
                  </h3>
                  <p className="text-slate-400 text-xs max-w-md mx-auto leading-relaxed mb-6">
                    {currentUser.role === "engineer" 
                      ? "Choose one of your assigned critical maintenance repair logs from the left Assessment Log to append notes or log completions."
                      : "Select a past report from the log history, or enter a new, raw, unstructured inspector note to run the AI structural risk-assessment."
                    }
                  </p>

                  <div className="grid grid-cols-2 gap-4 max-w-sm w-full text-left">
                    <div className="p-4 bg-slate-950/40 rounded-xl border border-polish-border/60">
                      <span className="block font-mono text-[9px] text-slate-500 uppercase tracking-wider mb-1">Telemetry Buffer</span>
                      <span className="text-[11px] text-slate-300 font-medium font-sans">Auto-compliant structural safety schemas.</span>
                    </div>
                    <div className="p-4 bg-slate-950/40 rounded-xl border border-polish-border/60">
                      <span className="block font-mono text-[9px] text-slate-500 uppercase tracking-wider mb-1">Safety Rubrics</span>
                      <span className="text-[11px] text-slate-300 font-medium font-sans">Automatic severity rating and urgency tiers.</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Automated Telephony, Voice Call, and Email Outbox Terminal */}
        <div className="mt-4">
          <AlertTerminal 
            alerts={alerts} 
            onClearLogs={currentUser.role === "management" 
              ? () => setAlerts([]) 
              : () => alert("Management authorization is required to clear outbound dispatch logs.")
            } 
          />
        </div>
      </main>

      <footer className="bg-slate-950 border-t border-polish-border/40 py-5 mt-8 shrink-0 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 font-mono gap-2 uppercase tracking-wider">
          <span>&copy; {new Date().getFullYear()} CIVIC EYE INTEGRITY NETWORK / DEPT. OF CIVIL INFRASTRUCTURE</span>
          <span className="flex items-center gap-1.5 text-emerald-500">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            INTEGRITY_PROTOCOL_SECURE_MODE
          </span>
        </div>
      </footer>
    </div>
  );
}
