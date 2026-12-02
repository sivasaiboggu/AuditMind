// Wave 8 final verification: bottom-of-page render and reduced-motion render.
// Usage: node scripts/wave8-verify.mjs <dist-dir> <out-dir> <tag>
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const [distDir, outDir, tag] = process.argv.slice(2);
assert.ok(distDir && outDir && tag, 'Usage: node scripts/wave8-verify.mjs <dist> <out> <tag>');

const dist = path.resolve(distDir);
const out = path.resolve(outDir);
await mkdir(out, { recursive: true });

const types = {
  '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript',
  '.png': 'image/png', '.woff2': 'font/woff2', '.woff': 'font/woff',
  '.svg': 'image/svg+xml', '.webmanifest': 'application/manifest+json',
};

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let file = path.join(dist, decodeURIComponent(url.pathname));
    if (url.pathname === '/' || url.pathname.endsWith('/')) file = path.join(file, 'index.html');
    let body;
    try {
      body = await readFile(file);
    } catch {
      body = await readFile(path.join(dist, 'index.html'));
      file = path.join(dist, 'index.html');
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] ?? 'application/octet-stream' });
    res.end(body);
  } catch {
    res.writeHead(404).end('not found');
  }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;

const browser = await chromium.launch({ args: ['--no-sandbox'] });
try {
  // Bottom of the page at desktop and mobile: caution note and footer.
  for (const [width, height, name] of [[1440, 900, '1440'], [390, 844, '390']]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(out, `${tag}-bottom-${name}.png`) });
    console.log(`${tag}-bottom-${name}.png done, console errors: ${errors.length}`);
    for (const e of errors) console.log('  ERR:', e.slice(0, 200));
    await page.close();
  }

  // Reduced motion: hero still page, seal static, all steps full strength.
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(out, `${tag}-reduced-hero.png`) });
  const sealTop = await page.evaluate(() => {
    const el = document.querySelector('#how-it-works');
    return el ? el.getBoundingClientRect().top + window.scrollY : 0;
  });
  await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), sealTop);
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, `${tag}-reduced-seal.png`) });
  const steps = await page.evaluate(() => {
    const items = [...document.querySelectorAll('.seal-steps li')];
    return items.map((li) => getComputedStyle(li).opacity);
  });
  console.log(`${tag}-reduced shots done, step opacities: ${steps.join(', ')}, console errors: ${errors.length}`);
  for (const e of errors) console.log('  ERR:', e.slice(0, 200));
  await page.close();
} finally {
  await browser.close();
  server.close();
}
console.log('done');
