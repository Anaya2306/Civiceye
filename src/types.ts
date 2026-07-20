export interface ExtractionData {
  asset_id: string;
  asset_type: string;
  defect_type: string;
  defect_description: string;
  severity_score: number;
  urgency_level: string; // 'Low' | 'Medium' | 'High' | 'Critical'
  recommended_action: string;
  confidence: string; // 'High' | 'Medium' | 'Low'
}

export interface ReportRecord {
  id: string;
  timestamp: string;
  raw_note: string;
  extraction: ExtractionData;
  source: string; // 'gemini-3.5-flash' | 'offline-matcher' | 'local-heuristic'
  engineer_notes?: string;
  
  // Assignment, claim, and completion workflow
  assigned_engineer_email?: string;
  assigned_engineer_name?: string;
  claim_requested_by_email?: string;
  claim_requested_by_name?: string;
  is_approved_by_inspector?: boolean;
  status?: 'pending' | 'assigned' | 'completed';
  credits_awarded?: number;
  completed_at?: string;
}

