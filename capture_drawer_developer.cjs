const path = require('path');
const { chromium } = require('./playwright-cli/node_modules/playwright-core');
const http = require('http');
const fs = require('fs');

function createStaticServer(distDir) {
  const mimeTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.woff2': 'font/woff2',
  };

  const server = http.createServer((req, res) => {
    let reqPath = req.url.split('?')[0];
    if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
    let filePath = path.join(distDir, reqPath);
    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distDir, 'index.html');
    }
    const ext = path.extname(filePath);
    const contentType = mimeTypes[ext] || 'application/octet-stream';
    fs.readFile(filePath, (err, data) => {
      if (err) { res.writeHead(404); res.end(); }
      else { res.writeHead(200, { 'Content-Type': contentType }); res.end(data); }
    });
  });

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function run() {
  const { server, port } = await createStaticServer(path.resolve('frontend/dist'));

  const browser = await chromium.launch({
    headless: true,
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    args: ['--window-size=1440,900', '--disable-web-security'],
  });

  const artifactDir = 'C:/Users/Windows/.gemini/antigravity/brain/df08521b-7530-4100-afcc-68aa1bd031e8';

  const devSession = {
    id: 'usr_developer',
    name: 'Developer Lead',
    email: 'developer@marqwon.internal',
    role: 'Developer',
    roleLabel: 'Developer Console Lead',
    avatarBg: 'from-indigo-600 via-blue-600 to-cyan-700',
    initials: 'DEV',
    department: 'Platform Engineering',
    permissions: ['all', 'developer', 'tickets', 'dns', 'diagnostics'],
    targetUrl: 'http://localhost:5176',
    status: 'Active',
    lastLogin: 'Active Now',
    authenticatedAt: new Date().toISOString(),
  };

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await context.addInitScript((session) => {
    localStorage.setItem('marqwon_admin_auth_session', JSON.stringify(session));
    localStorage.removeItem('marqwon_admin_explicit_logout');
  }, devSession);

  const page = await context.newPage();
  console.log(`Navigating to Frontend: http://127.0.0.1:${port}`);
  await page.goto(`http://127.0.0.1:${port}`, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(2000);

  // Click Main menu button to open drawer
  console.log('Opening drawer via Main menu button...');
  const menuBtn = page.locator('button[title="Main menu"]').first();
  await menuBtn.click({ force: true });
  await page.waitForTimeout(1000);

  // Screenshot of open drawer matching user request
  const ssPath = path.join(artifactDir, 'developer_drawer_button_verified.png');
  await page.screenshot({ path: ssPath });
  console.log('Saved screenshot:', ssPath);

  await browser.close();
  server.close();
  console.log('Drawer screenshot captured successfully!');
}

run().catch((err) => {
  console.error('Error running capture:', err);
  process.exit(1);
});
