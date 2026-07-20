import { ReportRecord } from "./types";

export const PRELOADED_SAMPLES = [
  {
    title: "Bridge Pillar (High)",
    text: "checked pillar 3 near river bridge today, seeing some cracks widening since last month, kinda worried tbh, concrete looks like its flaking off near base too"
  },
  {
    title: "Overpass Railing (Low)",
    text: "some paint peeling on the overpass railing on main st, nothing major"
  },
  {
    title: "Library Basement (Critical)",
    text: "Underneath the central library foundation in the main archive room. Severe horizontal cracks in concrete load walls, noticed some damp soils and water leaking near the columns. Pillar B-4 has a 5mm shift at the base plate. Need immediate inspection before reopen."
  },
  {
    title: "Highway 101 Rutting (Low)",
    text: "rutting on highway 101 north lane 2, about 100 meters stretch. ride is a bit bumpy but no structural issues, just needs repaving in the next cycle."
  }
];

export const INITIAL_REPORTS: ReportRecord[] = [
  {
    id: "REP-2026-001",
    timestamp: "2026-07-19T09:15:00-07:00",
    raw_note: "checked pillar 3 near river bridge today, seeing some cracks widening since last month, kinda worried tbh, concrete looks like its flaking off near base too",
    extraction: {
      asset_id: "River Bridge - Pillar 3",
      asset_type: "bridge",
      defect_type: "widening structural crack",
      defect_description: "Progressive crack widening observed at pillar base since last inspection, accompanied by concrete spalling near the base.",
      severity_score: 8,
      urgency_level: "High",
      recommended_action: "Schedule immediate engineering assessment of pillar 3 load-bearing integrity.",
      confidence: "Medium"
    },
    source: "gemma-4-27b-it",
    engineer_notes: "Water flow in river has increased due to recent rain, check for potential pier scour during engineering inspection.",
    assigned_engineer_name: "Dr. Sarah Chen",
    assigned_engineer_email: "sarah.chen@civiceye.gov",
    status: "assigned",
    is_approved_by_inspector: true
  },
  {
    id: "REP-2026-002",
    timestamp: "2026-07-18T14:30:00-07:00",
    raw_note: "some paint peeling on the overpass railing on main st, nothing major",
    extraction: {
      asset_id: "Main St Overpass",
      asset_type: "highway overpass",
      defect_type: "surface paint deterioration",
      defect_description: "Cosmetic paint peeling observed on railing, no structural concern noted.",
      severity_score: 2,
      urgency_level: "Low",
      recommended_action: "Add to routine maintenance schedule for repainting.",
      confidence: "High"
    },
    source: "gemma-4-27b-it",
    assigned_engineer_name: "Elena Rostova",
    assigned_engineer_email: "elena.rostova@civiceye.gov",
    status: "completed",
    is_approved_by_inspector: true,
    credits_awarded: 20,
    completed_at: "2026-07-19T10:00:00-07:00"
  },
  {
    id: "REP-2026-003",
    timestamp: "2026-07-17T11:05:00-07:00",
    raw_note: "Underneath the central library foundation in the main archive room. Severe horizontal cracks in concrete load walls, noticed some damp soils and water leaking near the columns. Pillar B-4 has a 5mm shift at the base plate. Need immediate inspection before reopen.",
    extraction: {
      asset_id: "Central Library - Column B-4",
      asset_type: "public building",
      defect_type: "foundation shift & horizontal crack",
      defect_description: "Horizontal cracking in load-bearing walls accompanied by foundation movement (5mm shift) and water infiltration.",
      severity_score: 9,
      urgency_level: "Critical",
      recommended_action: "Immediate structural shoring and temporary closure of the Archive Room.",
      confidence: "High"
    },
    source: "gemma-4-27b-it",
    engineer_notes: "Building administrator has been notified. Archive room is locked and closed off until shoring is complete.",
    assigned_engineer_name: "Marcus Vance",
    assigned_engineer_email: "marcus.vance@civiceye.gov",
    status: "assigned",
    is_approved_by_inspector: true
  },
  {
    id: "REP-2026-004",
    timestamp: "2026-07-15T08:45:00-07:00",
    raw_note: "pier 5 of route 9 overpass has exposed rebar. looks like about 3 feet of rebar is visible, rust has set in. concrete around it is spalled and cracked.",
    extraction: {
      asset_id: "Route 9 Overpass - Pier 5",
      asset_type: "highway overpass",
      defect_type: "exposed rebar",
      defect_description: "Significant spalling exposing approximately 3 feet of rusted structural rebar with cracking in surrounding concrete.",
      severity_score: 7,
      urgency_level: "High",
      recommended_action: "Abrasive blast rebar rust, apply zinc-rich epoxy, and patch with structural repair mortar.",
      confidence: "High"
    },
    source: "gemma-4-27b-it",
    engineer_notes: "High traffic overpass, needs patching done at night to minimize lane closure impact.",
    status: "pending", // Unassigned!
    is_approved_by_inspector: false
  }
];
