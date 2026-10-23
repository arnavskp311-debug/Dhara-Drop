import { db } from '../db/connection.js';
import crypto from 'crypto';

export interface AuditLogEntry {
  action: string;
  actorId: string;
  actorRole: string;
  targetEntity: string;
  targetId: string;
  ipAddress?: string;
  details?: Record<string, any>;
}

export function logAudit(entry: AuditLogEntry) {
  try {
    const id = `AUD-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const stmt = db.prepare(`
      INSERT INTO audit_logs (id, action, actor_id, actor_role, target_entity, target_id, ip_address, details, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      entry.action,
      entry.actorId,
      entry.actorRole,
      entry.targetEntity,
      entry.targetId,
      entry.ipAddress || '127.0.0.1',
      entry.details ? JSON.stringify(entry.details) : null,
      new Date().toISOString()
    );
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}

export function getAuditLogs(limit = 100, offset = 0) {
  const stmt = db.prepare(`
    SELECT * FROM audit_logs
    ORDER BY created_at DESC
    LIMIT ? OFFSET ?
  `);
  return stmt.all(limit, offset);
}
