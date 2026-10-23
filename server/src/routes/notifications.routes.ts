import { Router, Request, Response } from 'express';
import { getNotifications, markNotificationAsRead, markAllNotificationsAsRead } from '../services/notificationService.js';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const { unread_only, district } = req.query;
  const userRole = req.user?.role || 'ALL';
  const notifs = getNotifications(
    userRole,
    district as string,
    unread_only === 'true'
  );

  return res.json({ notifications: notifs });
});

router.put('/:id/read', (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  markNotificationAsRead(id);
  return res.json({ success: true, message: 'Notification marked as read' });
});

router.put('/read-all', (_req: Request, res: Response) => {
  markAllNotificationsAsRead();
  return res.json({ success: true, message: 'All notifications marked as read' });
});

export default router;
