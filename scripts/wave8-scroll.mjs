// Wave 8 scroll check: serve a dist folder, scroll through the seal story
// and shoot each chapter at desktop and mobile widths.
// Usage: node scripts/wave8-scroll.mjs <dist-dir> <out-dir> <tag>
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const [distDir, outDir, tag] = process.argv.slice(2);
assert.ok(distDir && outDir && tag, 'Usage: node scripts/wave8-scroll.mjs <dist> <out> <tag>');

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
    const body = await readFile(file);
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
  for (const [width, height, name] of [[1440, 900, '1440'], [390, 844, '390']]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    const sealTop = await page.evaluate(() => {
      const el = document.querySelector('#how-it-works');
      return el ? el.getBoundingClientRect().top + window.scrollY : 0;
    });
    console.log(`${name}: seal section top at ${Math.round(sealTop)}px`);
    const stops = width >= 900 ? [0, 0.5, 0.95] : [0, 0.5];
    for (let i = 0; i < stops.length; i += 1) {
      const y = Math.round(sealTop + stops[i] * 1800);
      await page.evaluate((to) => window.scrollTo({ top: to, behavior: 'instant' }), y);
      await page.waitForTimeout(1600);
      const active = await page.evaluate(() => {
        const el = document.querySelector('.seal-steps li[data-active="true"] h3');
        return el ? el.textContent : 'none';
      });
      await page.screenshot({ path: path.join(out, `${tag}-seal-${name}-ch${i + 1}.png`) });
      console.log(`${tag}-seal-${name}-ch${i + 1}.png active step: ${active}`);
    }
    console.log(`${name} console errors: ${errors.length}`);
    for (const e of errors) console.log('  ERR:', e.slice(0, 200));
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log('done');
