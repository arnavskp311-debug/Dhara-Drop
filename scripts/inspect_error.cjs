const { chromium } = require('playwright-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TARGET_URL = 'https://code-xi-indol.vercel.app/';

async function inspectEndpoints() {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true
  });
  const page = await browser.newPage();

  page.on('response', async resp => {
    if (resp.status() >= 400) {
      let body = '';
      try { body = await resp.text(); } catch {}
      console.log(`[HTTP ${resp.status()}] ${resp.url()}`);
      console.log(`Response body: ${body.slice(0, 300)}`);
    }
  });

  console.log('Navigating to landing page...');
  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  await browser.close();
}

inspectEndpoints();
