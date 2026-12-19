import test from 'node:test';
import assert from 'node:assert/strict';

const base = 'http://127.0.0.1:3002';
test('production rejects mock login, sensor input and stale operator cookies by default', async () => {
  const home = await fetch(base);
  assert.match(await home.text(), /Local operator access is disabled/);
  for (const [path, method, status] of [
    ['auth', 'POST', 403], ['ingest', 'POST', 403], ['events', 'GET', 401],
    ['control', 'POST', 401], ['telemetry', 'GET', 401], ['stream', 'GET', 401],
  ]) {
    const result = await fetch(base + '/api/' + path, {
      method, headers: { cookie: 'sentinel_operator=demo-operator' },
      body: method === 'POST' ? JSON.stringify({demo:true}) : undefined,
      signal: AbortSignal.timeout(5000),
    });
    assert.equal(result.status, status, path);
  }
});
