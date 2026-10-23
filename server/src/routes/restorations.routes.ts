import { Router, Request, Response } from 'express';
import { db } from '../db/connection.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { logAudit } from '../services/auditService.js';
import crypto from 'crypto';

const router = Router();

// List restoration actions
router.get('/', (req: Request, res: Response) => {
  const { spring_id, status } = req.query;

  let query = `
    SELECT r.*, s.name as spring_name, s.village, s.district, s.source_type
    FROM restoration_actions r
    JOIN springs s ON r.spring_id = s.id
    WHERE 1=1
  `;
  const params: any[] = [];

  if (spring_id) {
    query += ' AND r.spring_id = ?';
    params.push(spring_id);
  }

  if (status && status !== 'ALL') {
    query += ' AND r.status = ?';
    params.push(status);
  }

  query += ' ORDER BY r.created_at DESC';

  const actions = db.prepare(query).all(...params);
  return res.json({ restorations: actions });
});

// Propose restoration action (Reviewer, Field Officer, Admin)
router.post('/', requireAuth, requireRole(['reviewer', 'field_officer', 'administrator']), (req: Request, res: Response) => {
  const {
    springId,
    title,
    interventionType,
    description,
    assignedOrganization,
    startDate,
    targetCompletionDate,
    preInterventionFlowLpm
  } = req.body;

  if (!springId || !title || !interventionType || !assignedOrganization) {
    return res.status(400).json({ error: 'Spring ID, title, intervention type, and assigned organization are required' });
  }

  const validTypes = [
    'Catchment Protection',
    'Native Vegetation Afforestation',
    'Erosion Control & Check Dams',
    'Recharge Area Contour Trenches',
    'Spring-Shed Management',
    'Masonry Heritage Repair'
  ];

  if (!validTypes.includes(interventionType)) {
    return res.status(400).json({ error: `Invalid intervention type. Allowed: ${validTypes.join(', ')}` });
  }

  const id = `RES-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const now = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO restoration_actions (
      id, spring_id, title, intervention_type, description,
      assigned_organization, status, start_date, target_completion_date,
      pre_intervention_flow_lpm, is_demo, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, 'Proposed', ?, ?, ?, 0, ?)
  `);

  stmt.run(
    id,
    springId,
    title.trim(),
    interventionType,
    description || null,
    assignedOrganization.trim(),
    startDate || null,
    targetCompletionDate || null,
    preInterventionFlowLpm !== undefined ? Number(preInterventionFlowLpm) : null,
    now
  );

  logAudit({
    action: 'RESTORATION_PROPOSED',
    actorId: req.user!.id,
    actorRole: req.user!.role,
    targetEntity: 'RESTORATION',
    targetId: id,
    ipAddress: req.ip || '127.0.0.1',
    details: { springId, interventionType, assignedOrganization }
  });

  const created = db.prepare('SELECT * FROM restoration_actions WHERE id = ?').get(id);
  return res.status(201).json({ message: 'Restoration action created', restoration: created });
});

// Update restoration action progress & outcome
router.put('/:id', requireAuth, requireRole(['reviewer', 'field_officer', 'administrator']), (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const {
    status,
    completionDate,
    postInterventionFlowLpm,
    followUpNotes
  } = req.body;

  const validStatuses = ['Proposed', 'In Progress', 'Completed', 'Under Monitoring'];
  if (status && !validStatuses.includes(status)) {
    return res.status(400).json({ error: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
  }

  const existing = db.prepare('SELECT * FROM restoration_actions WHERE id = ?').get(id) as any;
  if (!existing) {
    return res.status(404).json({ error: 'Restoration action not found' });
  }

  const stmt = db.prepare(`
    UPDATE restoration_actions
    SET status = ?,
        completion_date = ?,
        post_intervention_flow_lpm = ?,
        follow_up_notes = ?
    WHERE id = ?
  `);

  stmt.run(
    status || existing.status,
    completionDate || existing.completion_date,
    postInterventionFlowLpm !== undefined ? Number(postInterventionFlowLpm) : existing.post_intervention_flow_lpm,
    followUpNotes || existing.follow_up_notes,
    id
  );

  logAudit({
    action: 'RESTORATION_UPDATED',
    actorId: req.user!.id,
    actorRole: req.user!.role,
    targetEntity: 'RESTORATION',
    targetId: id,
    ipAddress: req.ip || '127.0.0.1',
    details: { status, postInterventionFlowLpm }
  });

  const updated = db.prepare('SELECT * FROM restoration_actions WHERE id = ?').get(id);
  return res.json({ message: 'Restoration action updated successfully', restoration: updated });
});

export default router;
