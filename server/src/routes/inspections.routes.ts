import { Router, Request, Response } from 'express';
import { db } from '../db/connection.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAudit } from '../services/auditService.js';
import crypto from 'crypto';

const router = Router();

// List field inspections
router.get('/', (req: Request, res: Response) => {
  const { spring_id, status } = req.query;

  let query = `
    SELECT v.*, s.name as spring_name, s.village, s.district, s.source_type
    FROM field_visits v
    JOIN springs s ON v.spring_id = s.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (spring_id) {
    query += ' AND v.spring_id = ?';
    params.push(spring_id);
  }

  if (status && status !== 'ALL') {
    query += ' AND v.status = ?';
    params.push(status);
  }

  query += ' ORDER BY v.scheduled_date DESC';

  const visits = db.prepare(query).all(...params);
  return res.json({ inspections: visits });
});

// Schedule new field inspection (Reviewer, Field Officer, Admin)
router.post('/', requireAuth, requireRole(['reviewer', 'field_officer', 'administrator']), (req: Request, res: Response) => {
  const { springId, reportId, assignedOfficer, scheduledDate, notes } = req.body;

  if (!springId || !assignedOfficer || !scheduledDate) {
    return res.status(400).json({ error: 'Spring ID, assigned officer, and scheduled date are required' });
  }

  const spring = db.prepare('SELECT id FROM springs WHERE id = ?').get(springId);
  if (!spring) {
    return res.status(404).json({ error: 'Spring not found' });
  }

  const id = `VIS-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO field_visits (
      id, spring_id, report_id, assigned_officer, scheduled_date,
      status, field_notes, created_at
    ) VALUES (?, ?, ?, ?, ?, 'Scheduled', ?, ?)
  `);

  stmt.run(id, springId, reportId || null, assignedOfficer.trim(), scheduledDate, notes || null, now);

  logAudit({
    action: 'INSPECTION_SCHEDULED',
    actorId: req.user!.id,
    actorRole: req.user!.role,
    targetEntity: 'FIELD_VISIT',
    targetId: id,
    ipAddress: req.ip || '127.0.0.1',
    details: { springId, assignedOfficer, scheduledDate }
  });

  const created = db.prepare('SELECT * FROM field_visits WHERE id = ?').get(id);
  return res.status(201).json({ message: 'Field inspection scheduled successfully', inspection: created });
});

// Complete inspection and record measured discharge & sampling info
router.put('/:id', requireAuth, requireRole(['reviewer', 'field_officer', 'administrator']), (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const {
    visitDate,
    status,
    measuredDischargeLpm,
    measurementMethod,
    waterPh,
    waterTemperatureC,
    labSampleId,
    labResultsRef,
    fieldNotes,
    potabilityTested
  } = req.body;

  const visit = db.prepare('SELECT * FROM field_visits WHERE id = ?').get(id) as any;
  if (!visit) {
    return res.status(404).json({ error: 'Field inspection not found' });
  }

  const stmt = db.prepare(`
    UPDATE field_visits
    SET visit_date = ?,
        status = ?,
        measured_discharge_lpm = ?,
        measurement_method = ?,
        water_ph = ?,
        water_temperature_c = ?,
        lab_sample_id = ?,
        lab_results_ref = ?,
        field_notes = ?,
        potability_tested = ?
    WHERE id = ?
  `);

  stmt.run(
    visitDate || new Date().toISOString(),
    status || 'Completed',
    measuredDischargeLpm !== undefined ? Number(measuredDischargeLpm) : visit.measured_discharge_lpm,
    measurementMethod || visit.measurement_method,
    waterPh !== undefined ? Number(waterPh) : visit.water_ph,
    waterTemperatureC !== undefined ? Number(waterTemperatureC) : visit.water_temperature_c,
    labSampleId || visit.lab_sample_id,
    labResultsRef || visit.lab_results_ref,
    fieldNotes || visit.field_notes,
    potabilityTested ? 1 : 0,
    id
  );

  logAudit({
    action: 'INSPECTION_COMPLETED',
    actorId: req.user!.id,
    actorRole: req.user!.role,
    targetEntity: 'FIELD_VISIT',
    targetId: id,
    ipAddress: req.ip || '127.0.0.1',
    details: {
      measuredDischargeLpm,
      measurementMethod,
      waterPh,
      potabilityTested
    }
  });

  const updated = db.prepare('SELECT * FROM field_visits WHERE id = ?').get(id);
  return res.json({ message: 'Field inspection record updated', inspection: updated });
});

export default router;
