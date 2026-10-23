import { db } from '../db/connection.js';
import crypto from 'crypto';

export interface NotificationInput {
  title: string;
  message: string;
  level: 'info' | 'warning' | 'urgent';
  targetRole?: string;
  district?: string;
  relatedReportId?: string;
  relatedSpringId?: string;
}

export function createNotification(input: NotificationInput) {
  try {
    const id = `NOTIF-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`;
    const stmt = db.prepare(`
      INSERT INTO notifications (id, title, message, level, target_role, district, related_report_id, related_spring_id, is_read, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
    `);

    stmt.run(
      id,
      input.title,
      input.message,
      input.level,
      input.targetRole || 'ALL',
      input.district || null,
      input.relatedReportId || null,
      input.relatedSpringId || null,
      new Date().toISOString()
    );
    return id;
  } catch (error) {
    console.error('Failed to create notification:', error);
    return null;
  }
}

export function getNotifications(userRole?: string, district?: string, unreadOnly = false) {
  let query = 'SELECT * FROM notifications WHERE 1=1';
  const params: any[] = [];

  if (unreadOnly) {
    query += ' AND is_read = 0';
  }

  if (userRole && userRole !== 'administrator') {
    query += ' AND (target_role = "ALL" OR target_role = ?)';
    params.push(userRole);
  }

  if (district && district !== 'ALL') {
    query += ' AND (district IS NULL OR district = ?)';
    params.push(district);
  }

  query += ' ORDER BY created_at DESC LIMIT 50';

  const stmt = db.prepare(query);
  return stmt.all(...params);
}

export function markNotificationAsRead(id: string) {
  const stmt = db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?');
  return stmt.run(id);
}

export function markAllNotificationsAsRead() {
  const stmt = db.prepare('UPDATE notifications SET is_read = 1 WHERE is_read = 0');
  return stmt.run();
}
