import React, { useState } from "react";
import { ReportRecord } from "../types";
import { 
  Building2, 
  Columns, 
  Route, 
  HelpCircle,
  Search,
  Trash2,
  ChevronRight,
  Filter,
  Download
} from "lucide-react";

interface ReportHistoryProps {
  reports: ReportRecord[];
  selectedReportId: string | null;
  onSelectReport: (report: ReportRecord) => void;
  onDeleteReport: (id: string) => void;
  filterUrgency: string | null;
  onFilterUrgency: (urgency: string | null) => void;
  userRole?: string;
}

export const ReportHistory: React.FC<ReportHistoryProps> = ({
  reports,
  selectedReportId,
  onSelectReport,
  onDeleteReport,
  filterUrgency,
  onFilterUrgency,
  userRole = "inspector"
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterAssetType, setFilterAssetType] = useState<string>("all");

  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case "Critical":
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-red-950/40 text-red-300 rounded-md border border-red-500/30">Critical</span>;
      case "High":
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-amber-950/40 text-amber-300 rounded-md border border-amber-500/30">High</span>;
      case "Medium":
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-indigo-950/40 text-indigo-300 rounded-md border border-indigo-500/30">Medium</span>;
      default:
        return <span className="px-2 py-0.5 text-[9px] font-mono font-bold uppercase bg-emerald-950/40 text-emerald-300 rounded-md border border-emerald-500/30">Low</span>;
    }
  };

  const getAssetIcon = (type: string) => {
    const t = type.toLowerCase();
    if (t.includes("bridge")) return <Columns className="w-4 h-4 text-emerald-400" />;
    if (t.includes("overpass") || t.includes("highway")) return <Route className="w-4 h-4 text-emerald-400" />;
    if (t.includes("building") || t.includes("hall") || t.includes("library")) return <Building2 className="w-4 h-4 text-emerald-400" />;
    return <HelpCircle className="w-4 h-4 text-slate-500" />;
  };

  const getRoleAccentBorder = () => {
    if (userRole === "engineer") return "border-emerald-500 bg-slate-950/40";
    if (userRole === "management") return "border-amber-500 bg-slate-950/40";
    return "border-indigo-500 bg-slate-950/40";
  };

  const formatDate = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      return date.toLocaleDateString("en-US", { 
        month: "short", 
        day: "numeric", 
        year: "numeric" 
      }) + " " + date.toLocaleTimeString("en-US", { 
        hour: "2-digit", 
        minute: "2-digit" 
      });
    } catch {
      return "Unknown Date";
    }
  };

  // Filter logic
  const filteredReports = reports.filter(r => {
    const matchesSearch = 
      r.extraction.asset_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.extraction.defect_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.raw_note.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesUrgency = filterUrgency ? r.extraction.urgency_level === filterUrgency : true;
    const matchesAsset = filterAssetType === "all" ? true : r.extraction.asset_type === filterAssetType;

    return matchesSearch && matchesUrgency && matchesAsset;
  });

  const exportAllToJSON = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(reports, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `civiceye_inspections_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getWorkflowBadge = (record: ReportRecord) => {
    if (record.status === "completed") {
      return (
        <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase bg-emerald-950/50 text-emerald-300 border border-emerald-500/30 rounded-sm shrink-0">
          ✓ Resolved
        </span>
      );
    }
    if (record.status === "assigned") {
      return (
        <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase bg-blue-950/50 text-blue-300 border border-blue-500/30 rounded-sm shrink-0">
          ⚡ Assigned
        </span>
      );
    }
    return (
      <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold uppercase bg-amber-950/50 text-amber-400 border border-amber-500/20 rounded-sm shrink-0">
        ● Unassigned
      </span>
    );
  };

  return (
    <div id="report-history-panel" className="bg-polish-card border border-polish-border rounded-2xl shadow-xl flex flex-col h-full overflow-hidden">
      {/* Header Controls */}
      <div className="p-5 border-b border-polish-border flex flex-col gap-4 bg-slate-950/10">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-bold text-sm text-polish-text-primary flex items-center gap-2">
            <span>Assessment Log Registry</span>
            <span className="text-[10px] bg-slate-900 border border-polish-border text-slate-400 px-2 py-0.5 rounded-full font-mono">
              {filteredReports.length} / {reports.length}
            </span>
          </h3>
          {reports.length > 0 && (
            <button
              onClick={exportAllToJSON}
              className="flex items-center gap-1.5 text-xs font-mono text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
            >
              <Download size={13} />
              Export JSON Registry
            </button>
          )}
        </div>

        {/* Search & Filter Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search */}
          <div className="sm:col-span-6 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
            <input
              type="text"
              placeholder="Search by Asset ID or defect..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-950/50 border border-polish-border rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-200 placeholder-slate-600 transition font-mono"
            />
          </div>

          {/* Asset Type Filter */}
          <div className="sm:col-span-3">
            <select
              value={filterAssetType}
              onChange={e => setFilterAssetType(e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-950/50 border border-polish-border rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-300"
            >
              <option value="all" className="bg-slate-900 text-slate-200">All Asset Types</option>
              <option value="bridge" className="bg-slate-900 text-slate-200">Bridges</option>
              <option value="highway overpass" className="bg-slate-900 text-slate-200">Overpasses</option>
              <option value="public building" className="bg-slate-900 text-slate-200">Buildings</option>
              <option value="unspecified" className="bg-slate-900 text-slate-200">Unspecified</option>
            </select>
          </div>

          {/* Urgency Filter */}
          <div className="sm:col-span-3">
            <select
              value={filterUrgency || "all"}
              onChange={e => onFilterUrgency(e.target.value === "all" ? null : e.target.value)}
              className="w-full px-3 py-1.5 text-xs bg-slate-950/50 border border-polish-border rounded-xl focus:outline-hidden focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 text-slate-300"
            >
              <option value="all" className="bg-slate-900 text-slate-200">All Urgencies</option>
              <option value="Critical" className="bg-slate-900 text-slate-200">Critical</option>
              <option value="High" className="bg-slate-900 text-slate-200">High</option>
              <option value="Medium" className="bg-slate-900 text-slate-200">Medium</option>
              <option value="Low" className="bg-slate-900 text-slate-200">Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Reports Table/List */}
      <div className="flex-1 overflow-y-auto bg-polish-dark">
        {filteredReports.length === 0 ? (
          <div className="p-8 text-center text-slate-500 flex flex-col items-center justify-center h-48">
            <Filter size={24} className="stroke-1 mb-2 text-slate-500" />
            <p className="text-xs">No matching inspection records found.</p>
            {(searchTerm || filterUrgency || filterAssetType !== "all") && (
              <button
                onClick={() => {
                  setSearchTerm("");
                  onFilterUrgency(null);
                  setFilterAssetType("all");
                }}
                className="mt-2 text-xs text-emerald-400 hover:underline font-medium cursor-pointer"
              >
                Clear all active filters
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-polish-border">
            {filteredReports.map(record => {
              const isSelected = record.id === selectedReportId;
              return (
                <div
                  key={record.id}
                  onClick={() => onSelectReport(record)}
                  className={`p-4 flex items-start gap-4 transition-all duration-150 cursor-pointer text-left ${
                    isSelected 
                      ? `border-l-4 ${getRoleAccentBorder()} shadow-inner` 
                      : "hover:bg-polish-card/30 border-l-4 border-transparent"
                  }`}
                >
                  <div className="p-2 bg-slate-950/40 border border-polish-border rounded-lg shrink-0">
                    {getAssetIcon(record.extraction.asset_type)}
                  </div>
                  
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-slate-200 text-xs truncate">
                        {record.extraction.asset_id}
                      </span>
                      <span className="text-[9px] font-mono text-slate-500 shrink-0">
                        {record.id}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {getUrgencyBadge(record.extraction.urgency_level)}
                      {getWorkflowBadge(record)}
                      <span className="text-[11px] text-slate-300 font-medium truncate capitalize">
                        {record.extraction.defect_type}
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-1 italic font-sans">
                      "{record.raw_note}"
                    </p>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1.5 font-mono border-t border-polish-border/40">
                      <span>{formatDate(record.timestamp)}</span>
                      {record.engineer_notes && (
                        <span className="bg-blue-950/40 text-blue-300 border border-blue-500/30 px-1.5 py-0.5 rounded-sm text-[8px]">Field note attached</span>
                      )}
                    </div>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteReport(record.id);
                    }}
                    className="p-1.5 text-slate-500 hover:text-red-400 rounded-lg hover:bg-red-950/30 transition shrink-0 cursor-pointer"
                    title="Delete report"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
