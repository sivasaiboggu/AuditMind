// Wave 8 screenshot helper: serve a dist folder on 127.0.0.1 and shoot the
// landing page at desktop and mobile widths. Usage:
//   node scripts/wave8-shots.mjs <dist-dir> <out-dir> <tag>
// Writes <tag>-1440.png, <tag>-390.png (viewport) and full-page variants.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { mkdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { chromium } from 'playwright-core';

const [distDir, outDir, tag] = process.argv.slice(2);
assert.ok(distDir && outDir && tag, 'Usage: node scripts/wave8-shots.mjs <dist> <out> <tag>');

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
      // Single-page app fallback: unknown paths serve the app shell.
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

const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ['--no-sandbox'],
});
try {
  for (const [width, height, name] of [[1440, 900, '1440'], [768, 1024, '768'], [390, 844, '390']]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: path.join(out, `${tag}-${name}.png`) });
    await page.screenshot({ path: path.join(out, `${tag}-${name}-full.png`), fullPage: true });
    console.log(`${tag}-${name}.png done, console errors: ${errors.length}`);
    for (const e of errors) console.log('  ERR:', e.slice(0, 200));
    await page.close();
  }
  for (const [width, height, name] of [[1440, 900, '1440'], [390, 844, '390']]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.goto(`http://127.0.0.1:${port}/about`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(5000);
    await page.screenshot({ path: path.join(out, `${tag}-about-${name}.png`) });
    await page.screenshot({ path: path.join(out, `${tag}-about-${name}-full.png`), fullPage: true });
    console.log(`${tag}-about-${name}.png done, console errors: ${errors.length}`);
    for (const e of errors) console.log('  ERR:', e.slice(0, 200));
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
console.log('done');
