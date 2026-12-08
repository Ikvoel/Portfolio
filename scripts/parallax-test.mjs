import puppeteer from 'puppeteer-core';
(async () => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args:['--no-sandbox','--disable-setuid-sandbox']
  });
  const page = await browser.newPage();
  const filePath = `file://${process.cwd().replace(/\\/g,'/')}/dist/index.html`;
  await page.goto(filePath, {waitUntil:'networkidle0'});
  const getTransforms = async () => {
    return await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('div[aria-hidden].fixed > div'));
      return els.map(el => el.style.transform || 'none');
    });
  };
  const before = await getTransforms();
  await page.evaluate(() => window.scrollTo(0, 1000));
  await page.waitForTimeout(1000);
  const after = await getTransforms();
  console.log('Before:', before);
  console.log('After:', after);
  await browser.close();
})();
(async () => {
  const browser = await puppeteer.launch({headless: true, args:['--no-sandbox','--disable-setuid-sandbox']});
  const page = await browser.newPage();
  const filePath = `file://${process.cwd().replace(/\\/g,'/')}/dist/index.html`;
  await page.goto(filePath, {waitUntil:'networkidle0'});
  const getTransforms = async () => {
    return await page.evaluate(() => {
      const els = Array.from(document.querySelectorAll('div[aria-hidden].fixed > div'));
      return els.map(el => el.style.transform || 'none');
    });
  };
  const before = await getTransforms();
  await page.evaluate(() => window.scrollTo(0, 1000));
  await page.waitForTimeout(1000);
  const after = await getTransforms();
  console.log('Before:', before);
  console.log('After:', after);
  await browser.close();
})();
