import { Router, Request, Response } from 'express';
import { db } from '../db/connection.js';
import { upload } from '../middleware/upload.js';
import { submissionLimiter } from '../middleware/rateLimiter.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { storePhotograph } from '../services/driveService.js';
import { analyzeSpringImage } from '../services/aiVisionService.js';
import { createNotification } from '../services/notificationService.js';
import { logAudit } from '../services/auditService.js';
import { UTTARAKHAND_DISTRICTS } from '../config.js';
import {
  persistJsonToCloud,
  fetchJsonFromCloud,
  backupSqliteToCloud,
  syncReportsFromCloud,
  PersistentReportRecord
} from '../services/dbSyncService.js';
import crypto from 'crypto';

const router = Router();

// Submit a new crowd-sourced spring report
router.post('/', submissionLimiter, upload.single('photo'), async (req: Request, res: Response) => {
  try {
    const {
      springId,
      springName,
      village,
      district,
      sourceType,
      flowStatus,
      latitude,
      longitude,
      locationSource,
      gpsAccuracy,
      observationTimestamp,
      visibleErosion,
      constructionNearby,
      discolorationDebris,
      recentRainfall,
      userNotes,
      reporterContact,
      consentVersion,
      idempotencyKey,
      isDemo
    } = req.body;

    // 1. Idempotency protection against network retries
    if (idempotencyKey) {
      const existingReport = db.prepare('SELECT * FROM reports WHERE idempotency_key = ?').get(idempotencyKey) as any;
      if (existingReport) {
        return res.status(200).json({
          message: 'Report already successfully submitted (idempotent request)',
          report: existingReport,
          isDuplicateHandled: true
        });
      }
    }

    // 2. Validate required photograph
    if (!req.file) {
      return res.status(400).json({
        error: 'Photograph required',
        message: 'A clear ground photograph of the spring outlet is required to submit a health report.'
      });
    }

    // 3. Validate required metadata
    if (!springName || !village || !district || !sourceType || !flowStatus) {
      return res.status(400).json({
        error: 'Missing required fields',
        message: 'Spring name, village, district, source type, and flow condition are mandatory.'
      });
    }

    // Validate district is in Uttarakhand
    if (!UTTARAKHAND_DISTRICTS.includes(district as any)) {
      return res.status(400).json({
        error: 'Invalid district',
        message: `District must be one of Uttarakhand's 13 districts: ${UTTARAKHAND_DISTRICTS.join(', ')}`
      });
    }

    // Validate Flow Status
    const allowedFlows = ['Normal', 'Trickling', 'Completely Dried', 'Unable to determine'];
    if (!allowedFlows.includes(flowStatus)) {
      return res.status(400).json({
        error: 'Invalid flow condition',
        message: `Flow condition must be one of: ${allowedFlows.join(', ')}`
      });
    }

    // Validate Coordinates
    const latNum = parseFloat(latitude);
    const lonNum = parseFloat(longitude);
    if (isNaN(latNum) || isNaN(lonNum)) {
      return res.status(400).json({
        error: 'Invalid coordinates',
        message: 'Valid numeric latitude and longitude must be captured.'
      });
    }

    if (latNum < 28.0 || latNum > 32.5 || lonNum < 77.0 || lonNum > 82.0) {
      return res.status(400).json({
        error: 'Coordinates outside Uttarakhand region',
        message: `Reported location (${latNum.toFixed(4)}, ${lonNum.toFixed(4)}) is outside the Uttarakhand Himalayan monitoring zone (28.0°–32.5° N, 77.0°–82.0° E).`
      });
    }

    // 4. Save photo through Drive / Local Storage service
    const storedPhoto = await storePhotograph(
      req.file.filename,
      req.file.path,
      req.file.mimetype
    );

    // 5. Run AI Vision Advisory analysis
    const aiAnalysis = await analyzeSpringImage(req.file.path, {
      reportedFlow: flowStatus,
      visibleErosion: visibleErosion === 'true' || visibleErosion === true,
      constructionNearby: constructionNearby === 'true' || constructionNearby === true,
      discolorationDebris: discolorationDebris === 'true' || discolorationDebris === true,
      isDemo: isDemo === 'true' || isDemo === true
    });

    // 6. Resolve or create Spring entity
    let linkedSpringId = springId;
    const now = new Date().toISOString();

    if (!linkedSpringId) {
      // Check if spring with exact name & village already exists
      const existingSpring = db.prepare(`
        SELECT id FROM springs
        WHERE lower(trim(name)) = lower(trim(?)) AND lower(trim(village)) = lower(trim(?)) AND district = ?
      `).get(springName, village, district) as any;

      if (existingSpring) {
        linkedSpringId = existingSpring.id;
      } else {
        const districtPrefix = district.slice(0, 3).toUpperCase();
        linkedSpringId = `SPR-${districtPrefix}-${Date.now().toString().slice(-4)}`;
        db.prepare(`
          INSERT INTO springs (id, name, village, district, source_type, latitude, longitude, status, is_demo, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          linkedSpringId,
          springName.trim(),
          village.trim(),
          district,
          sourceType,
          latNum,
          lonNum,
          flowStatus === 'Completely Dried' ? 'dry' : flowStatus === 'Trickling' ? 'intermittent' : 'active',
          isDemo === 'true' || isDemo === true ? 1 : 0,
          now,
          now
        );
      }
    }

    // 7. Generate canonical Report ID
    const reportId = `RPT-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
    const subTimestamp = new Date().toISOString();
    const obsTimestamp = observationTimestamp || subTimestamp;

    // 8. Insert canonical report
    const insertStmt = db.prepare(`
      INSERT INTO reports (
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

    insertStmt.run(
      reportId,
      idempotencyKey || `auto-${reportId}`,
      linkedSpringId,
      springName.trim(),
      village.trim(),
      district,
      sourceType,
      flowStatus,
      latNum,
      lonNum,
      locationSource === 'Manual Pin' ? 'Manual Pin' : 'GPS',
      gpsAccuracy ? parseFloat(gpsAccuracy) : null,
      obsTimestamp,
      subTimestamp,
      storedPhoto.photoUrl,
      storedPhoto.fileId,
      storedPhoto.storageType,
      visibleErosion === 'true' || visibleErosion === true ? 1 : 0,
      constructionNearby === 'true' || constructionNearby === true ? 1 : 0,
      discolorationDebris === 'true' || discolorationDebris === true ? 1 : 0,
      recentRainfall === 'true' || recentRainfall === true ? 1 : 0,
      userNotes ? userNotes.trim() : null,
      req.user?.role === 'community_volunteer'
        ? 'volunteer'
        : req.user?.role === 'field_officer' || req.user?.role === 'administrator' || req.user?.role === 'reviewer'
        ? 'official'
        : ['public', 'volunteer', 'official'].includes(req.user?.role as any)
        ? req.user?.role
        : 'public',
      reporterContact ? reporterContact.trim() : null,
      'Awaiting Verification',
      null,
      null,
      flowStatus === 'Completely Dried' ? 'High' : 'Unknown',
      flowStatus === 'Completely Dried' ? 'Urgent triage: Spring reported completely dried' : null,
      null,
      consentVersion || 'v1.0',
      '2026.1',
      isDemo === 'true' || isDemo === true ? 1 : 0,
      JSON.stringify(aiAnalysis)
    );

    // 9. Dispatch alerts & in-app notifications
    if (flowStatus === 'Completely Dried') {
      createNotification({
        title: `URGENT: Dry Spring Reported in ${village}, ${district}`,
        message: `Spring "${springName}" (${sourceType}) was reported completely dried by community member. Urgent field inspection required.`,
        level: 'urgent',
        targetRole: 'reviewer',
        district,
        relatedReportId: reportId,
        relatedSpringId: linkedSpringId
      });
    } else if (flowStatus === 'Trickling') {
      createNotification({
        title: `Flow Decline Alert: ${springName}`,
        message: `Report indicates trickling flow for spring in ${village}, ${district}.`,
        level: 'warning',
        targetRole: 'reviewer',
        district,
        relatedReportId: reportId,
        relatedSpringId: linkedSpringId
      });
    } else {
      createNotification({
        title: `New Report Awaiting Verification: ${springName}`,
        message: `A new observation was submitted for ${springName} (${village}, ${district}).`,
        level: 'info',
        targetRole: 'reviewer',
        district,
        relatedReportId: reportId,
        relatedSpringId: linkedSpringId
      });
    }

    // 10. Audit logging
    logAudit({
      action: 'REPORT_SUBMITTED',
      actorId: req.user?.id || 'PUBLIC_USER',
      actorRole: req.user?.role || 'public_reporter',
      targetEntity: 'REPORT',
      targetId: reportId,
      ipAddress: req.ip || '127.0.0.1',
      details: {
        springName,
        flowStatus,
        district,
        locationSource,
        hasPhoto: true,
        isDemo: isDemo === 'true' || isDemo === true
      }
    });

    const savedReport = db.prepare('SELECT * FROM reports WHERE id = ?').get(reportId) as any;

    // Asynchronously persist to Supabase Cloud Storage for durable serverless persistence
    try {
      await persistJsonToCloud(`data/reports/${reportId}.json`, savedReport);
      backupSqliteToCloud().catch(() => {});
    } catch (persistErr) {
      console.warn('Cloud persistence error:', persistErr);
    }

    return res.status(201).json({
      message: 'Report submitted and securely persisted to canonical database.',
      reportId,
      initialStatus: 'Awaiting Verification',
      report: savedReport,
      aiAdvisory: aiAnalysis
    });

  } catch (error: any) {
    console.error('Submission error:', error);
    return res.status(500).json({
      error: 'Submission failed',
      message: error?.message || 'A server error occurred while persisting the report. Please try again.'
    });
  }
});

// List all reports with search, filters, and privacy-preserving coordinate fuzzing
router.get('/', async (req: Request, res: Response) => {
  // Sync persistent cloud reports if needed
  try {
    const localCount = (db.prepare('SELECT COUNT(*) as c FROM reports').get() as any)?.c || 0;
    if (localCount <= 6) {
      await syncReportsFromCloud();
    }
  } catch {}

  const { district, village, flow_status, review_status, source_type, is_demo, freshness } = req.query;

  let query = 'SELECT * FROM reports WHERE 1=1';
  const params: any[] = [];

  if (district && district !== 'ALL') {
    query += ' AND district = ?';
    params.push(district);
  }

  if (village) {
    query += ' AND village LIKE ?';
    params.push(`%${village}%`);
  }

  if (flow_status && flow_status !== 'ALL') {
    query += ' AND flow_status = ?';
    params.push(flow_status);
  }

  if (review_status && review_status !== 'ALL') {
    query += ' AND review_status = ?';
    params.push(review_status);
  }

  if (source_type && source_type !== 'ALL') {
    query += ' AND source_type = ?';
    params.push(source_type);
  }

  if (is_demo === '0' || is_demo === 'false') {
    query += ' AND is_demo = 0';
  }

  query += ' ORDER BY submission_timestamp DESC';

  const reports = db.prepare(query).all(...params) as any[];

  const isPrivileged = req.user && ['reviewer', 'field_officer', 'administrator'].includes(req.user.role);
  const now = Date.now();

  const sanitizedReports = reports.map(r => {
    let parsedAi = null;
    try {
      if (r.ai_analysis) parsedAi = JSON.parse(r.ai_analysis);
    } catch {}

    const obsAgeDays = Math.floor((now - new Date(r.observation_timestamp).getTime()) / (1000 * 60 * 60 * 24));
    let calculatedFreshness = 'fresh';
    if (obsAgeDays > 60) calculatedFreshness = 'stale';
    else if (obsAgeDays > 30) calculatedFreshness = 'aging';

    // Filter by freshness if requested
    if (freshness && freshness !== 'ALL' && freshness !== calculatedFreshness) {
      return null;
    }

    // Public users: Redact reporter contact and fuzz coordinates to ~0.01 deg to protect sensitive locations
    return {
      ...r,
      latitude: isPrivileged ? r.latitude : Math.round(r.latitude * 100) / 100,
      longitude: isPrivileged ? r.longitude : Math.round(r.longitude * 100) / 100,
      isCoordinateFuzzed: !isPrivileged,
      reporter_contact: isPrivileged ? r.reporter_contact : (r.reporter_contact ? '[Protected]' : null),
      internal_reviewer_notes: isPrivileged ? r.internal_reviewer_notes : null,
      ai_analysis: parsedAi,
      obsAgeDays,
      calculatedFreshness
    };
  }).filter(Boolean);

  return res.json({ reports: sanitizedReports });
});

// Get single report
router.get('/:id', async (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  let report = db.prepare('SELECT * FROM reports WHERE id = ?').get(id) as any;

  if (!report) {
    // Attempt restoring from Supabase persistent cloud store
    const cloudReport = await fetchJsonFromCloud<PersistentReportRecord>(`data/reports/${id}.json`);
    if (cloudReport && cloudReport.id) {
      try {
        db.prepare(`
          INSERT OR REPLACE INTO reports (
            id, idempotency_key, spring_id, spring_name, village, district, source_type,
            flow_status, latitude, longitude, location_source, gps_accuracy,
            observation_timestamp, submission_timestamp, photo_url, photo_file_id,
            photo_storage_type, visible_erosion, construction_nearby, discoloration_debris,
            recent_rainfall, user_notes, reporter_type, reporter_contact,
            review_status, reviewer_id, verification_timestamp, risk_category,
            risk_explanation, internal_reviewer_notes, consent_version, schema_version,
            is_demo, ai_analysis
          ) VALUES (
            @id, @idempotency_key, @spring_id, @spring_name, @village, @district, @source_type,
            @flow_status, @latitude, @longitude, @location_source, @gps_accuracy,
            @observation_timestamp, @submission_timestamp, @photo_url, @photo_file_id,
            @photo_storage_type, @visible_erosion, @construction_nearby, @discoloration_debris,
            @recent_rainfall, @user_notes, @reporter_type, @reporter_contact,
            @review_status, @reviewer_id, @verification_timestamp, @risk_category,
            @risk_explanation, @internal_reviewer_notes, @consent_version, @schema_version,
            @is_demo, @ai_analysis
          )
        `).run(cloudReport);
        report = cloudReport;
      } catch {
        report = cloudReport;
      }
    }
  }

  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }

  const isPrivileged = req.user && ['reviewer', 'field_officer', 'administrator'].includes(req.user.role);

  let parsedAi = null;
  try {
    if (report.ai_analysis) parsedAi = JSON.parse(report.ai_analysis);
  } catch {}

  const sanitized = {
    ...report,
    latitude: isPrivileged ? report.latitude : Math.round(report.latitude * 100) / 100,
    longitude: isPrivileged ? report.longitude : Math.round(report.longitude * 100) / 100,
    isCoordinateFuzzed: !isPrivileged,
    reporter_contact: isPrivileged ? report.reporter_contact : (report.reporter_contact ? '[Protected]' : null),
    internal_reviewer_notes: isPrivileged ? report.internal_reviewer_notes : null,
    ai_analysis: parsedAi
  };

  return res.json({ report: sanitized });
});

// Verify, Flag, or Reject a report (Role-protected: Reviewer, Field Officer, Admin)
router.put('/:id/verify', requireAuth, requireRole(['reviewer', 'field_officer', 'administrator']), (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const { reviewStatus, riskCategory, riskExplanation, internalNotes } = req.body;

  const validStatuses = ['Verified', 'Flagged', 'Rejected', 'Awaiting Verification'];
  if (!validStatuses.includes(reviewStatus)) {
    return res.status(400).json({ error: `Invalid review status. Allowed: ${validStatuses.join(', ')}` });
  }

  const report = db.prepare('SELECT * FROM reports WHERE id = ?').get(id) as any;
  if (!report) {
    return res.status(404).json({ error: 'Report not found' });
  }

  const reviewerId = req.user!.id;
  const verificationTime = new Date().toISOString();

  const stmt = db.prepare(`
    UPDATE reports
    SET review_status = ?,
        risk_category = ?,
        risk_explanation = ?,
        internal_reviewer_notes = ?,
        reviewer_id = ?,
        verification_timestamp = ?
    WHERE id = ?
  `);

  stmt.run(
    reviewStatus,
    riskCategory || report.risk_category || 'Unknown',
    riskExplanation || report.risk_explanation || null,
    internalNotes !== undefined ? internalNotes : report.internal_reviewer_notes,
    reviewerId,
    verificationTime,
    id
  );

  // If report verified as completely dried, update linked spring status
  if (reviewStatus === 'Verified' && report.spring_id) {
    const newStatus = report.flow_status === 'Completely Dried' ? 'dry' : report.flow_status === 'Trickling' ? 'intermittent' : 'active';
    db.prepare('UPDATE springs SET status = ?, updated_at = ? WHERE id = ?').run(newStatus, verificationTime, report.spring_id);
  }

  // Audit log
  logAudit({
    action: `REPORT_${reviewStatus.toUpperCase()}`,
    actorId: reviewerId,
    actorRole: req.user!.role,
    targetEntity: 'REPORT',
    targetId: id,
    ipAddress: req.ip || '127.0.0.1',
    details: {
      previousStatus: report.review_status,
      newStatus: reviewStatus,
      riskCategory,
      internalNotes
    }
  });

  const updatedReport = db.prepare('SELECT * FROM reports WHERE id = ?').get(id);

  // Sync updated status to Supabase persistent cloud store
  try {
    persistJsonToCloud(`data/reports/${id}.json`, updatedReport).catch(() => {});
    backupSqliteToCloud().catch(() => {});
  } catch {}

  return res.json({
    message: `Report status successfully updated to "${reviewStatus}".`,
    report: updatedReport
  });
});

export default router;
