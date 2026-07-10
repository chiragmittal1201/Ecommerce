const puppeteer = require('puppeteer'); 
const fs = require('fs'); 
const path = require('path'); 

(async () => { 
  const browser = await puppeteer.launch({ headless: 'new' }); 
  const page = await browser.newPage(); 
  
  const networkRequests = []; 
  page.on('request', req => { 
    if (req.url().includes('images') && req.method() === 'POST') { 
      networkRequests.push({ url: req.url(), postDataLength: req.postData() ? req.postData().length : 0 }); 
    } 
  }); 

  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' }); 
  await page.type('input[type="email"]', 'manoj@yopmail.com'); 
  await page.type('input[type="password"]', 'Password123@'); 
  await page.click('button[type="submit"]'); 
  await page.waitForNavigation({ waitUntil: 'networkidle2' }); 

  await page.goto('http://localhost:3000/admin/products/6a3ba339b3bbd55b4647aa8a/edit', { waitUntil: 'networkidle2' }); 
  await page.waitForSelector('input[type="file"]'); 
  const fileInput = await page.$('input[type="file"]'); 

  // Create 1x1 dummy PNG
  const testImgPath = path.join(__dirname, 'test_upload.png'); 
  const buf = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=', 'base64'); 
  fs.writeFileSync(testImgPath, buf); 
  
  console.log('1. ORIGINAL FILE:'); 
  console.log({ filename: path.basename(testImgPath), extension: '.png', size: buf.length }); 
  
  await fileInput.uploadFile(testImgPath); 
  await new Promise(r => setTimeout(r, 2000)); 

  console.log('\n2. CAPTURED MULTIPART REQUEST (Puppeteer intercepted):'); 
  console.log(networkRequests); 
  
  await browser.close(); 
  fs.unlinkSync(testImgPath); 
})();
