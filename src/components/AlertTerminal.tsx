import { useState, useEffect } from "react";
import { 
  Bell, 
  Mail, 
  PhoneCall, 
  Radio, 
  Trash2, 
  Volume2, 
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  Play,
  ShieldAlert,
  ChevronRight,
  Terminal
} from "lucide-react";
import { ReportRecord } from "../types";

export interface AlertLog {
  id: string;
  reportId: string;
  assetId: string;
  severity: number;
  defectType: string;
  timestamp: string;
  engineerName: string;
  engineerEmail: string;
  engineerPhone: string;
  emailSubject: string;
  emailBody: string;
  callTranscript: string;
  status: "dispatched" | "delivered" | "completed";
}

interface AlertTerminalProps {
  alerts: AlertLog[];
  onClearLogs: () => void;
}

export function AlertTerminal({ alerts, onClearLogs }: AlertTerminalProps) {
  const [activeTab, setActiveTab] = useState<"notifications" | "emails" | "telephony">("notifications");
  const [selectedAlert, setSelectedAlert] = useState<AlertLog | null>(null);
  const [isPlayingVoice, setIsPlayingVoice] = useState(false);
  const [voicePlaybackIndex, setVoicePlaybackIndex] = useState(-1);
  const [spokenText, setSpokenText] = useState("");

  // Set initial selected alert when list updates
  useEffect(() => {
    if (alerts.length > 0 && !selectedAlert) {
      setSelectedAlert(alerts[0]);
    }
  }, [alerts, selectedAlert]);

  // Simulate text-to-speech speech synthesis in-browser using standard Web Speech API!
  const triggerTTS = (text: string, index: number) => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.0;
      utterance.pitch = 1.1;
      
      utterance.onstart = () => {
        setIsPlayingVoice(true);
        setVoicePlaybackIndex(index);
      };
      
      utterance.onend = () => {
        setIsPlayingVoice(false);
        setVoicePlaybackIndex(-1);
      };

      utterance.onerror = () => {
        setIsPlayingVoice(false);
        setVoicePlaybackIndex(-1);
      };

      window.speechSynthesis.speak(utterance);
    } else {
      // Fallback if SpeechSynthesis is not supported/blocked in iframe
      setIsPlayingVoice(true);
      setVoicePlaybackIndex(index);
      setTimeout(() => {
        setIsPlayingVoice(false);
        setVoicePlaybackIndex(-1);
      }, 5000);
    }
  };

  const stopTTS = () => {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingVoice(false);
    setVoicePlaybackIndex(-1);
  };

  const getUrgencyIndicator = (sev: number) => {
    if (sev >= 9) return { bg: "bg-red-500", text: "text-red-500", label: "Critical Hazard" };
    if (sev >= 7) return { bg: "bg-amber-500", text: "text-amber-500", label: "High Risk" };
    return { bg: "bg-blue-500", text: "text-blue-500", label: "Medium Risk" };
  };

  return (
    <div id="alert-dispatch-center" className="bg-polish-card border border-polish-border rounded-2xl overflow-hidden shadow-lg flex flex-col h-full min-h-[500px]">
      
      {/* Header Panel */}
      <div className="bg-gradient-to-r from-slate-950 to-slate-900 p-5 text-white flex items-center justify-between border-b border-polish-border">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl animate-pulse">
            <Radio size={18} className="text-red-400" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base tracking-tight flex items-center gap-2">
              Automated Dispatch & Alerts Center
              <span className="text-[10px] bg-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-mono font-medium animate-pulse">
                Auto-Trigger (Rating &gt; 5)
              </span>
            </h3>
            <p className="text-xs text-slate-400 font-mono">
              REAL-TIME HAZARD PROPAGATION SYSTEM / TELEPHONY & EMAIL ROUTERS
            </p>
          </div>
        </div>

        {alerts.length > 0 && (
          <button
            onClick={onClearLogs}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-red-950/30 text-xs font-medium text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-900/40 rounded-xl transition cursor-pointer"
          >
            <Trash2 size={13} />
            Reset Dispatch Logs
          </button>
        )}
      </div>

      {alerts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center bg-polish-dark">
          <div className="w-16 h-16 bg-polish-card border border-polish-border text-slate-500 rounded-2xl flex items-center justify-center mb-4 shadow-sm">
            <Bell size={24} className="text-slate-400" />
          </div>
          <h4 className="font-display font-bold text-slate-200 mb-1 text-sm">
            Hazard Dispatch Outbox Clear
          </h4>
          <p className="text-xs text-slate-400 max-w-sm">
            No assessment records have currently exceeded the <span className="font-semibold text-slate-200">Severity Rating of 5</span> threshold. Future critical assessments will auto-trigger alert dispatches here.
          </p>
        </div>
      ) : (
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 items-stretch divide-y lg:divide-y-0 lg:divide-x divide-polish-border">
          
          {/* Left Column: List of Alert Events */}
          <div className="lg:col-span-5 flex flex-col max-h-[500px] overflow-y-auto bg-polish-dark">
            <div className="p-3 bg-polish-card border-b border-polish-border flex gap-1 sticky top-0 z-10">
              <button
                onClick={() => setActiveTab("notifications")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === "notifications"
                    ? "bg-red-950/40 text-red-400 border border-red-500/20 font-bold"
                    : "text-slate-400 hover:bg-slate-900"
                }`}
              >
                <Bell size={13} />
                Alerts ({alerts.length})
              </button>
              <button
                onClick={() => setActiveTab("emails")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === "emails"
                    ? "bg-blue-950/40 text-blue-400 border border-blue-500/20 font-bold"
                    : "text-slate-400 hover:bg-slate-900"
                }`}
              >
                <Mail size={13} />
                Mails ({alerts.length})
              </button>
              <button
                onClick={() => setActiveTab("telephony")}
                className={`flex-1 py-1.5 rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === "telephony"
                    ? "bg-purple-950/40 text-purple-400 border border-purple-500/20 font-bold"
                    : "text-slate-400 hover:bg-slate-900"
                }`}
              >
                <PhoneCall size={13} />
                Calls ({alerts.length})
              </button>
            </div>

            <div className="divide-y divide-polish-border">
              {alerts.map((alert) => {
                const isSelected = selectedAlert?.id === alert.id;
                const statusColor = getUrgencyIndicator(alert.severity);
                return (
                  <button
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className={`w-full p-4 text-left transition-all flex flex-col gap-2 cursor-pointer ${
                      isSelected 
                        ? "bg-polish-card/60 border-l-4 border-red-500 shadow-inner" 
                        : "hover:bg-polish-card/20 border-l-4 border-transparent"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-slate-500">
                        {alert.id}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">
                        {new Date(alert.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                      </span>
                    </div>

                    <div className="flex items-start gap-2">
                      <span className={`w-2 h-2 mt-1.5 rounded-full ${statusColor.bg}`} />
                      <div>
                        <p className="font-display font-bold text-slate-200 text-xs">
                          {alert.assetId}
                        </p>
                        <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5 capitalize">
                          Defect: {alert.defectType}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] font-mono border-t border-polish-border pt-2 mt-1">
                      <span className="text-slate-500">Assignee:</span>
                      <span className="text-slate-300 font-bold">{alert.engineerName}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Column: Detailed Dispatch Event Output */}
          <div className="lg:col-span-7 flex flex-col p-6 max-h-[500px] overflow-y-auto bg-polish-card">
            {selectedAlert ? (
              <div className="space-y-4">
                
                {/* Visual Status Indicator Banner */}
                <div className="p-4 rounded-xl bg-slate-950/40 border border-polish-border space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-slate-400 uppercase tracking-wider">Automated Dispatch Sequence</span>
                    <span className="px-2 py-0.5 bg-emerald-950/40 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono font-bold rounded-full uppercase">
                      SYSTEM_DISPATCHED
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-red-950/50 border border-red-500/20 text-red-400 rounded-lg">
                      <ShieldAlert size={18} />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-slate-100 text-sm">
                        {selectedAlert.assetId} (Severity: {selectedAlert.severity}/10)
                      </h4>
                      <p className="text-xs text-slate-400">
                        Assigned to: <strong className="text-slate-200 font-semibold">{selectedAlert.engineerName}</strong> ({selectedAlert.engineerEmail})
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tab Specific Content Viewer */}
                {activeTab === "notifications" && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-polish-border pb-2">
                      <Bell size={16} className="text-red-400" />
                      <h5 className="font-display font-semibold text-slate-200 text-sm">Mobile Phone Push Alert Simulator</h5>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                      {/* Left: Interactive smartphone screen mock */}
                      <div className="md:col-span-5 bg-slate-950 p-3 rounded-[32px] border-4 border-slate-800 shadow-2xl relative overflow-hidden max-w-[240px] mx-auto w-full aspect-[9/18] flex flex-col justify-between select-none">
                        {/* Notch */}
                        <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-28 h-4 bg-slate-800 rounded-b-xl z-20 flex justify-center items-center">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-900 mr-2" />
                          <span className="w-8 h-1 bg-slate-900 rounded-full" />
                        </div>

                        {/* Screen Status Bar */}
                        <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono px-3 pt-2 z-10">
                          <span>09:41</span>
                          <div className="flex items-center gap-1">
                            <span>5G</span>
                            <div className="w-4 h-2 border border-slate-400 rounded-xs p-0.5 flex items-center">
                              <div className="w-full h-full bg-emerald-400 rounded-2xs" />
                            </div>
                          </div>
                        </div>

                        {/* Wallpaper Content */}
                        <div className="flex-1 flex flex-col justify-start pt-6 px-2 space-y-4">
                          <div className="text-center">
                            <span className="text-[10px] text-slate-300 font-sans tracking-wide">Friday, July 19</span>
                          </div>

                          {/* Interactive Slide-down notification */}
                          <div className="p-2.5 rounded-2xl bg-slate-900/90 border border-red-500/30 backdrop-blur-md shadow-lg space-y-1 text-left animate-bounce">
                            <div className="flex items-center justify-between text-[8px] text-red-400 font-bold tracking-wider">
                              <span className="flex items-center gap-1 uppercase">
                                <Radio className="w-2.5 h-2.5 animate-pulse" />
                                CivicEye Alert
                              </span>
                              <span>NOW</span>
                            </div>
                            <p className="text-[9px] font-bold text-slate-100 font-sans leading-tight">Critical structural hazard identified!</p>
                            <p className="text-[8px] text-slate-400 leading-normal font-sans">
                              Asset <strong className="text-red-400">{selectedAlert.assetId}</strong> requires immediate response (Score {selectedAlert.severity}/10).
                            </p>
                          </div>
                        </div>

                        {/* Lock screen slide to unlock */}
                        <div className="pb-3 text-center z-10 space-y-2">
                          <div className="w-10 h-10 rounded-full bg-slate-900/80 border border-slate-800 flex items-center justify-center mx-auto text-red-400 animate-pulse">
                            <Bell size={14} />
                          </div>
                          <span className="text-[8px] text-slate-500 font-mono tracking-widest uppercase block animate-pulse">Swipe Up To Dispatch</span>
                          <div className="w-24 h-1 bg-slate-700 rounded-full mx-auto" />
                        </div>
                      </div>

                      {/* Right: Technical logs */}
                      <div className="md:col-span-7 space-y-3">
                        <div className="p-4 rounded-xl border border-red-500/30 bg-red-950/10 text-xs space-y-2 text-left">
                          <div className="flex items-center gap-2 text-red-400 font-bold">
                            <AlertTriangle className="w-4 h-4 text-red-500 animate-pulse animate-shake" />
                            <span>[CRITICAL EXTRACTION ALERT] Urgency Threshold Met</span>
                          </div>
                          <p className="text-[11px] text-slate-300 leading-relaxed font-mono whitespace-pre-line">
                            ALERT_ID: {selectedAlert.id}
                            {"\n"}TIMESTAMP: {selectedAlert.timestamp}
                            {"\n"}LOCATION: {selectedAlert.assetId}
                            {"\n"}DEFECT: {selectedAlert.defectType.toUpperCase()}
                            {"\n"}CRITICALITY: {selectedAlert.severity} / 10
                            {"\n"}RELAY PORT: SMS_GATEWAY_OUT
                          </p>
                          <div className="pt-2 border-t border-red-500/20 text-[10px] text-slate-400">
                            A real-time SMS broadcast and mobile notification packet has been sent to Division Specialist <strong className="text-slate-200">{selectedAlert.engineerName}</strong>.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === "emails" && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 border-b border-polish-border pb-2">
                      <Mail size={16} className="text-blue-400" />
                      <h5 className="font-display font-semibold text-slate-200 text-sm">SMTP Outgoing Email Client Simulator</h5>
                    </div>
                    
                    {/* Visual Email layout mockup */}
                    <div className="bg-slate-950 rounded-2xl overflow-hidden border border-polish-border shadow-2xl font-sans text-left flex flex-col">
                      {/* Outlook-style Toolbar */}
                      <div className="bg-slate-900 px-4 py-2 text-slate-400 border-b border-polish-border flex items-center justify-between text-[10px] font-mono select-none">
                        <div className="flex items-center gap-3">
                          <span className="text-blue-400 font-bold uppercase">CIVICEYE MAIL v1.1</span>
                          <span>Inbound Message Secured</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-2 h-2 rounded-full bg-blue-500" />
                          <span>SMTP STATUS: DELIVERED</span>
                        </div>
                      </div>

                      {/* Header Fields */}
                      <div className="p-4 bg-slate-900/40 border-b border-polish-border/60 text-xs space-y-1.5">
                        <div className="flex items-center">
                          <span className="w-16 text-slate-500 font-bold">FROM:</span>
                          <span className="text-emerald-400 font-mono">automatic-dispatch@civiceye.gov</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-16 text-slate-500 font-bold">TO:</span>
                          <span className="text-slate-300 font-mono">{selectedAlert.engineerEmail} ({selectedAlert.engineerName})</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-16 text-slate-500 font-bold">SUBJECT:</span>
                          <span className="text-slate-100 font-bold">{selectedAlert.emailSubject}</span>
                        </div>
                      </div>

                      {/* Body area */}
                      <div className="p-5 space-y-4 text-xs text-slate-300 leading-relaxed font-sans bg-slate-950">
                        {/* City Letterhead */}
                        <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                          <div>
                            <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Official Dispatch Brief</span>
                            <span className="text-xs font-bold text-slate-200">Municipal Integrity & Safety Network</span>
                          </div>
                          <span className="text-[10px] font-mono bg-red-950/40 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-sm">PRIORITY ALERT</span>
                        </div>

                        <p className="text-xs">
                          {selectedAlert.emailBody}
                        </p>

                        <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-500 font-mono space-y-1 leading-normal">
                          <p>CONFIDENTIALITY NOTICE: This transmission is intended only for authorized civil engineers of the Department of Civil Infrastructure.</p>
                          <p>CivicEye System Auto-Generated Transmission ID: {selectedAlert.id}. All responses must be committed via the CivicEye secure terminal portal.</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-950/40 p-3 rounded-lg border border-polish-border">
                      <CheckCircle2 size={14} className="text-emerald-400" />
                      <span>SMTP outbound connection certified &amp; dispatched on {new Date(selectedAlert.timestamp).toLocaleTimeString()}.</span>
                    </div>
                  </div>
                )}

                {activeTab === "telephony" && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-polish-border pb-2">
                      <div className="flex items-center gap-2">
                        <PhoneCall size={16} className="text-purple-400" />
                        <h5 className="font-display font-semibold text-slate-200 text-sm">Automated Voicemail / Voice Call Dialout</h5>
                      </div>
                    </div>

                    <div className="p-4 bg-purple-950/10 border border-purple-500/20 rounded-2xl flex flex-col gap-4">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                        <div>
                          <p className="text-xs font-mono text-purple-400 font-bold">DIAL OUT TARGET:</p>
                          <p className="font-display font-bold text-slate-200 text-sm">{selectedAlert.engineerPhone} ({selectedAlert.engineerName})</p>
                        </div>

                        {isPlayingVoice && voicePlaybackIndex === alerts.indexOf(selectedAlert) ? (
                          <button
                            onClick={stopTTS}
                            className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer shadow-sm"
                          >
                            <Volume2 size={13} className="animate-bounce" />
                            Stop Playback
                          </button>
                        ) : (
                          <button
                            onClick={() => triggerTTS(selectedAlert.callTranscript, alerts.indexOf(selectedAlert))}
                            className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer shadow-md transition-all border border-purple-400/20"
                          >
                            <Play size={13} />
                            Listen to Robo-Call
                          </button>
                        )}
                      </div>

                      {/* Simulated interactive phone calling screen */}
                      <div className="bg-slate-950 p-4 rounded-xl border border-polish-border font-mono text-xs text-slate-400 space-y-2">
                        <div className="flex justify-between items-center text-[10px] text-slate-500">
                          <span>ROBO_CALL_TRANSMISSION_FEED</span>
                          {isPlayingVoice && voicePlaybackIndex === alerts.indexOf(selectedAlert) ? (
                            <span className="text-purple-400 flex items-center gap-1 animate-pulse font-bold">
                              ● LIVE PLAYBACK
                            </span>
                          ) : (
                            <span>IDLE</span>
                          )}
                        </div>

                        {/* Interactive Waveform Animation if active */}
                        {isPlayingVoice && voicePlaybackIndex === alerts.indexOf(selectedAlert) ? (
                          <div className="flex items-center justify-center gap-1 h-8 py-1">
                            <span className="w-1 bg-purple-400 rounded-full h-4 animate-bounce" style={{ animationDelay: "0.1s" }} />
                            <span className="w-1 bg-purple-300 rounded-full h-8 animate-bounce" style={{ animationDelay: "0.2s" }} />
                            <span className="w-1 bg-purple-500 rounded-full h-6 animate-bounce" style={{ animationDelay: "0.3s" }} />
                            <span className="w-1 bg-purple-400 rounded-full h-7 animate-bounce" style={{ animationDelay: "0.4s" }} />
                            <span className="w-1 bg-purple-300 rounded-full h-3 animate-bounce" style={{ animationDelay: "0.5s" }} />
                            <span className="w-1 bg-purple-600 rounded-full h-8 animate-bounce" style={{ animationDelay: "0.6s" }} />
                            <span className="w-1 bg-purple-500 rounded-full h-4 animate-bounce" style={{ animationDelay: "0.7s" }} />
                          </div>
                        ) : (
                          <div className="h-8 border-b border-dashed border-slate-800 flex items-center justify-center text-[10px] text-slate-600">
                            Press "Listen to Robo-Call" to activate TTS voice simulation
                          </div>
                        )}

                        <div className="p-3 bg-slate-900/60 rounded-lg text-slate-300 border border-slate-800 leading-relaxed text-[11px] italic">
                          "{selectedAlert.callTranscript}"
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-slate-500 text-xs italic text-center py-10">Select an alert event from the side panel to inspect details.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
