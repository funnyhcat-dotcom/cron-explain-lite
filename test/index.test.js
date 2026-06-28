import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCron, explainCron, formatReport } from '../src/index.js';

test('parses five-field cron', () => {
  const parsed = parseCron('*/15 9-17 * * 1-5');
  assert.equal(parsed.fields.minute, '*/15');
  assert.equal(parsed.fields.hour, '9-17');
});

test('expands presets', () => {
  const parsed = parseCron('@daily');
  assert.equal(parsed.normalized, '0 0 * * *');
  assert.equal(parsed.preset, '@daily');
});

test('explains ranges and steps', () => {
  const report = explainCron('*/15 9-17 * * 1-5');
  assert.match(report.explanation, /every 15 minutes/);
  assert.match(report.explanation, /9 through 17/);
  assert.match(report.explanation, /Mon through Fri/);
});

test('warns on day-of-month and day-of-week combination', () => {
  const report = explainCron('0 0 1 * 1');
  assert.ok(report.warnings.some(w => w.code === 'dom_and_dow'));
});

test('formats text json markdown', () => {
  const report = explainCron('@hourly');
  assert.match(formatReport(report, 'text'), /Cron/);
  assert.match(formatReport(report, 'markdown'), /Cron Explanation/);
  assert.doesNotThrow(() => JSON.parse(formatReport(report, 'json')));
});
