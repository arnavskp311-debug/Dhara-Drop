import { db } from './connection.js';

export function initDatabase() {
  db.exec(`
    -- 1. USERS & ACCESS CONTROL
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('public_reporter', 'community_volunteer', 'reviewer', 'field_officer', 'administrator')),
      district_jurisdiction TEXT DEFAULT 'ALL',
      organization TEXT,
      created_at TEXT NOT NULL
    );

    -- 2. SPRINGS (Traditional Dharas & Naulas)
    CREATE TABLE IF NOT EXISTS springs (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      village TEXT NOT NULL,
      district TEXT NOT NULL,
      source_type TEXT NOT NULL CHECK(source_type IN ('Dhara', 'Naula', 'Other Spring', 'Unknown')),
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      elevation_m REAL,
      status TEXT DEFAULT 'active' CHECK(status IN ('active', 'dry', 'intermittent', 'unknown')),
      is_demo INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    -- 3. CROWDSOURCED & FIELD REPORTS
    CREATE TABLE IF NOT EXISTS reports (
      id TEXT PRIMARY KEY,
      idempotency_key TEXT UNIQUE,
      spring_id TEXT,
      spring_name TEXT NOT NULL,
      village TEXT NOT NULL,
      district TEXT NOT NULL,
      source_type TEXT NOT NULL CHECK(source_type IN ('Dhara', 'Naula', 'Other Spring', 'Unknown')),
      flow_status TEXT NOT NULL CHECK(flow_status IN ('Normal', 'Trickling', 'Completely Dried', 'Unable to determine')),
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      location_source TEXT NOT NULL CHECK(location_source IN ('GPS', 'Manual Pin')),
      gps_accuracy REAL,
      observation_timestamp TEXT NOT NULL,
      submission_timestamp TEXT NOT NULL,
      photo_url TEXT NOT NULL,
      photo_file_id TEXT,
      photo_storage_type TEXT DEFAULT 'local',
      visible_erosion INTEGER DEFAULT 0,
      construction_nearby INTEGER DEFAULT 0,
      discoloration_debris INTEGER DEFAULT 0,
      recent_rainfall INTEGER DEFAULT 0,
      user_notes TEXT,
      reporter_type TEXT DEFAULT 'public' CHECK(reporter_type IN ('public', 'volunteer', 'official')),
      reporter_contact TEXT,
      review_status TEXT DEFAULT 'Awaiting Verification' CHECK(review_status IN ('Awaiting Verification', 'Verified', 'Flagged', 'Rejected')),
      reviewer_id TEXT,
      verification_timestamp TEXT,
      risk_category TEXT DEFAULT 'Unknown' CHECK(risk_category IN ('Low', 'Medium', 'High', 'Critical', 'Unknown')),
      risk_explanation TEXT,
      internal_reviewer_notes TEXT,
      consent_version TEXT DEFAULT 'v1.0',
      schema_version TEXT DEFAULT '2026.1',
      is_demo INTEGER DEFAULT 0,
      ai_analysis TEXT,
      FOREIGN KEY(spring_id) REFERENCES springs(id) ON DELETE SET NULL,
      FOREIGN KEY(reviewer_id) REFERENCES users(id) ON DELETE SET NULL
    );

    -- 4. FIELD VISITS & INSPECTIONS
    CREATE TABLE IF NOT EXISTS field_visits (
      id TEXT PRIMARY KEY,
      spring_id TEXT NOT NULL,
      report_id TEXT,
      assigned_officer TEXT NOT NULL,
      scheduled_date TEXT NOT NULL,
      visit_date TEXT,
      status TEXT DEFAULT 'Scheduled' CHECK(status IN ('Scheduled', 'Completed', 'Cancelled')),
      measured_discharge_lpm REAL,
      measurement_method TEXT CHECK(measurement_method IN ('Bucket & Stopwatch', 'V-Notch Weir', 'Current Meter', 'Flume', 'Visual Estimate', NULL)),
      water_temperature_c REAL,
      water_ph REAL,
      lab_sample_id TEXT,
      lab_results_ref TEXT,
      field_notes TEXT,
      potability_tested INTEGER DEFAULT 0,
      is_demo INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY(spring_id) REFERENCES springs(id) ON DELETE CASCADE,
      FOREIGN KEY(report_id) REFERENCES reports(id) ON DELETE SET NULL
    );

    -- 5. RESTORATION ACTIONS & INTERVENTIONS
    CREATE TABLE IF NOT EXISTS restoration_actions (
      id TEXT PRIMARY KEY,
      spring_id TEXT NOT NULL,
      title TEXT NOT NULL,
      intervention_type TEXT NOT NULL CHECK(intervention_type IN (
        'Catchment Protection',
        'Native Vegetation Afforestation',
        'Erosion Control & Check Dams',
        'Recharge Area Contour Trenches',
        'Spring-Shed Management',
        'Masonry Heritage Repair'
      )),
      description TEXT,
      assigned_organization TEXT NOT NULL,
      status TEXT DEFAULT 'Proposed' CHECK(status IN ('Proposed', 'In Progress', 'Completed', 'Under Monitoring')),
      start_date TEXT,
      target_completion_date TEXT,
      completion_date TEXT,
      pre_intervention_flow_lpm REAL,
      post_intervention_flow_lpm REAL,
      follow_up_notes TEXT,
      is_demo INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY(spring_id) REFERENCES springs(id) ON DELETE CASCADE
    );

    -- 6. EARLY WARNING & IN-APP NOTIFICATIONS
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      message TEXT NOT NULL,
      level TEXT NOT NULL CHECK(level IN ('info', 'warning', 'urgent')),
      target_role TEXT DEFAULT 'ALL',
      district TEXT,
      related_report_id TEXT,
      related_spring_id TEXT,
      is_read INTEGER DEFAULT 0,
      created_at TEXT NOT NULL
    );

    -- 7. AUDIT LOGS (Immutable tracking)
    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      action TEXT NOT NULL,
      actor_id TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      target_entity TEXT NOT NULL,
      target_id TEXT NOT NULL,
      ip_address TEXT,
      details TEXT,
      created_at TEXT NOT NULL
    );

    -- 8. INTEGRATION & SYNC STATUS
    CREATE TABLE IF NOT EXISTS sync_status (
      id TEXT PRIMARY KEY,
      service_name TEXT UNIQUE NOT NULL,
      status TEXT NOT NULL CHECK(status IN ('healthy', 'warning', 'unconfigured', 'error')),
      last_sync_timestamp TEXT,
      records_synced INTEGER DEFAULT 0,
      last_error_message TEXT,
      config_summary TEXT
    );

    -- INDEXES for high query performance
    CREATE INDEX IF NOT EXISTS idx_springs_district ON springs(district);
    CREATE INDEX IF NOT EXISTS idx_springs_source_type ON springs(source_type);
    CREATE INDEX IF NOT EXISTS idx_reports_spring_id ON reports(spring_id);
    CREATE INDEX IF NOT EXISTS idx_reports_district ON reports(district);
    CREATE INDEX IF NOT EXISTS idx_reports_flow_status ON reports(flow_status);
    CREATE INDEX IF NOT EXISTS idx_reports_review_status ON reports(review_status);
    CREATE INDEX IF NOT EXISTS idx_reports_is_demo ON reports(is_demo);
    CREATE INDEX IF NOT EXISTS idx_field_visits_spring_id ON field_visits(spring_id);
    CREATE INDEX IF NOT EXISTS idx_restorations_spring_id ON restoration_actions(spring_id);
    CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
  `);

  // Ensure default integration records exist
  const insertSync = db.prepare(`
    INSERT OR IGNORE INTO sync_status (id, service_name, status, last_sync_timestamp, records_synced, config_summary)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  insertSync.run('sync-gdrive', 'google_drive', 'unconfigured', null, 0, 'Local protected storage active (fallback mode)');
  insertSync.run('sync-gsheets', 'google_sheets', 'unconfigured', null, 0, 'Ready for Google Sheets API service account');
  insertSync.run('sync-ai', 'ai_vision', 'healthy', new Date().toISOString(), 0, 'Dhara Vision AI Advisory Engine active');
  insertSync.run('sync-database', 'database', 'healthy', new Date().toISOString(), 0, 'SQLite WAL mode with constraints and indexes');
}
