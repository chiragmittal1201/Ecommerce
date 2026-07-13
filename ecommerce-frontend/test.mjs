import puppeteer from 'puppeteer';

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
    
    // Log network errors
    page.on('requestfailed', request => {
      console.log('REQUEST FAILED:', request.url(), request.failure().errorText);
    });

    page.on('response', response => {
      if (!response.ok()) {
        console.log('RESPONSE NOT OK:', response.url(), response.status());
      }
    });

    await page.goto('http://localhost:3000/admin/products', { waitUntil: 'networkidle0' });
    
    await browser.close();
  } catch (err) {
    console.error('SCRIPT ERROR:', err);
  }
})();
