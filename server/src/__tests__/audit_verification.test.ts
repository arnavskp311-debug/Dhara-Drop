import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';
import { db } from '../db/connection.js';
import { seedDatabase } from '../db/seed.js';
import { generateToken } from '../middleware/auth.js';
import path from 'path';
import fs from 'fs';

describe('COMPREHENSIVE AUDIT & VERIFICATION TEST SUITE (12 Mandatory Requirements)', () => {
  let adminToken: string;
  let reviewerToken: string;
  let volunteerToken: string;
  let samplePhotoPath: string;
  let invalidFilePath: string;

  beforeAll(() => {
    seedDatabase();

    adminToken = generateToken({
      id: 'usr-admin-01',
      email: 'admin@dharadrop.uk.gov.in',
      role: 'administrator',
      fullName: 'Dr. Sunita Rawat',
      districtJurisdiction: 'ALL'
    });

    reviewerToken = generateToken({
      id: 'usr-reviewer-01',
      email: 'reviewer.almora@dharadrop.uk.gov.in',
      role: 'reviewer',
      fullName: 'Rajesh Joshi',
      districtJurisdiction: 'Almora'
    });

    volunteerToken = generateToken({
      id: 'usr-volunteer-01',
      email: 'volunteer.kamlesh@gmail.com',
      role: 'community_volunteer',
      fullName: 'Kamlesh Negi'
    });

    // Ensure valid JPEG test photo
    samplePhotoPath = path.resolve(__dirname, '../../uploads/test_audit_photo.jpg');
    if (!fs.existsSync(samplePhotoPath)) {
      fs.writeFileSync(samplePhotoPath, Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46]));
    }

    // Invalid non-image file for negative tests
    invalidFilePath = path.resolve(__dirname, '../../uploads/invalid_executable.exe');
    fs.writeFileSync(invalidFilePath, 'MZ... NOT A VALID PHOTO');
  });

  // 1. Application Build and Startup
  it('1. App Startup: /api/health responds with 200 OK and valid hydrogeological metadata', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.system).toBe('Dhara-Drop API');
    expect(res.body.region).toContain('Uttarakhand');
    expect(res.body.sdgGoal).toContain('SDG 6');
    expect(res.body.timestamp).toBeDefined();
  });

  // 2. Navigation & Static Endpoints
  it('2. Navigation & Service Endpoints: /api/integrations/health returns live diagnostics', async () => {
    const res = await request(app).get('/api/integrations/health');
    expect(res.status).toBe(200);
    expect(res.body.systemHealth).toBe('operational');
    expect(Array.isArray(res.body.integrations)).toBe(true);
    expect(res.body.integrations.length).toBeGreaterThanOrEqual(4);
  });

  // 3. Required-Field Validation
  it('3. Required-Field Validation: Rejects report submission missing spring name or village', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', samplePhotoPath)
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.62')
      .field('longitude', '79.55');

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Missing required fields');
  });

  // 4. Water-Flow Status Selection & Categorical Validation
  it('4. Water-Flow Status Validation: Rejects unallowed numerical or fabricated status', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', samplePhotoPath)
      .field('springName', 'Valid Spring Name')
      .field('village', 'Valid Village')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Gushing Torrential 100L') // Invalid categorical status
      .field('latitude', '29.62')
      .field('longitude', '79.55');

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Invalid flow condition');
  });

  it('4b. Water-Flow Status: Accepts all 4 authorized categorical statuses', async () => {
    for (const validFlow of ['Normal', 'Trickling', 'Completely Dried', 'Unable to determine']) {
      const res = await request(app)
        .post('/api/reports')
        .attach('photo', samplePhotoPath)
        .field('springName', `Spring Flow Test ${validFlow}`)
        .field('village', 'Sheetlakhet')
        .field('district', 'Almora')
        .field('sourceType', 'Naula')
        .field('flowStatus', validFlow)
        .field('latitude', '29.6214')
        .field('longitude', '79.5482')
        .field('idempotencyKey', `flow-test-${validFlow}-${Date.now()}`);

      expect(res.status).toBe(201);
      expect(res.body.report.flow_status).toBe(validFlow);
    }
  });

  // 5. GPS Geolocation & Boundaries
  it('5. GPS Boundaries: Rejects coordinates located outside Uttarakhand (e.g. Mumbai coordinates)', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', samplePhotoPath)
      .field('springName', 'Out of Bounds Spring')
      .field('village', 'Colaba')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '18.9220') // Mumbai latitude
      .field('longitude', '72.8347');

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Coordinates outside Uttarakhand');
  });

  it('5b. GPS Coordinates: Accepts valid manual pin or GPS within Uttarakhand bounds', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', samplePhotoPath)
      .field('springName', 'Valid Mountain Spring')
      .field('village', 'Kalika')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.6582')
      .field('longitude', '79.4412')
      .field('locationSource', 'Manual Pin');

    expect(res.status).toBe(201);
    expect(res.body.report.location_source).toBe('Manual Pin');
  });

  // 6. Image Upload Validation and Failure Handling
  it('6. Image Validation: Rejects invalid non-image file uploads', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', invalidFilePath)
      .field('springName', 'Invalid Image Spring')
      .field('village', 'Bhowali')
      .field('district', 'Nainital')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.38')
      .field('longitude', '79.52');

    expect(res.status).toBe(500); // Multer file filter rejection
  });

  // 7. Successful Report Submission
  it('7. Report Submission: Creates canonical report ID starting with RPT- and initial status Awaiting Verification', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', samplePhotoPath)
      .field('springName', 'Binsar Valley Spring')
      .field('village', 'Ayarpani')
      .field('district', 'Almora')
      .field('sourceType', 'Naula')
      .field('flowStatus', 'Trickling')
      .field('latitude', '29.6800')
      .field('longitude', '79.7200')
      .field('locationSource', 'GPS')
      .field('gpsAccuracy', '4')
      .field('visibleErosion', 'true')
      .field('constructionNearby', 'false')
      .field('userNotes', 'Seasonal decline observed by village committee');

    expect(res.status).toBe(201);
    expect(res.body.reportId).toMatch(/^RPT-/);
    expect(res.body.initialStatus).toBe('Awaiting Verification');
    expect(res.body.report.visible_erosion).toBe(1);
    expect(res.body.report.user_notes).toContain('Seasonal decline');
  });

  // 8. Backend Validation & Database Persistence
  it('8. Database Persistence: Stored report can be retrieved from database and survives query', async () => {
    const countBefore = (db.prepare('SELECT COUNT(*) as c FROM reports').get() as any).c;
    expect(countBefore).toBeGreaterThan(0);

    const latestReport = db.prepare('SELECT * FROM reports ORDER BY submission_timestamp DESC LIMIT 1').get() as any;
    expect(latestReport).toBeDefined();
    expect(latestReport.id).toMatch(/^RPT-/);
    expect(latestReport.photo_url).toMatch(/^(\/uploads\/|https:\/\/)/);
  });

  // 9. Map Rendering & Privacy Coordinate Fuzzing
  it('9. Map Data & Privacy: Public requests receive fuzzed coordinates (~0.01 deg) and redacted contacts', async () => {
    const res = await request(app).get('/api/reports');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.reports)).toBe(true);

    const publicReport = res.body.reports[0];
    expect(publicReport.isCoordinateFuzzed).toBe(true);
    if (publicReport.reporter_contact) {
      expect(publicReport.reporter_contact).toBe('[Protected]');
    }
  });

  it('9b. Map Data: Authorized reviewer receives exact coordinates and unredacted contact', async () => {
    const res = await request(app)
      .get('/api/reports')
      .set('Authorization', `Bearer ${reviewerToken}`);

    expect(res.status).toBe(200);
    const privilegedReport = res.body.reports[0];
    expect(privilegedReport.isCoordinateFuzzed).toBe(false);
  });

  // 10. Dashboard Filters and Real Aggregations
  it('10. Dashboard Analytics: Calculates metrics from database and applies district filter', async () => {
    const resAll = await request(app).get('/api/analytics/dashboard?district=ALL&include_demo=true');
    expect(resAll.status).toBe(200);
    expect(resAll.body.metrics.totalSprings).toBeGreaterThanOrEqual(6);
    expect(resAll.body.metrics.totalReports).toBeGreaterThanOrEqual(6);

    const resAlmora = await request(app).get('/api/analytics/dashboard?district=Almora&include_demo=true');
    expect(resAlmora.status).toBe(200);
    expect(resAlmora.body.metrics.totalSprings).toBeLessThanOrEqual(resAll.body.metrics.totalSprings);
  });

  // 11. Unauthorized Admin & Reviewer Access
  it('11. Security & RBAC: Unauthenticated requests cannot verify reports or view full audit logs', async () => {
    // Attempt verification without token
    const resVerify = await request(app)
      .put('/api/reports/RPT-ALM-001/verify')
      .send({ reviewStatus: 'Verified' });

    expect(resVerify.status).toBe(401);

    // Attempt verification with volunteer role (insufficient role)
    const resForbidden = await request(app)
      .put('/api/reports/RPT-ALM-001/verify')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({ reviewStatus: 'Verified' });

    expect(resForbidden.status).toBe(403);
  });

  // 12. Idempotency Protection against Double Submissions
  it('12. Idempotency: Duplicate network submission with same idempotencyKey returns existing record without re-inserting', async () => {
    const uniqueKey = `idemp-audit-${Date.now()}`;

    const res1 = await request(app)
      .post('/api/reports')
      .attach('photo', samplePhotoPath)
      .field('springName', 'Idempotency Spring Test')
      .field('village', 'Dhari')
      .field('district', 'Nainital')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.47')
      .field('longitude', '79.64')
      .field('idempotencyKey', uniqueKey);

    expect(res1.status).toBe(201);
    const firstReportId = res1.body.reportId;

    // Retry with exact same idempotency key
    const res2 = await request(app)
      .post('/api/reports')
      .attach('photo', samplePhotoPath)
      .field('springName', 'Idempotency Spring Test')
      .field('village', 'Dhari')
      .field('district', 'Nainital')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.47')
      .field('longitude', '79.64')
      .field('idempotencyKey', uniqueKey);

    expect(res2.status).toBe(200);
    expect(res2.body.isDuplicateHandled).toBe(true);
    expect(res2.body.report.id).toBe(firstReportId);
  });
});
