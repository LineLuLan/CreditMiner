import { createRequire } from 'node:module';
import { writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Intent: rasterize the eight approved report figures on the host.
// Status: capture the SVG element and check page errors before writing PNGs.
// Next: include the PNGs in the report export. Blockers: host Chromium.
// Confidence: the SVG builder verifies geometry before this rendering step.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(resolve(root, 'web/package.json'));
const { chromium } = require('@playwright/test');
const directory = resolve(root, 'docs/report/figures/diagrams');
const names = [
  'fig-methodology', 'fig-preprocessing', 'fig-classification-design',
  'fig-clustering-anomaly', 'fig-sequence-construction', 'fig-weka-components',
  'fig-system-architecture', 'fig-data-model',
];

const browser = await chromium.launch();
try {
  const context = await browser.newContext({
    viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2, colorScheme: 'light',
  });
  const images = [];
  for (const name of names) {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('requestfailed', request => errors.push('Request failed: ' + request.url()));
    page.on('response', response => {
      if (response.status() >= 400) errors.push('HTTP ' + response.status() + ' ' + response.url());
    });
    await page.goto(pathToFileURL(resolve(directory, name + '.svg')).href, { waitUntil: 'load' });
    const image = await page.locator('svg:root').screenshot({ type: 'png', scale: 'device' });
    await page.close();
    if (errors.length) throw new Error(name + ': ' + errors.join('\n'));
    images.push({ name, image });
  }
  for (const { name, image } of images) {
    await writeFile(resolve(directory, name + '.png'), image);
    console.log(name + '.png');
  }
} finally {
  await browser.close();
}
