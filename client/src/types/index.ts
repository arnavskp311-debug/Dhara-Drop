export type SourceType = 'Dhara' | 'Naula' | 'Other Spring' | 'Unknown';
export type FlowStatus = 'Normal' | 'Trickling' | 'Completely Dried' | 'Unable to determine';
export type ReviewStatus = 'Awaiting Verification' | 'Verified' | 'Flagged' | 'Rejected';
export type RiskCategory = 'Low' | 'Medium' | 'High' | 'Critical' | 'Unknown';
export type LocationSource = 'GPS' | 'Manual Pin';
export type UserRole = 'public_reporter' | 'community_volunteer' | 'reviewer' | 'field_officer' | 'administrator';
export type MarkerColor = 'green' | 'yellow' | 'red' | 'grey';

export interface Spring {
  id: string;
  name: string;
  village: string;
  district: string;
  source_type: SourceType;
  latitude: number;
  longitude: number;
  elevation_m?: number | null;
  status: 'active' | 'dry' | 'intermittent' | 'unknown';
  is_demo: number;
  created_at: string;
  updated_at: string;
  latest_flow_status?: FlowStatus | null;
  latest_observation_timestamp?: string | null;
  latest_review_status?: ReviewStatus | null;
  latest_risk_category?: RiskCategory | null;
  total_reports_count?: number;
  freshness?: 'fresh' | 'aging' | 'stale' | 'no_data';
  daysSinceLastObservation?: number | null;
  markerColor?: MarkerColor;
  markerReason?: string;
}

export interface Report {
  id: string;
  idempotency_key?: string;
  spring_id?: string;
  spring_name: string;
  village: string;
  district: string;
  source_type: SourceType;
  flow_status: FlowStatus;
  latitude: number;
  longitude: number;
  location_source: LocationSource;
  gps_accuracy?: number | null;
  observation_timestamp: string;
  submission_timestamp: string;
  photo_url: string;
  photo_file_id?: string;
  photo_storage_type?: string;
  visible_erosion: number | boolean;
  construction_nearby: number | boolean;
  discoloration_debris: number | boolean;
  recent_rainfall: number | boolean;
  user_notes?: string;
  reporter_type?: string;
  reporter_contact?: string | null;
  review_status: ReviewStatus;
  reviewer_id?: string | null;
  verification_timestamp?: string | null;
  risk_category?: RiskCategory;
  risk_explanation?: string | null;
  internal_reviewer_notes?: string | null;
  consent_version?: string;
  schema_version?: string;
  is_demo: number;
  isCoordinateFuzzed?: boolean;
  obsAgeDays?: number;
  calculatedFreshness?: 'fresh' | 'aging' | 'stale';
  ai_analysis?: {
    status: string;
    modelName: string;
    modelVersion: string;
    analysisTimestamp: string;
    confidenceScore?: number;
    detectedFeatures: string[];
    possibleConcerns: string[];
    uncertaintyNotes: string;
    criticalDisclaimers: string[];
  } | null;
}

export interface User {
  id: string;
  email: string;
  role: UserRole;
  fullName: string;
  districtJurisdiction?: string;
  organization?: string;
}

export interface FieldVisit {
  id: string;
  spring_id: string;
  spring_name?: string;
  village?: string;
  district?: string;
  report_id?: string;
  assigned_officer: string;
  scheduled_date: string;
  visit_date?: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled';
  measured_discharge_lpm?: number | null;
  measurement_method?: string;
  water_temperature_c?: number | null;
  water_ph?: number | null;
  lab_sample_id?: string | null;
  lab_results_ref?: string | null;
  field_notes?: string | null;
  potability_tested?: number | boolean;
  is_demo?: number;
  created_at: string;
}

export interface RestorationAction {
  id: string;
  spring_id: string;
  spring_name?: string;
  village?: string;
  district?: string;
  title: string;
  intervention_type: string;
  description?: string;
  assigned_organization: string;
  status: 'Proposed' | 'In Progress' | 'Completed' | 'Under Monitoring';
  start_date?: string;
  target_completion_date?: string;
  completion_date?: string | null;
  pre_intervention_flow_lpm?: number | null;
  post_intervention_flow_lpm?: number | null;
  follow_up_notes?: string;
  is_demo?: number;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  level: 'info' | 'warning' | 'urgent';
  target_role: string;
  district?: string;
  related_report_id?: string;
  related_spring_id?: string;
  is_read: number;
  created_at: string;
}

export interface AuditLog {
  id: string;
  action: string;
  actor_id: string;
  actor_role: string;
  target_entity: string;
  target_id: string;
  ip_address: string;
  details?: string;
  created_at: string;
}

export interface DashboardMetrics {
  totalSprings: number;
  totalReports: number;
  awaitingVerification: number;
  verifiedNormal: number;
  verifiedTrickling: number;
  verifiedDry: number;
  urgentReview: number;
  staleObservations: number;
  pendingInspections: number;
  completedInspections: number;
  activeRestorations: number;
  completedRestorations: number;
}
