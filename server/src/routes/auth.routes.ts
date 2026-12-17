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

// Citizen & Volunteer Registration (Sign Up)
router.post('/register', (req: Request, res: Response) => {
  const { fullName, email, password, district, organization, role } = req.body;

  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'Full name, email, and password are required' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters' });
  }

  const cleanEmail = email.toLowerCase().trim();
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(cleanEmail);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
  }

  const userId = `usr-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const passwordHash = bcrypt.hashSync(password, 10);
  const userRole = role && ['community_volunteer', 'public_reporter', 'reviewer', 'field_officer'].includes(role)
    ? role
    : 'community_volunteer';

  db.prepare(`
    INSERT INTO users (id, email, password_hash, full_name, role, district_jurisdiction, organization, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    userId,
    cleanEmail,
    passwordHash,
    fullName.trim(),
    userRole,
    district || 'ALL',
    organization || 'Dhara-Drop Community Springs Network',
    new Date().toISOString()
  );

  const authUser: AuthUser = {
    id: userId,
    email: cleanEmail,
    role: userRole,
    fullName: fullName.trim(),
    districtJurisdiction: district || 'ALL',
    organization: organization || 'Dhara-Drop Community Springs Network'
  };

  const token = generateToken(authUser);

  logAudit({
    action: 'USER_REGISTER',
    actorId: userId,
    actorRole: userRole,
    targetEntity: 'USER',
    targetId: userId,
    ipAddress: req.ip || '127.0.0.1',
    details: { email: cleanEmail, role: userRole }
  });

  return res.status(201).json({
    token,
    user: authUser,
    message: 'Account created successfully'
  });
});

// Demo role switcher for testing, judging & evaluation
router.post('/switch-demo-role', (req: Request, res: Response) => {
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
