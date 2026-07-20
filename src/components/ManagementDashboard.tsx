import React, { useState } from "react";
import { ReportRecord } from "../types";
import { 
  BarChart3, 
  Trash2, 
  Download, 
  Search, 
  ShieldAlert, 
  AlertTriangle, 
  Activity, 
  Hammer, 
  CheckCircle2, 
  FileSpreadsheet,
  Layers,
  ChevronRight,
  TrendingUp
} from "lucide-react";

interface ManagementDashboardProps {
  reports: ReportRecord[];
  onDeleteReport: (id: string) => void;
  onSelectReport: (report: ReportRecord) => void;
}

export const ManagementDashboard: React.FC<ManagementDashboardProps> = ({
  reports,
  onDeleteReport,
  onSelectReport
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAssetType, setFilterAssetType] = useState<string>("all");

  // Metrics calculations
  const totalRecords = reports.length;
  const criticalCount = reports.filter(r => r.extraction.urgency_level === "Critical").length;
  const highCount = reports.filter(r => r.extraction.urgency_level === "High").length;
  const activeRemediations = reports.filter(r => r.extraction.severity_score > 5).length;
  
  const avgSeverity = totalRecords > 0 
    ? (reports.reduce((acc, r) => acc + r.extraction.severity_score, 0) / totalRecords).toFixed(1)
    : "0";

  // Category counts
  const bridges = reports.filter(r => r.extraction.asset_type === "bridge").length;
  const highways = reports.filter(r => r.extraction.asset_type === "highway overpass").length;
  const buildings = reports.filter(r => r.extraction.asset_type === "public building").length;
  const unspecified = reports.filter(r => r.extraction.asset_type === "unspecified").length;

  const maxCategoryCount = Math.max(bridges, highways, buildings, unspecified, 1);

  // Filtered reports for the table
  const filteredReports = reports.filter(r => {
    const matchesSearch = 
      r.extraction.asset_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.extraction.defect_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAsset = filterAssetType === "all" ? true : r.extraction.asset_type === filterAssetType;

    return matchesSearch && matchesAsset;
  });

  // Export database as CSV format
  const handleExportCSV = () => {
    if (reports.length === 0) return;

    // Header definition
    const headers = ["Report ID", "Timestamp", "Asset ID", "Asset Type", "Defect Type", "Severity Score", "Urgency Level", "Recommended Action", "Confidence", "Engineer Mapped", "Engineer Notes"];
    
    const rows = reports.map(r => {
      // Find assigned engineer details
      const engName = r.extraction.asset_type === "bridge" ? "Dr. Sarah Chen" : r.extraction.asset_type === "highway overpass" ? "Elena Rostova" : "Marcus Vance";
      return [
        r.id,
        r.timestamp,
        `"${r.extraction.asset_id.replace(/"/g, '""')}"`,
        r.extraction.asset_type,
        `"${r.extraction.defect_type.replace(/"/g, '""')}"`,
        r.extraction.severity_score,
        r.extraction.urgency_level,
        `"${r.extraction.recommended_action.replace(/"/g, '""')}"`,
        r.extraction.confidence,
        engName,
        `"${(r.engineer_notes || "").replace(/"/g, '""')}"`
      ];
    });

    const csvContent = [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `civiceye_master_log_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div id="management-analytics-portal" className="space-y-6">
      
      {/* Dynamic Management Overview Panels */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-polish-card border border-polish-border rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Total Audited Assets</p>
            <h4 className="text-2xl font-display font-black text-slate-100 mt-1">{totalRecords}</h4>
          </div>
          <div className="p-2.5 bg-slate-900 border border-slate-800 text-slate-300 rounded-xl">
            <Layers size={18} />
          </div>
        </div>

        <div className="bg-polish-card border border-polish-border rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Critical Failures (9+)</p>
            <h4 className="text-2xl font-display font-black text-red-400 mt-1">{criticalCount}</h4>
          </div>
          <div className="p-2.5 bg-red-950/20 border border-red-900/30 text-red-400 rounded-xl">
            <ShieldAlert size={18} />
          </div>
        </div>

        <div className="bg-polish-card border border-polish-border rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Active Remediations (&gt;5)</p>
            <h4 className="text-2xl font-display font-black text-amber-400 mt-1">{activeRemediations}</h4>
          </div>
          <div className="p-2.5 bg-amber-950/20 border border-amber-900/30 text-amber-400 rounded-xl">
            <AlertTriangle size={18} />
          </div>
        </div>

        <div className="bg-polish-card border border-polish-border rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Average Asset Risk</p>
            <h4 className="text-2xl font-display font-black text-indigo-400 mt-1">{avgSeverity}<span className="text-xs text-slate-500 font-normal"> / 10</span></h4>
          </div>
          <div className="p-2.5 bg-indigo-950/20 border border-indigo-900/30 text-indigo-400 rounded-xl">
            <TrendingUp size={18} />
          </div>
        </div>
      </div>

      {/* Visual Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Category Breakdown bar chart (SVG) */}
        <div className="lg:col-span-6 bg-polish-card border border-polish-border rounded-2xl p-6 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-slate-100 text-sm tracking-tight flex items-center gap-2 mb-1">
              <BarChart3 className="w-4 h-4 text-amber-400" />
              Infrastructure Classification Breakdown
            </h3>
            <p className="text-[10px] font-mono text-slate-400 uppercase">
              DISTRIBUTION OF LOGGED PHYSICAL ASSETS BY DIVISION CATEGORY
            </p>
          </div>

          {/* Responsive SVG Bar Chart */}
          <div className="py-6 space-y-4">
            {[
              { label: "Bridges", count: bridges, color: "from-emerald-500 to-teal-500" },
              { label: "Highway Overpasses", count: highways, color: "from-indigo-500 to-blue-500" },
              { label: "Public Buildings", count: buildings, color: "from-amber-500 to-orange-500" },
              { label: "Unspecified Assets", count: unspecified, color: "from-slate-500 to-slate-600" }
            ].map((cat, idx) => {
              const pct = Math.max((cat.count / maxCategoryCount) * 100, 4);
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-medium text-slate-300">{cat.label}</span>
                    <span className="font-mono text-slate-400 font-bold">{cat.count} <span className="text-[10px] text-slate-600">({totalRecords > 0 ? Math.round((cat.count / totalRecords) * 100) : 0}%)</span></span>
                  </div>
                  <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-900/80 p-[1px]">
                    <div 
                      className={`h-full bg-gradient-to-r ${cat.color} rounded-full transition-all duration-500`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="text-[10px] text-slate-500 font-mono flex items-center gap-1.5 pt-4 border-t border-polish-border/40">
            <CheckCircle2 size={12} className="text-emerald-400" />
            <span>Automatic safety telemetry feeds are segmented in real-time.</span>
          </div>
        </div>

        {/* Severity Frequency scatter plot map */}
        <div className="lg:col-span-6 bg-polish-card border border-polish-border rounded-2xl p-6 shadow-md flex flex-col justify-between">
          <div>
            <h3 className="font-display font-bold text-slate-100 text-sm tracking-tight flex items-center gap-2 mb-1">
              <Activity className="w-4 h-4 text-emerald-400" />
              Defect Severity Distribution Curve
            </h3>
            <p className="text-[10px] font-mono text-slate-400 uppercase">
              EVALUATION OF CALCULATED RISK MATRIX SCORES (1 - 10 SCALE)
            </p>
          </div>

          {/* Scatter density block graph */}
          <div className="py-6 flex flex-col justify-end h-full min-h-[160px]">
            <div className="flex items-end justify-between gap-1 h-24 border-b border-l border-slate-800/80 pb-1.5 pl-2 relative">
              {/* Plot dots representative of current records */}
              {Array.from({ length: 10 }).map((_, stepIdx) => {
                const score = stepIdx + 1;
                const matches = reports.filter(r => r.extraction.severity_score === score).length;
                const maxMatches = Math.max(...Array.from({ length: 10 }).map((_, i) => reports.filter(r => r.extraction.severity_score === i + 1).length), 1);
                const heightPct = (matches / maxMatches) * 100;
                
                return (
                  <div key={stepIdx} className="flex-1 flex flex-col items-center gap-1 group relative">
                    {matches > 0 && (
                      <div 
                        className={`w-3.5 rounded-t-md bg-gradient-to-t transition-all duration-500 ${
                          score >= 9 ? "from-red-600 to-red-400" :
                          score >= 7 ? "from-amber-600 to-amber-400" :
                          score >= 4 ? "from-indigo-600 to-indigo-400" : "from-emerald-600 to-emerald-400"
                        }`}
                        style={{ height: `${Math.max(heightPct, 8)}%` }}
                      >
                        <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-800 text-white text-[9px] font-mono px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition pointer-events-none whitespace-nowrap z-10">
                          {matches} Recs
                        </div>
                      </div>
                    )}
                    {matches === 0 && <div className="h-1.5 w-1.5 bg-slate-800 rounded-full mb-1" />}
                  </div>
                );
              })}
            </div>
            
            {/* Legend */}
            <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-2 pl-3">
              <span>Low (1)</span>
              <span>Medium (5)</span>
              <span>Critical (10)</span>
            </div>
          </div>

          <div className="text-[10px] text-slate-500 font-mono flex items-center justify-between pt-4 border-t border-polish-border/40">
            <span>Y-AXIS: EVENT DENSITY</span>
            <span>X-AXIS: SEVERITY SECTOR</span>
          </div>
        </div>
      </div>

      {/* Master Database Log with clear controls */}
      <div className="bg-polish-card border border-polish-border rounded-2xl shadow-xl overflow-hidden">
        
        {/* Table Controls */}
        <div className="p-5 border-b border-polish-border bg-slate-950/20 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-display font-bold text-slate-100 text-sm tracking-tight flex items-center gap-2">
              <span>Master Administrative Database</span>
              <span className="text-[10px] font-mono bg-amber-500/10 border border-amber-500/20 text-amber-400 px-2.5 py-0.5 rounded-full font-bold uppercase">
                High Clearance Access
              </span>
            </h3>
            <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">
              SEARCH, AUDIT &amp; ENFORCE MUNICIPAL COMPLIANCE ARCHIVE
            </p>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 hover:text-black font-bold uppercase tracking-wider rounded-xl text-xs flex items-center gap-1.5 transition duration-150 cursor-pointer shadow-md border border-amber-400/20"
            >
              <FileSpreadsheet size={14} />
              Export Master to CSV
            </button>
          </div>
        </div>

        {/* Searching filter line */}
        <div className="p-4 border-b border-polish-border bg-slate-950/10 grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-8 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Filter master database by ID, location name, or structural defect keyword..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950/60 border border-polish-border rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-100 placeholder-slate-600 transition font-mono"
            />
          </div>
          
          <div className="sm:col-span-4">
            <select
              value={filterAssetType}
              onChange={e => setFilterAssetType(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-950/60 border border-polish-border rounded-xl focus:outline-hidden focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 text-slate-300"
            >
              <option value="all" className="bg-slate-900 text-slate-200">All Classifications</option>
              <option value="bridge" className="bg-slate-900 text-slate-200">Bridges</option>
              <option value="highway overpass" className="bg-slate-900 text-slate-200">Highway Overpasses</option>
              <option value="public building" className="bg-slate-900 text-slate-200">Public Buildings</option>
              <option value="unspecified" className="bg-slate-900 text-slate-200">Unspecified Assets</option>
            </select>
          </div>
        </div>

        {/* Table records */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/40 text-slate-400 font-mono border-b border-polish-border select-none uppercase tracking-wider">
                <th className="p-4">Report ID</th>
                <th className="p-4">Structure Name</th>
                <th className="p-4">Classification</th>
                <th className="p-4">Defect Profile</th>
                <th className="p-4 text-center">Risk Score</th>
                <th className="p-4">Action Target</th>
                <th className="p-4 text-right">Administrative Options</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-polish-border/40 font-mono text-slate-300">
              {filteredReports.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-500 font-sans">
                    No compliant audit records matching active administrative filters found.
                  </td>
                </tr>
              ) : (
                filteredReports.map(r => (
                  <tr 
                    key={r.id} 
                    className="hover:bg-slate-950/10 transition-colors cursor-pointer"
                    onClick={() => onSelectReport(r)}
                  >
                    <td className="p-4 text-slate-500 font-bold">{r.id}</td>
                    <td className="p-4 font-sans font-semibold text-slate-200">{r.extraction.asset_id}</td>
                    <td className="p-4 capitalize font-sans">{r.extraction.asset_type}</td>
                    <td className="p-4 truncate max-w-[150px] capitalize font-sans" title={r.extraction.defect_type}>{r.extraction.defect_type}</td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 rounded-md font-bold ${
                        r.extraction.severity_score >= 9 ? "bg-red-950/40 text-red-300 border border-red-500/30" :
                        r.extraction.severity_score >= 7 ? "bg-amber-950/40 text-amber-300 border border-amber-500/30" :
                        r.extraction.severity_score >= 4 ? "bg-indigo-950/40 text-indigo-300 border border-indigo-500/30" :
                        "bg-emerald-950/40 text-emerald-300 border border-emerald-500/30"
                      }`}>
                        {r.extraction.severity_score}
                      </span>
                    </td>
                    <td className="p-4 truncate max-w-[150px] font-sans text-slate-400" title={r.extraction.recommended_action}>
                      {r.extraction.recommended_action}
                    </td>
                    <td className="p-4 text-right" onClick={e => e.stopPropagation()}>
                      <button
                        onClick={() => onDeleteReport(r.id)}
                        className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-950/20 rounded-xl transition cursor-pointer"
                        title="Enforce direct deletion of record"
                      >
                        <Trash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
