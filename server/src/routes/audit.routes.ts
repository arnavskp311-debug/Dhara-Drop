import { Router, Request, Response } from 'express';
import { getAuditLogs, logAudit } from '../services/auditService.js';
import { exportTabAsCsv, SHEET_TABS } from '../services/sheetsService.js';

const router = Router();

// Retrieve audit logs
router.get('/logs', (req: Request, res: Response) => {
  const limit = parseInt(req.query.limit as string || '100', 10);
  const offset = parseInt(req.query.offset as string || '0', 10);
  const logs = getAuditLogs(limit, offset);
  return res.json({ logs });
});

// Export tab as CSV with CSV formula injection protection
router.get('/export-csv', (req: Request, res: Response) => {
  const tab = (req.query.tab as string || 'REPORTS').toUpperCase() as keyof typeof SHEET_TABS;

  if (!SHEET_TABS[tab]) {
    return res.status(400).json({ error: `Invalid tab name. Must be one of: ${Object.keys(SHEET_TABS).join(', ')}` });
  }

  const csvContent = exportTabAsCsv(tab);

  logAudit({
    action: 'EXPORT_DATA',
    actorId: req.user?.id || 'PUBLIC_USER',
    actorRole: req.user?.role || 'public_reporter',
    targetEntity: 'SPREADSHEET_EXPORT',
    targetId: tab,
    ipAddress: req.ip || '127.0.0.1',
    details: { exportedTab: tab }
  });

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="dhara_drop_${tab.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv"`);
  return res.send(csvContent);
});

export default router;
