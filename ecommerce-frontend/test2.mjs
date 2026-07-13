import puppeteer from 'puppeteer';

(async () => {
  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
    
    await page.goto('http://localhost:3000/', { waitUntil: 'networkidle0' });
    
    // Evaluate dynamic import
    try {
      await page.evaluate(async () => {
        await import('/src/pages/Admin/Products/ProductsList.jsx');
      });
      console.log('Dynamic import succeeded');
    } catch (e) {
      console.log('EVAL ERROR:', e.message);
    }
    
    await browser.close();
  } catch (err) {
    console.error('SCRIPT ERROR:', err);
  }
})();
