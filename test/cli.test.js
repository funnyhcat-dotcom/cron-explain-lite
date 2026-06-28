import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

test('CLI explains cron', () => {
  const r = spawnSync(process.execPath, ['bin/cron-explain-lite.js', '*/15 9-17 * * 1-5'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.match(r.stdout, /every 15 minutes/);
});

test('CLI emits valid JSON', () => {
  const r = spawnSync(process.execPath, ['bin/cron-explain-lite.js', '@daily', '--format', 'json'], { encoding: 'utf8' });
  assert.equal(r.status, 0);
  assert.equal(JSON.parse(r.stdout).normalized, '0 0 * * *');
});
