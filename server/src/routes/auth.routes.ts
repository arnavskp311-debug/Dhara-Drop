import { Router, Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db/connection.js';
import { generateToken, requireAuth, AuthUser } from '../middleware/auth.js';
import { logAudit } from '../services/auditService.js';
import { config } from '../config.js';

const router = Router();

// Standard login with email + password
router.post('/login', (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase().trim()) as any;

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.full_name,
    districtJurisdiction: user.district_jurisdiction,
    organization: user.organization
  };

  const token = generateToken(authUser);

  logAudit({
    action: 'USER_LOGIN',
    actorId: user.id,
    actorRole: user.role,
    targetEntity: 'USER',
    targetId: user.id,
    ipAddress: req.ip || '127.0.0.1',
    details: { email: user.email }
  });

  return res.json({
    token,
    user: authUser
  });
});

// Demo role switcher for testing & evaluation (gated behind explicit DEMO_MODE or non-production)
router.post('/switch-demo-role', (req: Request, res: Response) => {
  const isDemoAllowed = process.env.ENABLE_DEMO_AUTH === 'true' || process.env.DEMO_MODE === 'true' || config.nodeEnv === 'development';
  if (!isDemoAllowed) {
    return res.status(403).json({ error: 'Demo role switching is disabled in production. Please sign in with authorized credentials.' });
  }

  const { role } = req.body;
  const validRoles = ['public_reporter', 'community_volunteer', 'reviewer', 'field_officer', 'administrator'];

  if (!validRoles.includes(role)) {
    return res.status(400).json({ error: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
  }

  // Find demo user or generate mock payload
  let user = db.prepare('SELECT * FROM users WHERE role = ? LIMIT 1').get(role) as any;

  if (!user) {
    user = {
      id: `usr-demo-${role}`,
      email: `${role}@dharadrop.demo`,
      role,
      full_name: `Demo ${role.replace('_', ' ').toUpperCase()}`,
      district_jurisdiction: 'ALL',
      organization: 'Dhara-Drop Community Testing'
    };
  }

  const authUser: AuthUser = {
    id: user.id,
    email: user.email,
    role: user.role,
    fullName: user.full_name,
    districtJurisdiction: user.district_jurisdiction,
    organization: user.organization
  };

  const token = generateToken(authUser);

  return res.json({
    token,
    user: authUser,
    message: `Switched session to role: ${authUser.role}`
  });
});

// Get current logged-in user profile
router.get('/me', requireAuth, (req: Request, res: Response) => {
  return res.json({ user: req.user });
});

export default router;
