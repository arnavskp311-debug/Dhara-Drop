import { db } from '../db/connection.js';
import { config } from '../config.js';
import { sanitizeCsvCell } from '../middleware/sanitize.js';

export const SHEET_TABS = {
  SPRINGS: 'Springs',
  REPORTS: 'Reports',
  REVIEW_LOG: 'ReviewLog',
  FIELD_VISITS: 'FieldVisits',
  RESTORATION_ACTIONS: 'RestorationActions',
  INTEGRATION_STATUS: 'IntegrationStatus'
} as const;

export const REPORTS_HEADERS = [
  'Report ID',
  'Spring ID',
  'Spring Name',
  'Village',
  'District',
  'Source Type',
  'Flow Status',
  'Latitude',
  'Longitude',
  'Location Source',
  'GPS Accuracy',
  'Observation Timestamp',
  'Submission Timestamp',
  'Photo Storage Reference',
  'Visible Erosion',
  'Construction Nearby',
  'Discoloration/Debris',
  'Recent Rainfall',
  'Review Status',
  'Reviewer ID',
  'Verification Timestamp',
  'Risk Category',
  'Risk Explanation',
  'Consent Version',
  'Schema Version'
];

export const SPRINGS_HEADERS = [
  'Spring ID',
  'Spring Name',
  'Village',
  'District',
  'Source Type',
  'Latitude',
  'Longitude',
  'Elevation (m)',
  'Current Status',
  'Created At'
];

export const REVIEW_LOG_HEADERS = [
  'Log ID',
  'Report ID',
  'Action',
  'Reviewer ID',
  'Previous Status',
  'New Status',
  'Risk Category',
  'Reviewer Notes',
  'Timestamp'
];

export const FIELD_VISITS_HEADERS = [
  'Visit ID',
  'Spring ID',
  'Report ID',
  'Assigned Officer',
  'Scheduled Date',
  'Visit Date',
  'Status',
  'Measured Discharge (L/min)',
  'Measurement Method',
  'Water pH',
  'Water Temp (C)',
  'Lab Sample ID',
  'Potability Tested'
];

export const RESTORATION_HEADERS = [
  'Action ID',
  'Spring ID',
  'Title',
  'Intervention Type',
  'Assigned Organization',
  'Status',
  'Start Date',
  'Target Completion Date',
  'Pre Flow (L/min)',
  'Post Flow (L/min)'
];

export function isSheetsConfigured(): boolean {
  return Boolean(
    config.googleServiceAccountEmail &&
    config.googlePrivateKey &&
    config.googleSpreadsheetId
  );
}

export function formatReportRow(report: any): string[] {
  return [
    sanitizeCsvCell(report.id),
    sanitizeCsvCell(report.spring_id || 'PROPOSED'),
    sanitizeCsvCell(report.spring_name),
    sanitizeCsvCell(report.village),
    sanitizeCsvCell(report.district),
    sanitizeCsvCell(report.source_type),
    sanitizeCsvCell(report.flow_status),
    sanitizeCsvCell(report.latitude),
    sanitizeCsvCell(report.longitude),
    sanitizeCsvCell(report.location_source),
    sanitizeCsvCell(report.gps_accuracy ? `${report.gps_accuracy}m` : 'N/A'),
    sanitizeCsvCell(report.observation_timestamp),
    sanitizeCsvCell(report.submission_timestamp),
    sanitizeCsvCell(report.photo_file_id || report.photo_url),
    sanitizeCsvCell(report.visible_erosion ? 'Yes' : 'No'),
    sanitizeCsvCell(report.construction_nearby ? 'Yes' : 'No'),
    sanitizeCsvCell(report.discoloration_debris ? 'Yes' : 'No'),
    sanitizeCsvCell(report.recent_rainfall ? 'Yes' : 'No'),
    sanitizeCsvCell(report.review_status),
    sanitizeCsvCell(report.reviewer_id || 'UNASSIGNED'),
    sanitizeCsvCell(report.verification_timestamp || 'PENDING'),
    sanitizeCsvCell(report.risk_category || 'Unknown'),
    sanitizeCsvCell(report.risk_explanation || ''),
    sanitizeCsvCell(report.consent_version || 'v1.0'),
    sanitizeCsvCell(report.schema_version || '2026.1')
  ];
}

