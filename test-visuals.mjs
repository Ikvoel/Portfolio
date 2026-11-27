import puppeteer from 'puppeteer-core';
import { spawn } from 'child_process';
import path from 'path';
import fs from 'fs';

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const ARTIFACT_DIR = 'C:\\Users\\ACER\\.gemini\\antigravity\\brain\\aeb671ff-230a-4386-957f-c7d5bbf0d2c8';
const PORT = 4174; // changed to avoid conflict
const URL = `http://localhost:${PORT}`;

async function main() {
  console.log('Starting preview server...');
  const server = spawn('cmd.exe', ['/c', 'npx', 'vite', 'preview', '--port', String(PORT), '--strictPort'], {
    cwd: 'c:\\Users\\ACER\\Documents\\Portfolio',
    stdio: 'pipe',
  });

  server.stdout.on('data', (d) => console.log('[server stdout]', d.toString().trim()));
  server.stderr.on('data', (d) => console.log('[server stderr]', d.toString().trim()));

  // Wait for server to start
  await new Promise((resolve) => setTimeout(resolve, 3000));

  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const viewports = [
    { name: 'mobile_360x740', width: 360, height: 740 },
    { name: 'mobile_375x667', width: 375, height: 667 },
    { name: 'mobile_390x844', width: 390, height: 844 },
    { name: 'mobile_412x915', width: 412, height: 915 },
    { name: 'tablet_768x1024', width: 768, height: 1024 },
    { name: 'desktop_1440x900', width: 1440, height: 900 },
    { name: 'desktop_1920x1080', width: 1920, height: 1080 },
  ];

  for (const vp of viewports) {
    const page = await browser.newPage();
    await page.setViewport({ width: vp.width, height: vp.height });
    await page.goto(URL, { waitUntil: 'load', timeout: 20000 });
    await new Promise((r) => setTimeout(r, 800));

    // Evaluate layout metrics
    const metrics = await page.evaluate(() => {
      const docWidth = document.documentElement.scrollWidth;
      const winWidth = window.innerWidth;
      const hasHorizontalScroll = docWidth > winWidth;

      // Hero checks
      const hero = document.querySelector('.hero-page-shell');
      const heroRight = hero ? hero.getBoundingClientRect().right : 0;

      // About checks
      const about = document.getElementById('about-section');
      let overlapDetails = null;
      if (about) {
        about.scrollIntoView();
        const photo = about.querySelector('.collage-layer-photostack, .desktop-layer-photostack') ||
                      about.querySelector('div[title*="photo"]');
        const bioText = about.querySelector('.paper-story-body');
        const paper = about.querySelector('.desktop-layer-paper') || about.querySelector('div[style*="rotate(-1deg)"]');
        const slip = about.querySelector('.desktop-layer-filmslip') || about.querySelector('div[style*="rotate(-3deg)"]');

        const photoRect = photo ? photo.getBoundingClientRect() : null;
        const bioRect = bioText ? bioText.getBoundingClientRect() : null;
        const paperRect = paper ? paper.getBoundingClientRect() : null;
        const slipRect = slip ? slip.getBoundingClientRect() : null;

        // Check if photo overlaps bio text
        let photoOverlapsBio = false;
        if (photoRect && bioRect) {
          photoOverlapsBio = !(
            photoRect.right < bioRect.left ||
            photoRect.left > bioRect.right ||
            photoRect.bottom < bioRect.top ||
            photoRect.top > bioRect.bottom
          );
        }

        // Check if slip overlaps bio text
        let slipOverlapsBio = false;
        if (slipRect && bioRect) {
          slipOverlapsBio = !(
            slipRect.right < bioRect.left ||
            slipRect.left > bioRect.right ||
            slipRect.bottom < bioRect.top ||
            slipRect.top > bioRect.bottom
          );
        }

        overlapDetails = {
          photoOverlapsBio,
          slipOverlapsBio,
          bioRect,
          photoRect,
          paperRect,
        };
      }

      return {
        docWidth,
        winWidth,
        hasHorizontalScroll,
        heroRight,
        overlapDetails,
      };
    });

    console.log(`[${vp.name}] metrics:`, JSON.stringify(metrics, null, 2));

    // Scroll to Hero and screenshot
    await page.evaluate(() => window.scrollTo(0, 0));
    await new Promise((r) => setTimeout(r, 400));
    const heroScreenshotPath = path.join(ARTIFACT_DIR, `verified_hero_${vp.name}.png`);
    await page.screenshot({ path: heroScreenshotPath });

    // Scroll to About and screenshot
    await page.evaluate(() => {
      const el = document.getElementById('about-section');
      if (el) el.scrollIntoView();
    });
    await new Promise((r) => setTimeout(r, 400));
    const aboutScreenshotPath = path.join(ARTIFACT_DIR, `verified_about_${vp.name}.png`);
    await page.screenshot({ path: aboutScreenshotPath });

    await page.close();
  }

  // Also test 130% browser text zoom on mobile (390x844)
  console.log('Testing 130% browser zoom on mobile...');
  const zoomPage = await browser.newPage();
  await zoomPage.setViewport({ width: 390, height: 844 });
  await zoomPage.goto(URL, { waitUntil: 'load', timeout: 20000 });
  await new Promise((r) => setTimeout(r, 500));

  await zoomPage.evaluate(() => {
    document.body.style.zoom = '1.3';
    const el = document.getElementById('about-section');
    if (el) el.scrollIntoView();
  });
  await new Promise((r) => setTimeout(r, 600));

  const zoomMetrics = await zoomPage.evaluate(() => {
    const about = document.getElementById('about-section');
    const photo = about.querySelector('div[title*="photo"]');
    const bioText = about.querySelector('.paper-story-body');
    const photoRect = photo ? photo.getBoundingClientRect() : null;
    const bioRect = bioText ? bioText.getBoundingClientRect() : null;

    let photoOverlapsBio = false;
    if (photoRect && bioRect) {
      photoOverlapsBio = !(
        photoRect.right < bioRect.left ||
        photoRect.left > bioRect.right ||
        photoRect.bottom < bioRect.top ||
        photoRect.top > bioRect.bottom
      );
    }
    return { photoOverlapsBio, bioRect, photoRect };
  });

  console.log('[mobile_390x844 130% zoom] metrics:', JSON.stringify(zoomMetrics, null, 2));
  const zoomScreenshotPath = path.join(ARTIFACT_DIR, 'verified_about_mobile_390x844_zoom130.png');
  await zoomPage.screenshot({ path: zoomScreenshotPath });
  await zoomPage.close();

  await browser.close();
  server.kill();
  console.log('Verification completed successfully!');
}

main().catch((err) => {
  console.error('Error running verification:', err);
  process.exit(1);
});
