const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

(async () => {
  const browser = await puppeteer.launch({headless: 'new'});
  const page = await browser.newPage();
  await page.goto('http://localhost:3000/login', {waitUntil: 'networkidle2'});
  await page.type('input[type="email"]', 'manoj@yopmail.com');
  await page.type('input[type="password"]', 'Password123@');
  await page.click('button[type="submit"]');
  await page.waitForNavigation();
  
  await page.goto('http://localhost:3000/admin/products/6a3ba339b3bbd55b4647aa8a/edit', {waitUntil: 'networkidle2'});
  await page.waitForSelector('input[type="file"]');
  const fileInput = await page.$('input[type="file"]');
  
  const originalPath = path.join(__dirname, '..', 'ecommerce-backend', 'uploads', 'products', '1782293490075-instagram.webp');
  const originalStat = fs.statSync(originalPath);
  console.log('Original File:', originalPath, originalStat.size, 'bytes');
  
  page.on('response', async (res) => {
    if (res.url().includes('/images') && res.request().method() === 'POST') {
      console.log('Response Status:', res.status());
      try { console.log('Response Body:', await res.json()); } catch(e){}
    }
  });

  await fileInput.uploadFile(originalPath);
  await new Promise(r => setTimeout(r, 4000));
  
  console.log('Upload complete.');
  await browser.close();
})();
