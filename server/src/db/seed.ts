import bcrypt from 'bcryptjs';
import { db } from './connection.js';
import { initDatabase } from './schema.js';

export function seedDatabase() {
  initDatabase();

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;

  const dateFreshNormal = new Date(now - 2 * dayMs).toISOString();
  const dateFreshTrickle = new Date(now - 4 * dayMs).toISOString();
  const dateFreshDry = new Date(now - 5 * dayMs).toISOString();
  const dateAwaiting = new Date(now - 2 * 60 * 60 * 1000).toISOString();
  const dateVerifiedHeritage = new Date(now - 6 * dayMs).toISOString();
  const dateStale = new Date(now - 75 * dayMs).toISOString();

  // 1. Seed standard demo users
  const defaultPassword = 'Password123!';
  const passwordHash = bcrypt.hashSync(defaultPassword, 10);

  const insertUser = db.prepare(`
    INSERT OR REPLACE INTO users (id, email, password_hash, full_name, role, district_jurisdiction, organization, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertUser.run(
    'usr-admin-01',
    'admin@dharadrop.uk.gov.in',
    passwordHash,
    'Dr. Sunita Rawat',
    'administrator',
    'ALL',
    'Uttarakhand Jal Sansthan & Water Resources Dept',
    new Date(now - 90 * dayMs).toISOString()
  );

  insertUser.run(
    'usr-reviewer-01',
    'reviewer.almora@dharadrop.uk.gov.in',
    passwordHash,
    'Rajesh Joshi',
    'reviewer',
    'Almora',
    'Uttarakhand Spring-shed Development Council',
    new Date(now - 60 * dayMs).toISOString()
  );

  insertUser.run(
    'usr-field-01',
    'field.officer@dharadrop.uk.gov.in',
    passwordHash,
    'Vikram Bisht',
    'field_officer',
    'Kumaon Division',
    'Panchayati Raj Field Verification Unit',
    new Date(now - 45 * dayMs).toISOString()
  );

  insertUser.run(
    'usr-volunteer-01',
    'volunteer.kamlesh@gmail.com',
    passwordHash,
    'Kamlesh Negi',
    'community_volunteer',
    'Chamoli',
    'Dhara Bachao Gram Sangathan',
    new Date(now - 30 * dayMs).toISOString()
  );

  // 2. Seed Springs
  const insertSpring = db.prepare(`
    INSERT OR REPLACE INTO springs (id, name, village, district, source_type, latitude, longitude, elevation_m, status, is_demo, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  // Spring 1: Syahi Devi Holy Dhara (Normal Flow)
  insertSpring.run(
    'SPR-ALM-001',
    'Syahi Devi Ancient Dhara',
    'Sheetlakhet',
    'Almora',
    'Dhara',
    29.6214,
    79.5482,
    1820,
    'active',
    1,
    new Date(now - 90 * dayMs).toISOString(),
    dateFreshNormal
  );

  // Spring 2: Binsar Forest Sanctuary Naula (Trickling Flow)
  insertSpring.run(
    'SPR-ALM-002',
    'Binsar Sanctuary Heritage Naula',
    'Binsar Gaon',
    'Almora',
    'Naula',
    29.7022,
    79.7541,
    2150,
    'intermittent',
    1,
    new Date(now - 80 * dayMs).toISOString(),
    dateFreshTrickle
  );

  // Spring 3: Ranikhet Cantonment Old Dhara (Completely Dried)
  insertSpring.run(
    'SPR-ALM-003',
    'Ranikhet Cantonment Old Dhara',
    'Kalika',
    'Almora',
    'Dhara',
    29.6582,
    79.4412,
    1740,
    'dry',
    1,
    new Date(now - 70 * dayMs).toISOString(),
    dateFreshDry
  );

  // Spring 4: Kausani Valley Dhara (Awaiting Verification)
  insertSpring.run(
    'SPR-BAG-001',
    'Kausani Valley Roadside Spring',
    'Chanoda',
    'Bageshwar',
    'Dhara',
    29.8512,
    79.6023,
    1890,
    'active',
    1,
    new Date(now - 10 * dayMs).toISOString(),
    dateAwaiting
  );

  // Spring 5: Mukteshwar Temple Ridge Naula (Verified Normal)
  insertSpring.run(
    'SPR-NAI-001',
    'Mukteshwar Ridge Traditional Naula',
    'Dhari',
    'Nainital',
    'Naula',
    29.4722,
    79.6478,
    2280,
    'active',
    1,
    new Date(now - 60 * dayMs).toISOString(),
    dateVerifiedHeritage
  );

  // Spring 6: Gwaldam Hillside Spring (Stale Observation - over 75 days old)
  insertSpring.run(
    'SPR-CHA-001',
    'Gwaldam Hillside Village Spring',
    'Gwaldam',
    'Chamoli',
    'Other Spring',
    30.0135,
    79.5662,
    1940,
    'intermittent',
    1,
    new Date(now - 100 * dayMs).toISOString(),
    dateStale
  );

  // Spring 7: Bageshwar Gomati Traditional Dhara (Canonical Field Reference)
  insertSpring.run(
    'SPR-BAG-6658',
    'Bageshwar Gomati Traditional Dhara',
    'Bageshwar Central',
    'Bageshwar',
    'Dhara',
    29.8377,
    79.7694,
    1004,
    'active',
    0,
    new Date(now - 14 * dayMs).toISOString(),
    dateFreshNormal
  );

  // 3. Seed Reports
  const insertReport = db.prepare(`
    INSERT OR REPLACE INTO reports (
      id, idempotency_key, spring_id, spring_name, village, district, source_type,
      flow_status, latitude, longitude, location_source, gps_accuracy,
      observation_timestamp, submission_timestamp, photo_url, photo_file_id,
      photo_storage_type, visible_erosion, construction_nearby, discoloration_debris,
      recent_rainfall, user_notes, reporter_type, reporter_contact, review_status,
      reviewer_id, verification_timestamp, risk_category, risk_explanation,
      internal_reviewer_notes, consent_version, schema_version, is_demo, ai_analysis
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?
    )
  `);

  // Demo Report 1: Normal Flow, Verified (Fresh)
  insertReport.run(
    'RPT-DEMO-001',
    'idemp-demo-001',
    'SPR-ALM-001',
    'Syahi Devi Ancient Dhara',
    'Sheetlakhet',
    'Almora',
    'Dhara',
    'Normal',
    29.6214,
    79.5482,
    'GPS',
    4.5,
    dateFreshNormal,
    dateFreshNormal,
    '/uploads/demo_spring_normal.jpg',
    'drv-file-normal-01',
    'local',
    0,
    0,
    0,
    1,
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. Clear steady mountain stream discharge observed at stone spout. Water is utilized by local villagers.',
    'volunteer',
    'volunteer.kamlesh@gmail.com',
    'Verified',
    'usr-reviewer-01',
    dateFreshNormal,
    'Low',
    'Stable flow observed from dense oak forest catchment. No immediate threat detected.',
    'Verified with local Gram Panchayat water committee records.',
    'v1.0',
    '2026.1',
    1,
    JSON.stringify({
      model: 'Dhara-Vision-Advisory-v2',
      confidence: 0.92,
      features: ['Visible steady water flow at carved stone spout', 'Dense moss on natural rock', 'No visible trash or construction debris'],
      uncertainty: 'Low uncertainty on surface flow presence.',
      disclaimer: 'Advisory only. Cannot establish microbial or chemical potability. Laboratory test required.'
    })
  );

  // Demo Report 2: Trickling Flow, Flagged (Fresh)
  insertReport.run(
    'RPT-DEMO-002',
    'idemp-demo-002',
    'SPR-ALM-002',
    'Binsar Sanctuary Heritage Naula',
    'Binsar Gaon',
    'Almora',
    'Naula',
    'Trickling',
    29.7022,
    79.7541,
    'GPS',
    6.2,
    dateFreshTrickle,
    dateFreshTrickle,
    '/uploads/demo_naula_trickling.jpg',
    'drv-file-trickle-02',
    'local',
    1,
    0,
    1,
    0,
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. Stone tank water level is severely reduced. Inflow from aquifer is barely dripping.',
    'public',
    null,
    'Flagged',
    'usr-reviewer-01',
    dateFreshTrickle,
    'Medium',
    'Noticeable discharge drop compared to historical baseline. Debris blocking recharge channel.',
    'Scheduled for priority field inspection and desilting.',
    'v1.0',
    '2026.1',
    1,
    JSON.stringify({
      model: 'Dhara-Vision-Advisory-v2',
      confidence: 0.85,
      features: ['Low water volume in stone cistern', 'Dry leaves and sediment accumulating on bed', 'Minor cracks on stone masonry'],
      uncertainty: 'Moderate uncertainty regarding whether obstruction is internal or recharge-related.',
      disclaimer: 'Advisory only. Subsurface aquifer yield cannot be determined from photograph.'
    })
  );

  // Demo Report 3: Completely Dried (Fresh)
  insertReport.run(
    'RPT-DEMO-003',
    'idemp-demo-003',
    'SPR-ALM-003',
    'Ranikhet Cantonment Old Dhara',
    'Kalika',
    'Almora',
    'Dhara',
    'Completely Dried',
    29.6582,
    79.4412,
    'Manual Pin',
    null,
    dateFreshDry,
    dateFreshDry,
    '/uploads/demo_dhara_dry.jpg',
    'drv-file-dry-03',
    'local',
    1,
    1,
    1,
    0,
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. The spring spout has dried completely for the third straight week. Road widening uphill observed.',
    'public',
    null,
    'Verified',
    'usr-reviewer-01',
    dateFreshDry,
    'Critical',
    'Spring completely dry; uphill excavation suspected of breaching fractured rock recharge layer.',
    'URGENT: Hydrogeologist inspection assigned. Recommended emergency spring-shed recharge trenching.',
    'v1.0',
    '2026.1',
    1,
    JSON.stringify({
      model: 'Dhara-Vision-Advisory-v2',
      confidence: 0.95,
      features: ['Completely dry stone mouth and runnel', 'Exposed fractured bedrock with recent earth disturbance uphill', 'Accumulated dust and dry gravel'],
      uncertainty: 'Low uncertainty that surface water is absent.',
      disclaimer: 'Advisory only. Landslide risk or subsurface aquifer damage requires geotechnical engineering assessment.'
    })
  );

  // Demo Report 4: Awaiting Verification
  insertReport.run(
    'RPT-DEMO-004',
    'idemp-demo-004',
    'SPR-BAG-001',
    'Kausani Valley Roadside Spring',
    'Chanoda',
    'Bageshwar',
    'Dhara',
    'Normal',
    29.8512,
    79.6023,
    'GPS',
    3.8,
    dateAwaiting,
    dateAwaiting,
    '/uploads/demo_spring_new.jpg',
    'drv-file-await-04',
    'local',
    0,
    0,
    0,
    0,
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. Newly submitted report by visiting student group. Water flows freely from stone lion face spout.',
    'public',
    'student.group@hnbgu.ac.in',
    'Awaiting Verification',
    null,
    null,
    'Unknown',
    'Awaiting assigned reviewer validation against local spring census.',
    null,
    'v1.0',
    '2026.1',
    1,
    JSON.stringify({
      model: 'Dhara-Vision-Advisory-v2',
      confidence: 0.88,
      features: ['Active water runnel visible', 'Clean stone structure', 'Healthy natural vegetation in immediate vicinity'],
      uncertainty: 'Requires field verification for spring identity confirmation.',
      disclaimer: 'Advisory only. Image analysis does not prove biological safety of water.'
    })
  );

  // Demo Report 5: Verified Report
  insertReport.run(
    'RPT-DEMO-005',
    'idemp-demo-005',
    'SPR-NAI-001',
    'Mukteshwar Ridge Traditional Naula',
    'Dhari',
    'Nainital',
    'Naula',
    'Normal',
    29.4722,
    79.6478,
    'GPS',
    5.1,
    dateVerifiedHeritage,
    dateVerifiedHeritage,
    '/uploads/demo_naula_heritage.jpg',
    'drv-file-verif-05',
    'local',
    0,
    0,
    0,
    1,
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. Traditional 14th century architectural roofed naula. Water crystal clear and full to overflow channel.',
    'volunteer',
    'volunteer.kamlesh@gmail.com',
    'Verified',
    'usr-reviewer-01',
    dateVerifiedHeritage,
    'Low',
    'Pristine condition maintained by village Van Panchayat.',
    'Heritage structure and catchment area both well maintained.',
    'v1.0',
    '2026.1',
    1,
    JSON.stringify({
      model: 'Dhara-Vision-Advisory-v2',
      confidence: 0.94,
      features: ['Intact historic stone temple-style roof', 'Clear water body inside chamber', 'No organic or chemical contamination cues'],
      uncertainty: 'High certainty of structure integrity.',
      disclaimer: 'Advisory only. Field testing mandatory before declaring potable.'
    })
  );

  // Demo Report 6: Stale Observation (>60 days old)
  insertReport.run(
    'RPT-DEMO-006',
    'idemp-demo-006',
    'SPR-CHA-001',
    'Gwaldam Hillside Village Spring',
    'Gwaldam',
    'Chamoli',
    'Other Spring',
    'Trickling',
    30.0135,
    79.5662,
    'GPS',
    7.0,
    dateStale,
    dateStale,
    '/uploads/demo_stale_spring.jpg',
    'drv-file-stale-06',
    'local',
    0,
    0,
    0,
    0,
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. Observation is older than 60 days. Spring condition is considered stale and requires reassessment.',
    'public',
    null,
    'Verified',
    'usr-reviewer-01',
    dateStale,
    'Medium',
    'Observation is stale (>60 days old). Spring health status needs fresh field confirmation.',
    'Fresh seasonal observation requested from Chamoli field volunteers.',
    'v1.0',
    '2026.1',
    1,
    JSON.stringify({
      model: 'Dhara-Vision-Advisory-v2',
      confidence: 0.80,
      features: ['Narrow trickle from pipe fitting', 'Winter foliage'],
      uncertainty: 'High temporal uncertainty due to elapsed time (>60 days).',
      disclaimer: 'Advisory only. Data expired for operational planning.'
    })
  );

  // Canonical Field Observation: Bageshwar Traditional Dhara (RPT-665858-FA60)
  insertReport.run(
    'RPT-665858-FA60',
    'idemp-bageshwar-canonical-6658',
    'SPR-BAG-6658',
    'Bageshwar Gomati Traditional Dhara',
    'Bageshwar Central',
    'Bageshwar',
    'Dhara',
    'Normal',
    29.8377,
    79.7694,
    'GPS',
    5.0,
    dateFreshNormal,
    dateFreshNormal,
    '/uploads/demo_spring_new.jpg',
    'supa-bageshwar-canonical',
    'supabase',
    0,
    0,
    0,
    0,
    'Verified field observation: Steady Himalayan spring flow discharging through traditional stone spout near Gomati basin.',
    'volunteer',
    'volunteer.bageshwar@dharadrop.uk.gov.in',
    'Verified',
    'usr-reviewer-01',
    dateFreshNormal,
    'Low',
    'Active perennial mountain spring with steady discharge and intact stone masonry catchment.',
    'Hydrological baseline confirmed with local water governance board.',
    'v1.0',
    '2026.1',
    0,
    JSON.stringify({
      model: 'Dhara-Vision-Advisory-v2',
      confidence: 0.94,
      features: ['Active water discharge through carved stone spout', 'Intact stone masonry structure', 'Clear mountain spring discharge'],
      uncertainty: 'Low uncertainty on perennial spring discharge.',
      disclaimer: 'Advisory only. Cannot establish microbial or chemical potability. Laboratory test required.'
    })
  );

  // 4. Example Field Inspection (Demo Requirement 7)
  const insertVisit = db.prepare(`
    INSERT OR REPLACE INTO field_visits (
      id, spring_id, report_id, assigned_officer, scheduled_date, visit_date,
      status, measured_discharge_lpm, measurement_method, water_temperature_c,
      water_ph, lab_sample_id, lab_results_ref, field_notes, potability_tested, is_demo, created_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?, ?
    )
  `);

  insertVisit.run(
    'VIS-DEMO-001',
    'SPR-ALM-001',
    'RPT-DEMO-001',
    'Vikram Bisht (Field Verification Unit)',
    new Date(now - 1 * dayMs).toISOString(),
    new Date(now - 1 * dayMs).toISOString(),
    'Completed',
    4.2, // Measured discharge in Litres per Minute
    'Bucket & Stopwatch',
    12.4,
    7.2,
    'LAB-UK-2026-8841',
    'https://jal-jeevan.uk.gov.in/lab/results/8841',
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. Field verification conducted with calibrated 10L bucket. Flow timing: 142.8 seconds for 10 Litres = 4.2 L/min. pH is neutral at 7.2. Water sample collected for coliform bacteriological testing at Almora District Water Testing Laboratory.',
    1,
    1,
    new Date(now - 2 * dayMs).toISOString()
  );

  // 5. Example Restoration Action (Demo Requirement 8)
  const insertRestoration = db.prepare(`
    INSERT OR REPLACE INTO restoration_actions (
      id, spring_id, title, intervention_type, description,
      assigned_organization, status, start_date, target_completion_date,
      completion_date, pre_intervention_flow_lpm, post_intervention_flow_lpm,
      follow_up_notes, is_demo, created_at
    ) VALUES (
      ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?,
      ?, ?, ?
    )
  `);

  insertRestoration.run(
    'RES-DEMO-001',
    'SPR-ALM-002',
    'Binsar Recharge-Shed Broadleaf Afforestation & Trenching',
    'Recharge Area Contour Trenches',
    'DEMO DATA — NOT A REAL FIELD OBSERVATION. Community-driven revival of Binsar Naula recharge zone. Construction of 120 staggered dry-stone contour trenches and planting 450 native Banjh Oak (Quercus leucotrichophora) and Utis (Alnus nepalensis) saplings on the upslope recharge area to improve percolation.',
    'Almora Gram Van Panchayat & Central Himalayan Environment Association',
    'In Progress',
    new Date(now - 40 * dayMs).toISOString(),
    new Date(now + 60 * dayMs).toISOString(),
    null,
    0.8,
    null,
    'Spring-shed mapped with geomorphic study. First batch of 60 contour trenches completed.',
    1,
    new Date(now - 45 * dayMs).toISOString()
  );

  // 6. Seed Notifications & Audit Logs
  const insertNotification = db.prepare(`
    INSERT OR REPLACE INTO notifications (id, title, message, level, target_role, district, related_report_id, related_spring_id, is_read, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertNotification.run(
    'NOTIF-001',
    'Critical Flow Decline: Ranikhet Cantonment Dhara',
    'Report RPT-DEMO-003 reports completely dry spring in Kalika, Almora. Urgent inspection assigned.',
    'urgent',
    'reviewer',
    'Almora',
    'RPT-DEMO-003',
    'SPR-ALM-003',
    0,
    new Date().toISOString()
  );

  insertNotification.run(
    'NOTIF-002',
    'New Report Awaiting Verification',
    'Report RPT-DEMO-004 submitted for Kausani Valley Roadside Spring, Bageshwar.',
    'info',
    'reviewer',
    'Bageshwar',
    'RPT-DEMO-004',
    'SPR-BAG-001',
    0,
    new Date().toISOString()
  );

  const insertAudit = db.prepare(`
    INSERT OR REPLACE INTO audit_logs (id, action, actor_id, actor_role, target_entity, target_id, ip_address, details, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertAudit.run(
    'AUD-001',
    'SYSTEM_INIT',
    'SYSTEM',
    'system',
    'DATABASE',
    'GLOBAL',
    '127.0.0.1',
    JSON.stringify({ event: 'Database initialized and seeded with 8 demo records' }),
    new Date().toISOString()
  );

  insertAudit.run(
    'AUD-002',
    'REPORT_VERIFIED',
    'usr-reviewer-01',
    'reviewer',
    'REPORT',
    'RPT-DEMO-001',
    '127.0.0.1',
    JSON.stringify({ review_status: 'Verified', risk_category: 'Low', reviewer: 'Rajesh Joshi' }),
    dateFreshNormal
  );
}

if (process.argv[1] && process.argv[1].endsWith('seed.ts')) {
  seedDatabase();
}
