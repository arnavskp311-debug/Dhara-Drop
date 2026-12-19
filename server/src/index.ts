import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import { initDatabase } from './db/schema.js';
import { db, isTursoActive } from './db/connection.js';
import { seedDatabase } from './db/seed.js';
import { authenticate } from './middleware/auth.js';
import { apiLimiter } from './middleware/rateLimiter.js';

// Route imports
import authRoutes from './routes/auth.routes.js';
import springsRoutes from './routes/springs.routes.js';
import reportsRoutes from './routes/reports.routes.js';
import inspectionsRoutes from './routes/inspections.routes.js';
import restorationsRoutes from './routes/restorations.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import integrationsRoutes from './routes/integrations.routes.js';
import auditRoutes from './routes/audit.routes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize DB schema synchronously on boot
initDatabase();

// Synchronously seed baseline records if database is freshly created or empty (e.g. on serverless Vercel cold starts)
try {
  const row = db.prepare('SELECT COUNT(*) as c FROM springs').get() as any;
  if (!row || row.c === 0) {
    seedDatabase();
  }
} catch (err) {
  console.error('Database initialization check failed:', err);
}

// Restore & sync persistent cloud reports from Supabase Storage only when using local SQLite
if (!isTursoActive) {
  import('./services/dbSyncService.js').then(({ syncReportsFromCloud, restoreSqliteFromCloud }) => {
    restoreSqliteFromCloud().catch(() => {}).then(() => {
      syncReportsFromCloud().catch(() => {});
    });
  }).catch(() => {});
}

export const app = express();

// Security Middlewares
app.use(helmet({
  contentSecurityPolicy: false, // Allows Leaflet tiles and map rendering seamlessly
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Global Authentication parser
app.use(authenticate);

// Rate limiter on API routes
app.use('/api', apiLimiter);

// Protected static serving of uploaded photographs
app.use('/uploads', express.static(config.uploadDir));

// Robust image handler: searches local writable, bundled build, or client assets before SVG fallback
app.get('/uploads/:filename', (req: Request, res: Response) => {
  const rawParam = req.params.filename;
  const paramStr = Array.isArray(rawParam) ? rawParam[0] : (rawParam || '');
  const filename = path.basename(paramStr);
  const candidates = [
    path.join(config.uploadDir, filename),
    path.resolve(__dirname, '../uploads', filename),
    path.resolve(__dirname, '../../client/dist/uploads', filename),
    path.resolve(__dirname, '../../client/public/uploads', filename),
    path.resolve(process.cwd(), 'server/uploads', filename),
    path.resolve(process.cwd(), 'client/dist/uploads', filename),
    path.resolve(process.cwd(), 'client/public/uploads', filename),
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
        return res.sendFile(candidate);
      }
    } catch {
      // Ignore filesystem access check errors and continue
    }
  }

  const fallbackSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">
    <rect width="400" height="300" fill="#f8fafc"/>
    <path d="M200 90 C180 130 150 170 150 200 A50 50 0 0 0 250 200 C250 170 220 130 200 90 Z" fill="#0284c7"/>
    <text x="200" y="240" font-family="system-ui, sans-serif" font-size="14" font-weight="bold" fill="#334155" text-anchor="middle">Field Photo Documented</text>
    <text x="200" y="262" font-family="system-ui, sans-serif" font-size="12" fill="#64748b" text-anchor="middle">Dhara-Drop Traditional Springs</text>
  </svg>`;
  res.setHeader('Content-Type', 'image/svg+xml');
  res.setHeader('Cache-Control', 'public, max-age=86400');
  res.send(fallbackSvg);
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/springs', springsRoutes);
app.use('/api/reports', reportsRoutes);
app.use('/api/inspections', inspectionsRoutes);
app.use('/api/restorations', restorationsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/integrations', integrationsRoutes);
app.use('/api/audit', auditRoutes);

// System health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    system: 'Dhara-Drop API',
    database: isTursoActive ? 'Turso (libSQL Cloud)' : 'SQLite (Local)',
    region: 'Uttarakhand, India',
    sdgGoal: 'SDG 6 — Clean Water and Sanitation',
    timestamp: new Date().toISOString()
  });
});

// Serve frontend build in production if available
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.use((_req: Request, res: Response, next: NextFunction) => {
    // If request does not start with /api and is GET, serve index.html
    if (_req.method === 'GET' && !_req.path.startsWith('/api') && !_req.path.startsWith('/uploads')) {
      return res.sendFile(path.join(clientDistPath, 'index.html'));
    }
    next();
  });
}

// Global error handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled server error:', err);
  const status = err.status || 500;
  res.status(status).json({
    error: err.name || 'InternalServerError',
    message: err.message || 'An unexpected error occurred. Please contact the administrator.'
  });
});

// Start listening if executed directly
if (process.argv[1] && process.argv[1].endsWith('index.ts')) {
  app.listen(config.port, () => {
    console.log(`
========================================================================
💧 DHARA-DROP: Traditional Mountain Springs Health Mapping & Revival System
🏔️  Region: Uttarakhand (Garhwal & Kumaon), India
🎯  UN SDG 6: Clean Water and Sanitation
🚀  Server listening on: http://localhost:${config.port}
📁  Uploads folder: ${config.uploadDir}
💾  SQLite DB: ${config.dbPath}
========================================================================
    `);
  });
}

export default app;
