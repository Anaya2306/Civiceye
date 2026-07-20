import React from "react";
import { ReportRecord } from "../types";
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Activity, 
  Building2, 
  Columns, 
  Route,
  HelpCircle
} from "lucide-react";

interface MetricCardsProps {
  reports: ReportRecord[];
  onFilterUrgency: (urgency: string | null) => void;
  selectedUrgency: string | null;
}

export const MetricCards: React.FC<MetricCardsProps> = ({ 
  reports, 
  onFilterUrgency, 
  selectedUrgency 
}) => {
  const total = reports.length;
  
  // Counts by urgency
  const criticalCount = reports.filter(r => r.extraction.urgency_level === "Critical").length;
  const highCount = reports.filter(r => r.extraction.urgency_level === "High").length;
  const mediumCount = reports.filter(r => r.extraction.urgency_level === "Medium").length;
  const lowCount = reports.filter(r => r.extraction.urgency_level === "Low").length;

  // Counts by asset type
  const bridgeCount = reports.filter(r => r.extraction.asset_type === "bridge").length;
  const overpassCount = reports.filter(r => r.extraction.asset_type === "highway overpass").length;
  const buildingCount = reports.filter(r => r.extraction.asset_type === "public building").length;
  const unspecifiedCount = reports.filter(r => !["bridge", "highway overpass", "public building"].includes(r.extraction.asset_type)).length;

  const avgSeverity = total > 0 
    ? (reports.reduce((sum, r) => sum + r.extraction.severity_score, 0) / total).toFixed(1) 
    : "0.0";

  return (
    <div id="metric-cards-container" className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
      {/* Total & Average Stats */}
      <div 
        id="metric-card-overview" 
        className="bg-polish-card p-5 rounded-xl border border-polish-border flex flex-col justify-between shadow-sm"
      >
        <div className="flex justify-between items-start">
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Total Evaluated</p>
            <h3 className="text-3xl font-display font-bold text-polish-text-primary mt-1">{total}</h3>
          </div>
          <div className="p-2.5 bg-slate-950/40 border border-polish-border rounded-lg text-indigo-400">
            <Activity size={18} />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-polish-border flex items-center justify-between">
          <span className="text-xs text-slate-400">Average Severity</span>
          <span className="text-sm font-mono font-bold px-2 py-0.5 bg-indigo-950/40 border border-indigo-500/20 text-indigo-300 rounded-md">
            {avgSeverity} / 10
          </span>
        </div>
      </div>

      {/* Critical & High Counts */}
      <button
        id="metric-card-critical-high"
        onClick={() => onFilterUrgency(selectedUrgency === "Critical" ? null : "Critical")}
        className={`text-left p-5 rounded-xl border flex flex-col justify-between transition-all duration-250 cursor-pointer shadow-sm ${
          selectedUrgency === "Critical" 
            ? "bg-red-950/30 border-red-500/60 ring-2 ring-red-500/20 text-red-200 font-semibold" 
            : "bg-polish-card border-polish-border hover:border-red-500/30 hover:bg-red-950/10 text-slate-300"
        }`}
      >
        <div className="flex justify-between items-start w-full">
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">Critical Priority</p>
            <h3 className="text-3xl font-display font-bold text-red-400 mt-1">{criticalCount}</h3>
          </div>
          <div className="p-2.5 bg-red-950/50 border border-red-500/30 rounded-lg text-red-400 animate-pulse">
            <ShieldAlert size={18} />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-polish-border flex items-center justify-between w-full">
          <span className="text-xs text-slate-400">Immediate Action Required</span>
          <span className="text-xs text-red-300 bg-red-950/40 border border-red-500/30 px-2 py-0.5 rounded-sm font-mono font-bold uppercase tracking-wider">
            Urgent
          </span>
        </div>
      </button>

      {/* High Counts */}
      <button
        id="metric-card-high"
        onClick={() => onFilterUrgency(selectedUrgency === "High" ? null : "High")}
        className={`text-left p-5 rounded-xl border flex flex-col justify-between transition-all duration-250 cursor-pointer shadow-sm ${
          selectedUrgency === "High" 
            ? "bg-amber-950/30 border-amber-500/60 ring-2 ring-amber-500/20 text-amber-200 font-semibold" 
            : "bg-polish-card border-polish-border hover:border-amber-500/30 hover:bg-amber-950/10 text-slate-300"
        }`}
      >
        <div className="flex justify-between items-start w-full">
          <div>
            <p className="text-xs font-mono text-slate-400 uppercase tracking-wider">High Priority</p>
            <h3 className="text-3xl font-display font-bold text-amber-400 mt-1">{highCount}</h3>
          </div>
          <div className="p-2.5 bg-amber-950/50 border border-amber-500/30 rounded-lg text-amber-400">
            <AlertTriangle size={18} />
          </div>
        </div>
        <div className="mt-4 pt-4 border-t border-polish-border flex items-center justify-between w-full">
          <span className="text-xs text-slate-400">Prompt Repairs Needed</span>
          <span className="text-xs text-amber-300 bg-amber-950/40 border border-amber-500/30 px-2 py-0.5 rounded-sm font-mono font-bold uppercase tracking-wider">
            Warning
          </span>
        </div>
      </button>

      {/* Asset Distribution Panel */}
      <div 
        id="metric-card-assets" 
        className="bg-polish-card p-5 rounded-xl border border-polish-border flex flex-col justify-between shadow-sm"
      >
        <div>
          <p className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">Asset Type Spread</p>
          <div className="space-y-2 mt-1">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Columns size={12} className="text-indigo-400" /> Bridge</span>
              <span className="font-mono font-bold text-polish-text-primary">{bridgeCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Route size={12} className="text-emerald-400" /> Overpass</span>
              <span className="font-mono font-bold text-polish-text-primary">{overpassCount}</span>
            </div>
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="flex items-center gap-1.5"><Building2 size={12} className="text-amber-400" /> Building</span>
              <span className="font-mono font-bold text-polish-text-primary">{buildingCount}</span>
            </div>
          </div>
        </div>
        {unspecifiedCount > 0 && (
          <div className="border-t border-polish-border pt-2 flex items-center justify-between text-xs text-slate-500 font-mono mt-1">
            <span>Other/Unspecified</span>
            <span className="font-bold text-slate-300">{unspecifiedCount}</span>
          </div>
        )}
      </div>
    </div>
  );
};
