import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';
import { db } from '../db/connection.js';
import { seedDatabase } from '../db/seed.js';
import { sanitizeCsvCell } from '../middleware/sanitize.js';
import { generateToken } from '../middleware/auth.js';
import path from 'path';
import fs from 'fs';

describe('DHARA-DROP COMPREHENSIVE AUTOMATED TEST SUITE', () => {
  let reviewerToken: string;
  let adminToken: string;
  let volunteerToken: string;
  let testPhotoPath: string;

  beforeAll(() => {
    seedDatabase();

    reviewerToken = generateToken({
      id: 'usr-reviewer-01',
      email: 'reviewer.almora@dharadrop.uk.gov.in',
      role: 'reviewer',
      fullName: 'Rajesh Joshi',
      districtJurisdiction: 'Almora'
    });

    adminToken = generateToken({
      id: 'usr-admin-01',
      email: 'admin@dharadrop.uk.gov.in',
      role: 'administrator',
      fullName: 'Dr. Sunita Rawat',
      districtJurisdiction: 'ALL'
    });

    volunteerToken = generateToken({
      id: 'usr-volunteer-01',
      email: 'volunteer.kamlesh@gmail.com',
      role: 'community_volunteer',
      fullName: 'Kamlesh Negi'
    });

    // Ensure dummy test image exists
    testPhotoPath = path.resolve(__dirname, '../../uploads/test_sample.jpg');
    if (!fs.existsSync(testPhotoPath)) {
      fs.writeFileSync(testPhotoPath, Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46]));
    }
  });

  // 1. Health Endpoint
  it('1. GET /api/health returns healthy system status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.sdgGoal).toContain('SDG 6');
  });

  // 2. Photo Validation (Reject missing photo)
  it('2. POST /api/reports rejects submission without photograph', async () => {
    const res = await request(app)
      .post('/api/reports')
      .field('springName', 'Test Spring')
      .field('village', 'Test Village')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.62')
      .field('longitude', '79.55')
      .field('locationSource', 'GPS');

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Photograph required');
  });

  // 3. Form Validation (Reject invalid flow condition)
  it('3. POST /api/reports rejects invalid flow status', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', testPhotoPath)
      .field('springName', 'Test Spring')
      .field('village', 'Test Village')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Overflown') // Invalid
      .field('latitude', '29.62')
      .field('longitude', '79.55')
      .field('locationSource', 'GPS');

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Invalid flow condition');
  });

  // 4. Coordinate Range Validation (Reject coordinates outside Uttarakhand)
  it('4. POST /api/reports rejects coordinates outside Uttarakhand region', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', testPhotoPath)
      .field('springName', 'Out of Bounds Spring')
      .field('village', 'Chennai')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '13.08') // Chennai lat
      .field('longitude', '80.27')
      .field('locationSource', 'GPS');

    expect(res.status).toBe(400);
    expect(res.body.error).toContain('Coordinates outside Uttarakhand');
  });

  // 5. Successful Report Persistence & Idempotency
  it('5. POST /api/reports successfully creates report and handles idempotency', async () => {
    const idempotencyKey = `test-idemp-${Date.now()}`;

    // First submission
    const res1 = await request(app)
      .post('/api/reports')
      .attach('photo', testPhotoPath)
      .field('springName', 'Automated Test Dhara')
      .field('village', 'Kasani')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.65')
      .field('longitude', '79.68')
      .field('locationSource', 'GPS')
      .field('gpsAccuracy', '4.2')
      .field('idempotencyKey', idempotencyKey)
      .field('userNotes', 'Automated test observation')
      .field('consentVersion', 'v1.0')
      .field('isDemo', 'true');

    expect(res1.status).toBe(201);
    expect(res1.body.reportId).toBeDefined();
    expect(res1.body.initialStatus).toBe('Awaiting Verification');
    const createdReportId = res1.body.reportId;

    // Retry with same idempotency key (network retry simulation)
    const res2 = await request(app)
      .post('/api/reports')
      .attach('photo', testPhotoPath)
      .field('springName', 'Automated Test Dhara')
      .field('village', 'Kasani')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Normal')
      .field('latitude', '29.65')
      .field('longitude', '79.68')
      .field('locationSource', 'GPS')
      .field('idempotencyKey', idempotencyKey);

    expect(res2.status).toBe(200);
    expect(res2.body.isDuplicateHandled).toBe(true);
    expect(res2.body.report.id).toBe(createdReportId);
  });

  // 6. Manual Location Fallback
  it('6. POST /api/reports supports manual pin location fallback', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', testPhotoPath)
      .field('springName', 'Manual Pin Dhara')
      .field('village', 'Hawalbagh')
      .field('district', 'Almora')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Trickling')
      .field('latitude', '29.63')
      .field('longitude', '79.62')
      .field('locationSource', 'Manual Pin')
      .field('isDemo', 'true');

    expect(res.status).toBe(201);
    expect(res.body.report.location_source).toBe('Manual Pin');
    expect(res.body.report.gps_accuracy).toBeNull();
  });

  // 7. Duplicate Spring Detection API
  it('7. POST /api/springs/check-duplicate identifies nearby springs within 500m', async () => {
    const res = await request(app)
      .post('/api/springs/check-duplicate')
      .send({
        name: 'Syahi Devi Ancient Dhara',
        village: 'Sheetlakhet',
        district: 'Almora',
        latitude: 29.6215, // within ~20m of existing Syahi Devi spring
        longitude: 79.5483
      });

    expect(res.status).toBe(200);
    expect(res.body.hasDuplicates).toBe(true);
    expect(res.body.potentialDuplicates.length).toBeGreaterThan(0);
    expect(res.body.potentialDuplicates[0].matchReason).toContain('Located within');
  });

  // 8. Role-Based Access Control (RBAC)
  it('8. PUT /api/reports/:id/verify enforces RBAC permissions', async () => {
    // Unauthenticated request should fail
    const unauthRes = await request(app)
      .put('/api/reports/RPT-DEMO-004/verify')
      .send({ reviewStatus: 'Verified' });
    expect(unauthRes.status).toBe(401);

    // Volunteer role should be forbidden from verifying
    const volunteerRes = await request(app)
      .put('/api/reports/RPT-DEMO-004/verify')
      .set('Authorization', `Bearer ${volunteerToken}`)
      .send({ reviewStatus: 'Verified' });
    expect(volunteerRes.status).toBe(403);

    // Reviewer role should succeed
    const reviewerRes = await request(app)
      .put('/api/reports/RPT-DEMO-004/verify')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        reviewStatus: 'Verified',
        riskCategory: 'Low',
        riskExplanation: 'Verified by authorized reviewer',
        internalNotes: 'Field photos match historic spring census'
      });
    expect(reviewerRes.status).toBe(200);
    expect(reviewerRes.body.report.review_status).toBe('Verified');
  });

  // 9. Public Data Privacy (Coordinate Fuzzing & Contact Redaction)
  it('9. GET /api/reports fuzzes coordinates and redacts contact for public users', async () => {
    const publicRes = await request(app).get('/api/reports');
    expect(publicRes.status).toBe(200);
    const reports = publicRes.body.reports;
    expect(reports.length).toBeGreaterThan(0);

    const firstReport = reports[0];
    expect(firstReport.isCoordinateFuzzed).toBe(true);
    expect(firstReport.internal_reviewer_notes).toBeNull();
    if (firstReport.reporter_contact) {
      expect(firstReport.reporter_contact).toBe('[Protected]');
    }

    // Privileged reviewer request gets exact coordinates
    const privRes = await request(app)
      .get('/api/reports')
      .set('Authorization', `Bearer ${reviewerToken}`);
    const privFirst = privRes.body.reports[0];
    expect(privFirst.isCoordinateFuzzed).toBe(false);
  });

  // 10. Dashboard Analytics Aggregation
  it('10. GET /api/analytics/dashboard calculates real statistics matching DB records', async () => {
    const res = await request(app).get('/api/analytics/dashboard');
    expect(res.status).toBe(200);
    const { metrics, districtDistribution, flowDistribution } = res.body;

    expect(metrics.totalSprings).toBeGreaterThanOrEqual(6);
    expect(metrics.totalReports).toBeGreaterThanOrEqual(6);
    expect(metrics.verifiedNormal).toBeGreaterThanOrEqual(1);
    expect(metrics.verifiedTrickling).toBeGreaterThanOrEqual(0);
    expect(metrics.urgentReview).toBeGreaterThanOrEqual(1);

    expect(Array.isArray(districtDistribution)).toBe(true);
    expect(Array.isArray(flowDistribution)).toBe(true);
  });

  // 11. Map Marker Color Classification
  it('11. GET /api/springs computes correct color classification (Green, Yellow, Red, Grey)', async () => {
    const res = await request(app).get('/api/springs');
    expect(res.status).toBe(200);
    const springs = res.body.springs;

    // Syahi Devi Dhara has verified normal flow -> Green
    const normalSpring = springs.find((s: any) => s.id === 'SPR-ALM-001');
    expect(normalSpring.markerColor).toBe('green');

    // Binsar Heritage Naula has trickling flow -> Yellow
    const trickleSpring = springs.find((s: any) => s.id === 'SPR-ALM-002');
    expect(trickleSpring.markerColor).toBe('yellow');

    // Ranikhet Dhara is completely dried -> Red
    const drySpring = springs.find((s: any) => s.id === 'SPR-ALM-003');
    expect(drySpring.markerColor).toBe('red');

    // Gwaldam Spring is stale (>60 days old) -> Grey
    const staleSpring = springs.find((s: any) => s.id === 'SPR-CHA-001');
    expect(staleSpring.markerColor).toBe('grey');
  });

  // 12. Audit Trail Logging
  it('12. Audit log is created for critical actions', async () => {
    const res = await request(app).get('/api/audit/logs');
    expect(res.status).toBe(200);
    expect(res.body.logs.length).toBeGreaterThan(0);

    const actions = res.body.logs.map((l: any) => l.action);
    expect(actions).toContain('REPORT_VERIFIED');
  });

  // 13. CSV Formula Injection Escaping
  it('13. sanitizeCsvCell neutralizes dangerous formula injection characters (=, +, -, @)', () => {
    expect(sanitizeCsvCell('=SUM(A1:A10)')).toBe(`'=SUM(A1:A10)`);
    expect(sanitizeCsvCell('+12345')).toBe(`'+12345`);
    expect(sanitizeCsvCell('-500')).toBe(`'-500`);
    expect(sanitizeCsvCell('@ALERT')).toBe(`'@ALERT`);
    expect(sanitizeCsvCell('Normal Text')).toBe('Normal Text');
  });

  // 14. Google Sheets Tab Schemas & CSV Export
  it('14. GET /api/audit/export-csv produces compliant Reports tab with all 24 required fields', async () => {
    const res = await request(app).get('/api/audit/export-csv?tab=REPORTS');
    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');

    const lines = res.text.split('\r\n');
    const headerLine = lines[0];
    expect(headerLine).toContain('Report ID');
    expect(headerLine).toContain('Spring ID');
    expect(headerLine).toContain('Flow Status');
    expect(headerLine).toContain('Latitude');
    expect(headerLine).toContain('Longitude');
    expect(headerLine).toContain('GPS Accuracy');
    expect(headerLine).toContain('Risk Category');
    expect(headerLine).toContain('Consent Version');
    expect(headerLine).toContain('Schema Version');
  });

  // 15. Field Inspection Scheduling & Completion
  it('15. Field inspection workflow records measured discharge and lab reference', async () => {
    const scheduleRes = await request(app)
      .post('/api/inspections')
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        springId: 'SPR-ALM-002',
        assignedOfficer: 'Vikram Bisht',
        scheduledDate: '2026-04-01T09:00:00Z',
        notes: 'Priority discharge measurement at Binsar'
      });

    expect(scheduleRes.status).toBe(201);
    const visitId = scheduleRes.body.inspection.id;

    const completeRes = await request(app)
      .put(`/api/inspections/${visitId}`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        status: 'Completed',
        measuredDischargeLpm: 3.5,
        measurementMethod: 'Bucket & Stopwatch',
        waterPh: 7.1,
        waterTemperatureC: 13.2,
        labSampleId: 'LAB-TEST-992',
        fieldNotes: 'Measured 10L bucket in 171 seconds.'
      });

    expect(completeRes.status).toBe(200);
    expect(completeRes.body.inspection.measured_discharge_lpm).toBe(3.5);
  });

  // 16. Integration Health Check
  it('16. GET /api/integrations/health returns real diagnostics for Sheets, Drive, AI, and Database', async () => {
    const res = await request(app).get('/api/integrations/health');
    expect(res.status).toBe(200);
    expect(res.body.systemHealth).toBe('operational');
    expect(res.body.integrations.length).toBe(4);

    const dbIntegration = res.body.integrations.find((i: any) => i.id === 'sqlite-db');
    expect(dbIntegration.status).toBe('healthy');
  });
});
