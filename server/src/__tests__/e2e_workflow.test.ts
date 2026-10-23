import { describe, it, expect, beforeAll } from 'vitest';
import request from 'supertest';
import { app } from '../index.js';
import { db } from '../db/connection.js';
import { seedDatabase } from '../db/seed.js';
import { generateToken } from '../middleware/auth.js';
import path from 'path';
import fs from 'fs';

describe('END-TO-END WORKFLOW VERIFICATION (14 Acceptance Steps)', () => {
  let reviewerToken: string;
  let testPhotoPath: string;
  let createdReportId: string;
  let proposedSpringId: string;
  const idempotencyKey = `e2e-idemp-${Date.now()}`;

  beforeAll(() => {
    seedDatabase();

    reviewerToken = generateToken({
      id: 'usr-reviewer-01',
      email: 'reviewer.almora@dharadrop.uk.gov.in',
      role: 'reviewer',
      fullName: 'Rajesh Joshi',
      districtJurisdiction: 'Almora'
    });

    testPhotoPath = path.resolve(__dirname, '../../uploads/test_sample.jpg');
    if (!fs.existsSync(testPhotoPath)) {
      fs.writeFileSync(testPhotoPath, Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46]));
    }
  });

  // Steps 1 & 2: Propose new spring & verify duplicate check
  it('Steps 1 & 2: Initiate reporting and verify duplicate spring check', async () => {
    const dupCheck = await request(app)
      .post('/api/springs/check-duplicate')
      .send({
        name: 'Gauri Kund Holy Dhara',
        village: 'Kausani',
        district: 'Bageshwar',
        latitude: 29.854,
        longitude: 79.605
      });
    expect(dupCheck.status).toBe(200);
    expect(dupCheck.body).toHaveProperty('hasDuplicates');
  });

  // Steps 3, 4, 5, 6, 7: Upload photo, flow status, GPS, review, and confirm persistence
  it('Steps 3-7: Submit complete spring report with photo, flow, and GPS, confirming canonical persistence', async () => {
    const res = await request(app)
      .post('/api/reports')
      .attach('photo', testPhotoPath)
      .field('springName', 'Gauri Kund Holy Dhara')
      .field('village', 'Kausani')
      .field('district', 'Bageshwar')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Trickling')
      .field('latitude', '29.8540')
      .field('longitude', '79.6050')
      .field('locationSource', 'GPS')
      .field('gpsAccuracy', '3.4')
      .field('visibleErosion', 'true')
      .field('constructionNearby', 'false')
      .field('discolorationDebris', 'true')
      .field('recentRainfall', 'false')
      .field('userNotes', 'E2E automated flow observation')
      .field('reporterContact', 'volunteer@test.org')
      .field('idempotencyKey', idempotencyKey)
      .field('consentVersion', 'v1.0')
      .field('isDemo', 'true');

    expect(res.status).toBe(201);
    expect(res.body.reportId).toBeDefined();
    expect(res.body.initialStatus).toBe('Awaiting Verification');
    expect(res.body.report.flow_status).toBe('Trickling');
    expect(res.body.aiAdvisory).toBeDefined();

    createdReportId = res.body.reportId;
    proposedSpringId = res.body.report.spring_id;
  });

  // Steps 8 & 9: Open reviewer dashboard and verify the report
  it('Steps 8 & 9: Open reviewer queue and verify the submitted report', async () => {
    const queueRes = await request(app)
      .get('/api/reports?review_status=Awaiting%20Verification')
      .set('Authorization', `Bearer ${reviewerToken}`);
    expect(queueRes.status).toBe(200);
    const inQueue = queueRes.body.reports.some((r: any) => r.id === createdReportId);
    expect(inQueue).toBe(true);

    const verifyRes = await request(app)
      .put(`/api/reports/${createdReportId}/verify`)
      .set('Authorization', `Bearer ${reviewerToken}`)
      .send({
        reviewStatus: 'Verified',
        riskCategory: 'Medium',
        riskExplanation: 'Verified low discharge requiring desilting',
        internalNotes: 'Field officer Vikram Bisht notified'
      });
    expect(verifyRes.status).toBe(200);
    expect(verifyRes.body.report.review_status).toBe('Verified');
    expect(verifyRes.body.report.risk_category).toBe('Medium');
  });

  // Step 10: Confirm that the map and dashboard update with real DB counts
  it('Step 10: Confirm that map list and dashboard analytics reflect verified report', async () => {
    const dashRes = await request(app).get('/api/analytics/dashboard');
    expect(dashRes.status).toBe(200);
    expect(dashRes.body.metrics.totalReports).toBeGreaterThan(6);

    const springsRes = await request(app).get('/api/springs');
    expect(springsRes.status).toBe(200);
    const updatedSpring = springsRes.body.springs.find((s: any) => s.id === proposedSpringId);
    expect(updatedSpring).toBeDefined();
    expect(updatedSpring.latest_flow_status).toBe('Trickling');
  });

  // Step 11: Confirm public users cannot access private contact or raw coordinates
  it('Step 11: Confirm public visitors receive fuzzed coordinates and redacted contact info', async () => {
    const publicRes = await request(app).get(`/api/reports/${createdReportId}`);
    expect(publicRes.status).toBe(200);
    expect(publicRes.body.report.isCoordinateFuzzed).toBe(true);
    expect(publicRes.body.report.reporter_contact).toBe('[Protected]');
    expect(publicRes.body.report.internal_reviewer_notes).toBeNull();
  });

  // Steps 12 & 13: Simulate failed network retry and confirm duplicate protection
  it('Steps 12 & 13: Handle network retry idempotently without creating duplicate report', async () => {
    const retryRes = await request(app)
      .post('/api/reports')
      .attach('photo', testPhotoPath)
      .field('springName', 'Gauri Kund Holy Dhara')
      .field('village', 'Kausani')
      .field('district', 'Bageshwar')
      .field('sourceType', 'Dhara')
      .field('flowStatus', 'Trickling')
      .field('latitude', '29.8540')
      .field('longitude', '79.6050')
      .field('locationSource', 'GPS')
      .field('idempotencyKey', idempotencyKey); // Duplicate key

    expect(retryRes.status).toBe(200);
    expect(retryRes.body.isDuplicateHandled).toBe(true);
    expect(retryRes.body.report.id).toBe(createdReportId);

    // Verify DB count has not duplicated
    const countRes = db.prepare('SELECT COUNT(*) as count FROM reports WHERE idempotency_key = ?').get(idempotencyKey) as any;
    expect(countRes.count).toBe(1);
  });

  // Step 14: Test empty state and filter fallback
  it('Step 14: Verify empty state handling when no matching records exist', async () => {
    const emptyRes = await request(app).get('/api/springs?search=NonExistentSpringXYZ');
    expect(emptyRes.status).toBe(200);
    expect(emptyRes.body.springs).toHaveLength(0);
  });
});
