const { chromium } = require('playwright-core');

async function check404() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage();
  
  page.on('response', resp => {
    if (resp.status() >= 400) {
      console.log(`[HTTP ${resp.status()}] ${resp.url()}`);
    }
  });

  page.on('console', msg => {
    console.log(`[CONSOLE ${msg.type()}] ${msg.text()}`);
  });

  console.log('Navigating to home...');
  await page.goto('https://code-xi-indol.vercel.app/', { waitUntil: 'networkidle' });

  console.log('Switching to reviewer...');
  await page.click('button[title*="Role"]');
  await page.waitForTimeout(400);
  await page.click('button:has-text("Reviewer (Almora)")');
  await page.waitForTimeout(1000);

  console.log('Navigating to review queue...');
  await page.click('[data-nav="review_queue"]');
  await page.waitForTimeout(3000);

  console.log('Navigating to restorations...');
  await page.click('[data-nav="restorations"]');
  await page.waitForTimeout(3000);

  console.log('Navigating to dashboard...');
  await page.click('[data-nav="dashboard"]');
  await page.waitForTimeout(3000);

  await browser.close();
}

check404();