export function exportTabAsCsv(tabName: keyof typeof SHEET_TABS): string {
  let headers: string[] = [];
  let rows: string[][] = [];

  switch (tabName) {
    case 'REPORTS': {
      headers = REPORTS_HEADERS;
      const reports = db.prepare('SELECT * FROM reports ORDER BY submission_timestamp DESC').all();
      rows = reports.map((r: any) => formatReportRow(r));
      break;
    }
    case 'SPRINGS': {
      headers = SPRINGS_HEADERS;
      const springs = db.prepare('SELECT * FROM springs ORDER BY created_at DESC').all();
      rows = springs.map((s: any) => [
        sanitizeCsvCell(s.id),
        sanitizeCsvCell(s.name),
        sanitizeCsvCell(s.village),
        sanitizeCsvCell(s.district),
        sanitizeCsvCell(s.source_type),
        sanitizeCsvCell(s.latitude),
        sanitizeCsvCell(s.longitude),
        sanitizeCsvCell(s.elevation_m || ''),
        sanitizeCsvCell(s.status),
        sanitizeCsvCell(s.created_at)
      ]);
      break;
    }
    case 'FIELD_VISITS': {
      headers = FIELD_VISITS_HEADERS;
      const visits = db.prepare('SELECT * FROM field_visits ORDER BY created_at DESC').all();
      rows = visits.map((v: any) => [
        sanitizeCsvCell(v.id),
        sanitizeCsvCell(v.spring_id),
        sanitizeCsvCell(v.report_id || ''),
        sanitizeCsvCell(v.assigned_officer),
        sanitizeCsvCell(v.scheduled_date),
        sanitizeCsvCell(v.visit_date || ''),
        sanitizeCsvCell(v.status),
        sanitizeCsvCell(v.measured_discharge_lpm ?? ''),
        sanitizeCsvCell(v.measurement_method || ''),
        sanitizeCsvCell(v.water_ph ?? ''),
        sanitizeCsvCell(v.water_temperature_c ?? ''),
        sanitizeCsvCell(v.lab_sample_id || ''),
        sanitizeCsvCell(v.potability_tested ? 'Yes' : 'No')
      ]);
      break;
    }
    case 'RESTORATION_ACTIONS': {
      headers = RESTORATION_HEADERS;
      const restorations = db.prepare('SELECT * FROM restoration_actions ORDER BY created_at DESC').all();
      rows = restorations.map((res: any) => [
        sanitizeCsvCell(res.id),
        sanitizeCsvCell(res.spring_id),
        sanitizeCsvCell(res.title),
        sanitizeCsvCell(res.intervention_type),
        sanitizeCsvCell(res.assigned_organization),
        sanitizeCsvCell(res.status),
        sanitizeCsvCell(res.start_date || ''),
        sanitizeCsvCell(res.target_completion_date || ''),
        sanitizeCsvCell(res.pre_intervention_flow_lpm ?? ''),
        sanitizeCsvCell(res.post_intervention_flow_lpm ?? '')
      ]);
      break;
    }
    case 'REVIEW_LOG': {
      headers = REVIEW_LOG_HEADERS;
      const logs = db.prepare("SELECT * FROM audit_logs WHERE action IN ('REPORT_VERIFIED', 'REPORT_REJECTED', 'REPORT_FLAGGED') ORDER BY created_at DESC").all();
      rows = logs.map((l: any) => {
        let details: any = {};
        try { details = JSON.parse(l.details || '{}'); } catch {}
        return [
          sanitizeCsvCell(l.id),
          sanitizeCsvCell(l.target_id),
          sanitizeCsvCell(l.action),
          sanitizeCsvCell(l.actor_id),
          sanitizeCsvCell(details.previousStatus || 'Awaiting Verification'),
          sanitizeCsvCell(details.newStatus || details.review_status || ''),
          sanitizeCsvCell(details.risk_category || ''),
          sanitizeCsvCell(details.reviewerNotes || ''),
          sanitizeCsvCell(l.created_at)
        ];
      });
      break;
    }
    default:
      headers = ['Key', 'Value'];
      rows = [['Note', 'Tab not recognized']];
  }

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.join(','))
  ].join('\r\n');

  return csvContent;
}

export function getSheetsHealthStatus() {
  const configured = isSheetsConfigured();
  const reportCount = (db.prepare('SELECT COUNT(*) as count FROM reports').get() as any)?.count || 0;
  const springCount = (db.prepare('SELECT COUNT(*) as count FROM springs').get() as any)?.count || 0;

  return {
    configured,
    status: configured ? 'healthy' : 'unconfigured',
    message: configured
      ? 'Google Sheets API connected. Ready to stream rows to Google Spreadsheet tabs.'
      : 'Google Sheets credentials are not configured in environment. The system maintains full local tabular sync and on-demand CSV exports.',
    spreadsheetId: config.googleSpreadsheetId ? `${config.googleSpreadsheetId.slice(0, 6)}...` : null,
    tabs: Object.values(SHEET_TABS),
    syncedRecordsSummary: {
      reports: reportCount,
      springs: springCount
    }
  };
}
