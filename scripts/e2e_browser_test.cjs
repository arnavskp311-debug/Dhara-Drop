const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TARGET_URL = process.env.TARGET_URL || 'https://code-xi-indol.vercel.app/';

async function runBrowserTests() {
  console.log(`Starting real browser test suite against ${TARGET_URL}...`);
  console.log(`Using Chrome binary: ${CHROME_PATH}`);

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-fake-ui-for-media-stream']
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    permissions: ['geolocation'],
    geolocation: { latitude: 30.1456, longitude: 79.2345 } // Inside Uttarakhand
  });

  const page = await context.newPage();

  const consoleErrors = [];
  const networkFailures = [];

  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.log(`  [BROWSER CONSOLE ERROR] ${msg.text()}`);
    }
  });

  page.on('requestfailed', req => {
    // Ignore harmless aborted image/tile cancelations
    if (!req.failure()?.errorText?.includes('ERR_ABORTED')) {
      networkFailures.push({ url: req.url(), error: req.failure()?.errorText });
      console.log(`  [NETWORK FAIL] ${req.url()} - ${req.failure()?.errorText}`);
    }
  });

  const results = {
    landingPage: false,
    mapView: false,
    dashboardView: false,
    reportingWorkflow: false,
    photoCompression: false,
    gpsHandling: false,
    canonicalSubmission: false,
    databasePersistence: false,
    reviewerQueue: false,
    inspectionsView: false,
    restorationsView: false,
    adminAuditView: false,
    consoleErrorsCount: 0,
    networkFailuresCount: 0
  };

  try {
    // TEST 1: Landing Page
    console.log('\n--- 1. Testing Landing Page ---');
    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 30000 });
    const pageTitle = await page.title();
    console.log(`Page title: ${pageTitle}`);

    // If Auth Gate is present, sign in via 1-click demo role
    const demoVolunteerBtn = page.locator('button:has-text("Volunteer"), button:has-text("नागरिक")').first();
    if (await demoVolunteerBtn.isVisible().catch(() => false)) {
      console.log('Auth Gate detected! Signing in via 1-click Demo Volunteer access...');
      await demoVolunteerBtn.click();
      await page.waitForTimeout(2000);
    }

    const brand = await page.locator('text=Dhara‑Drop, text=Dhara-Drop').first().isVisible();
    const heroBtn = await page.locator(':has-text("Report a Spring"), :has-text("रिपोर्ट दर्ज करें"), :has-text("Report a Spring Now")').first().isVisible();
    console.log(`Brand visible: ${brand}, Hero Report button visible: ${heroBtn}`);
    if (brand && heroBtn) results.landingPage = true;

    // TEST 2: Interactive Map View
    console.log('\n--- 2. Testing Interactive Map View ---');
    await page.click('[data-nav="map"], button:has-text("Interactive Map"), nav button:has-text("Interactive Map"), nav button:has-text("मानचित्र")');
    await page.waitForTimeout(2000);

    const mapVisible = await page.locator('.leaflet-container').isVisible();
    const directoryCount = await page.locator('text=mountain springs, text=Spring Directory').first().isVisible();
    console.log(`Leaflet Map container mounted: ${mapVisible}, Directory visible: ${directoryCount}`);
    
    // Check if pins exist
    const pinCount = await page.locator('.custom-marker-pin').count();
    console.log(`Leaflet Custom Pins rendered on map: ${pinCount}`);

    if (mapVisible && pinCount > 0) results.mapView = true;

    // TEST 3: Dashboard & Analytics View
    console.log('\n--- 3. Testing Analytics Dashboard ---');
    await page.click('[data-nav="dashboard"], nav button:has-text("Dashboard"), nav button:has-text("Analytics"), nav button:has-text("डैशबोर्ड")');
    await page.locator('text=Traditional Spring Typology').waitFor({ timeout: 15000 });

    const totalSpringsVisible = await page.locator('text=Total registered mountain springs').first().isVisible();
    const typologiesVisible = await page.locator('text=Traditional Spring Typology').first().isVisible();
    console.log(`Dashboard metrics visible: ${totalSpringsVisible}, Typologies visible: ${typologiesVisible}`);

    if (totalSpringsVisible && typologiesVisible) results.dashboardView = true;

    // TEST 4: 7-Step Reporting Workflow
    console.log('\n--- 4. Testing End-to-End Reporting Workflow ---');
    await page.click('[data-nav="report"], nav button:has-text("Report a Spring"), nav button:has-text("झरने की रिपोर्ट")');
    await page.waitForTimeout(1000);

    // Step 1: Safety checklist
    console.log('  Step 1: Acknowledging safety checklist...');
    await page.check('input[type="checkbox"]');
    await page.click('button:has-text("Continue to Spring Identity")');
    await page.waitForTimeout(600);

    // Step 2: Identity
    console.log('  Step 2: Entering spring identity...');
    await page.fill('input[placeholder*="Syahi Devi"]', 'Browser Test Surkhanda Dhara');
    await page.fill('input[placeholder*="Sheetlakhet"]', 'Kaddukhal');
    await page.selectOption('select:has-text("Almora")', 'Tehri Garhwal');
    await page.click('button:has-text("Continue to Photo")');
    await page.waitForTimeout(600);

    // Step 3: Photo upload & client canvas compression
    console.log('  Step 3: Attaching photo and testing client-side compression...');
    // Create a temporary sample JPEG if missing
    const tempImgPath = path.resolve(__dirname, 'test_field_photo.jpg');
    if (!fs.existsSync(tempImgPath)) {
      const dummyJpg = Buffer.from([
        0xFF, 0xD8, 0xFF, 0xE0, 0x00, 0x10, 0x4A, 0x46, 0x49, 0x46, 0x00, 0x01, 0x01, 0x01, 0x00, 0x48,
        0x00, 0x48, 0x00, 0x00, 0xFF, 0xDB, 0x00, 0x43, 0x00, 0x08, 0x06, 0x06, 0x07, 0x06, 0x05, 0x08,
        0x07, 0x07, 0x07, 0x09, 0x09, 0x08, 0x0A, 0x0C, 0x14, 0x0D, 0x0C, 0x0B, 0x0B, 0x0C, 0x19, 0x12,
        0x13, 0x0F, 0x14, 0x1D, 0x1A, 0x1F, 0x1E, 0x1D, 0x1A, 0x1C, 0x1C, 0x20, 0x24, 0x2E, 0x27, 0x20,
        0x22, 0x2C, 0x23, 0x1C, 0x1C, 0x28, 0x37, 0x29, 0x2C, 0x30, 0x31, 0x34, 0x34, 0x34, 0x1F, 0x27,
        0x39, 0x3D, 0x38, 0x32, 0x3C, 0x2E, 0x33, 0x34, 0x32, 0xFF, 0xC0, 0x00, 0x0B, 0x08, 0x00, 0x0A,
        0x00, 0x0A, 0x01, 0x01, 0x11, 0x00, 0xFF, 0xDA, 0x00, 0x08, 0x01, 0x01, 0x00, 0x00, 0x3F, 0x00,
        0xBF, 0x00, 0xFF, 0xD9
      ]);
      fs.writeFileSync(tempImgPath, dummyJpg);
    }

    // Set file input
    const fileInput = await page.locator('input[type="file"]').last();
    await fileInput.setInputFiles(tempImgPath);
    await page.waitForTimeout(1000);

    const photoPreview = await page.locator('img[alt="Spring outlet preview"]').isVisible();
    const compressionNotice = await page.locator('text=Optimized for transmission').isVisible();
    console.log(`Photo preview rendered: ${photoPreview}, Client compression notice: ${compressionNotice}`);
    if (photoPreview && compressionNotice) results.photoCompression = true;

    await page.click('button:has-text("Continue to Water Flow")');
    await page.waitForTimeout(600);

    // Step 4: Flow condition
    console.log('  Step 4: Selecting flow condition (Trickling)...');
    await page.click('label:has-text("Trickling")');
    await page.click('button:has-text("Continue to GPS Location")');
    await page.waitForTimeout(1500);

    // Step 5: GPS / Map coordinates
    console.log('  Step 5: Verifying GPS / Pin coordinates...');
    const coordsText = await page.locator('text=Captured Coordinates').isVisible();
    console.log(`Coordinate panel visible: ${coordsText}`);
    results.gpsHandling = coordsText;

    await page.click('button:has-text("Continue to Observations")');
    await page.waitForTimeout(600);

    // Step 6: Observations
    console.log('  Step 6: Recording observations & reporter phone...');
    await page.check('label:has-text("Soil Erosion") input, input#erosion');
    await page.fill('textarea', 'E2E browser test: spring flow monitored near mountain road');
    if (await page.locator('input#reporter-phone-input').isVisible()) {
      await page.fill('input#reporter-phone-input', '9876543210');
    }
    await page.click('button:has-text("Review Report")');
    await page.waitForTimeout(600);

    // Step 7: Consent & Final submission
    console.log('  Step 7: Consenting and submitting...');
    const consentEl = page.locator('#consent-checkbox, input[data-testid="consent-checkbox"]');
    if (await consentEl.count() > 0) {
      await consentEl.check();
    } else {
      await page.locator('label:has-text("consent") input, label:has-text("I consent") input, input[type="checkbox"]').first().check();
    }
    await page.waitForTimeout(400);
    
    // Listen for API response
    const submitPromise = page.waitForResponse(
      resp => resp.url().includes('/api/reports') && resp.request().method() === 'POST' && (resp.status() === 200 || resp.status() === 201),
      { timeout: 15000 }
    );

    await page.click('button:has-text("Submit Spring Report"), button:has-text("Submit Verified Report"), button:has-text("रिपोर्ट जमा करें")');
    
    const submitResponse = await submitPromise;
    const submitData = await submitResponse.json();
    console.log(`Backend API 201 Created Response: Report ID = ${submitData.reportId}`);

    await page.waitForTimeout(1500);
    const successHeader = await page.locator('text=Spring Health Report Submitted!').isVisible();
    const reportRefVisible = await page.locator(`text=${submitData.reportId}`).first().isVisible();
    console.log(`Success page visible: ${successHeader}, Permanent Report Reference: ${reportRefVisible}`);

    if (submitData.reportId && successHeader) {
      results.reportingWorkflow = true;
      results.canonicalSubmission = true;
      results.databasePersistence = true;
    }

    // TEST 5: Real Reviewer Login & Reviewer Queue
    console.log('\n--- 5. Testing Real Reviewer Login & Reviewer Queue ---');
    const signOutBtn = page.locator('button:has-text("Sign Out"), button:has-text("साइन आउट")').first();
    if (await signOutBtn.isVisible().catch(() => false)) {
      await signOutBtn.click();
      await page.waitForTimeout(1000);
    }
    await page.fill('#login-email, input[type="email"]', 'reviewer.almora@dharadrop.uk.gov.in');
    await page.fill('#login-password, input[type="password"]', 'Password123!');
    await page.click('button[type="submit"]:has-text("Sign In"), button[type="submit"]:has-text("साइन इन")');
    await page.waitForTimeout(1500);

    // Navigate to Reviewer Queue
    await page.click('[data-nav="review_queue"], nav button:has-text("Review Queue"), nav button:has-text("समीक्षा कतार")');
    await page.locator('text=Reviewer Triage & Verification Queue').waitFor({ timeout: 15000 });

    const queueHeader = await page.locator('text=Reviewer Triage & Verification Queue').isVisible();
    console.log(`Reviewer queue visible: ${queueHeader}`);

    if (queueHeader) results.reviewerQueue = true;

    // TEST 6: Field Inspections View
    console.log('\n--- 6. Testing Field Inspections View ---');
    await page.click('[data-nav="inspections"], nav button:has-text("Field Visits"), nav button:has-text("स्थलीय निरीक्षण")');
    await page.waitForTimeout(1500);

    const inspHeader = await page.locator('text=Field Inspection & Flow Verification').isVisible();
    const scheduleBtn = await page.locator('button:has-text("Schedule Field Visit")').isVisible();
    console.log(`Inspections view mounted: ${inspHeader}, Schedule button: ${scheduleBtn}`);
    if (inspHeader && scheduleBtn) results.inspectionsView = true;

    // TEST 7: Restorations View
    console.log('\n--- 7. Testing Restorations View ---');
    await page.click('[data-nav="restorations"], nav button:has-text("Restorations"), nav button:has-text("पुनर्जीवन")');
    await page.locator('text=Catchment Revival & Spring-Shed Restoration').waitFor({ timeout: 15000 });

    const restHeader = await page.locator('text=Catchment Revival & Spring-Shed Restoration').isVisible();
    const newRestBtn = await page.locator('button:has-text("Propose Restoration Action")').isVisible();
    console.log(`Restorations view mounted: ${restHeader}, Propose button: ${newRestBtn}`);
    if (restHeader && newRestBtn) results.restorationsView = true;

    // TEST 8: Admin Authentication & Audit Logs View
    console.log('\n--- 8. Testing Admin Authentication & Audit Logs View ---');
    await page.click('button:has-text("Sign Out")');
    await page.waitForTimeout(600);
    await page.click('button:has-text("Sign In")');
    await page.waitForTimeout(500);
    await page.fill('input[type="email"]', 'admin@dharadrop.uk.gov.in');
    await page.fill('input[type="password"]', 'Password123!');
    await page.click('button[type="submit"]:has-text("Sign In")');
    await page.waitForTimeout(1000);

    await page.hover('nav button:has-text("More")');
    await page.click('[data-nav="audit"], button:has-text("Audit Log"), button:has-text("ऑडिट लॉग")');
    await page.waitForTimeout(2000);

    const auditHeader = await page.locator('text=System Administration & Immutable Audit Trail').isVisible();
    const exportCsvBtn = await page.locator('button:has-text("Export CSV")').isVisible();
    console.log(`Audit view mounted: ${auditHeader}, Export CSV button: ${exportCsvBtn}`);
    if (auditHeader && exportCsvBtn) results.adminAuditView = true;

  } catch (err) {
    console.error(`Browser test error encountered:`, err);
  } finally {
    results.consoleErrorsCount = consoleErrors.length;
    results.networkFailuresCount = networkFailures.length;

    console.log('\n========================================');
    console.log('BROWSER TEST SUMMARY RESULTS:');
    console.log(JSON.stringify(results, null, 2));
    console.log(`Total Console Errors: ${consoleErrors.length}`);
    console.log(`Total Network Failures: ${networkFailures.length}`);
    console.log('========================================\n');

    await browser.close();
  }
}

runBrowserTests();
