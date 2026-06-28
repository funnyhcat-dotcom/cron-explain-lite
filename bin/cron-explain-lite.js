#!/usr/bin/env node
import { explainCron, formatReport } from '../src/index.js';

function help() {
  return `cron-explain-lite\n\nExplain cron expressions in plain English from the terminal.\n\nUsage:\n  cron-explain-lite "*/15 9-17 * * 1-5" [options]\n  cron-explain "@daily" [options]\n\nOptions:\n  --format <text|json|markdown> Output format (default: text)\n  --fail-on-warning             Exit non-zero if warnings are found\n  -h, --help                    Show help\n\nExamples:\n  cron-explain "0 9 * * 1-5"\n  cron-explain "*/10 * * * *" --format markdown\n  cron-explain "@daily" --format json\n`;
}
const args = process.argv.slice(2);
if (args.includes('-h') || args.includes('--help') || !args.length) { process.stdout.write(help()); process.exit(0); }
let format = 'text';
let failOnWarning = false;
const expr = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === '--format') format = args[++i] || format;
  else if (a === '--fail-on-warning') failOnWarning = true;
  else expr.push(a);
}
if (!['text', 'json', 'markdown'].includes(format)) { console.error('Invalid --format'); process.exit(2); }
try {
  const report = explainCron(expr.join(' '));
  process.stdout.write(formatReport(report, format));
  if (failOnWarning && report.warnings.length) process.exit(1);
} catch (err) {
  console.error(`cron-explain-lite: ${err.message}`);
  process.exit(1);
}
