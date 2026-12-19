import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { once } from 'node:events';
import { chromium } from '@playwright/test';

const dir = new URL('../dist/simulation/', import.meta.url);
const files = { 'dashboard.css': 'text/css', 'dashboard.js': 'text/javascript', 'index.html': 'text/html' };

test('publish only the static simulator, with no operator or ingestion code', async () => {
  assert.deepEqual((await readdir(dir)).sort(), Object.keys(files));
  const bundle = await readFile(new URL('dashboard.js', dir), 'utf8');
  assert.doesNotMatch(bundle, /\/api\/|DATABASE_URL|GATEWAY_TOKEN|sentinel_operator|demo-operator|requestPort|navigator\.serial|GOOGLE_MAPS_API_KEY|supabase\.co/i);
});

test('isolated browser sessions simulate both hazards without external requests', async t => {
  const server = createServer(async (req, res) => {
    const file = req.url === '/AERONODE/' ? 'index.html' : req.url.slice('/AERONODE/'.length);
    if (!req.url.startsWith('/AERONODE/') || !Object.hasOwn(files, file)) return res.writeHead(404).end();
    res.writeHead(200, { 'Content-Type': files[file] });
    res.end(await readFile(new URL(file, dir)));
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const url = 'http://127.0.0.1:' + server.address().port + '/AERONODE/';
  const context = await browser.newContext();
  const page = await context.newPage();
  const errors = [], requests = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('request', req => requests.push(req.url()));
  await page.clock.install();
  await page.goto(url);
  const click = name => page.getByRole('button', {name, exact:true}).click();
  for (const [scenario, index] of [['Earthquake', 0], ['Flood', 1]]) {
    await click(scenario);
    for (const [ms, tier] of [[18000, 'Watch'], [10000, 'Warning'], [18000, 'Critical']]) {
      await page.clock.fastForward(ms);
      await page.locator('.node-card').nth(index).getByText(tier, {exact:true}).waitFor({timeout:4000});
    }
    await page.getByText('View node details').nth(index).click();
    await page.getByRole('dialog').getByText('Advisory model').waitFor();
    await click('Close');
    const other = await page.context().newPage();
    await other.goto(url);
    await other.getByText('Baseline', {exact:true}).waitFor();
    assert.equal(await other.locator('.node-card .tier-badge').getByText('Normal').count(), 2);
    await other.close();
    await click('Reset');
    assert.equal(await page.locator('.node-card .tier-badge').getByText('Normal').count(), 2);
    assert.equal(await page.locator('aside li').count(), 0);
  }
  await page.setViewportSize({width:390,height:844});
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await click('Live telemetry');
  await page.getByText('Synthetic readings only').waitFor();
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  assert.deepEqual(await page.context().cookies(), []);
  assert.deepEqual(errors, []);
  assert.deepEqual(requests.sort(), [url, url+'dashboard.css', url+'dashboard.js']);
});
