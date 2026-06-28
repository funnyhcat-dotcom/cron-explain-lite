const PRESETS = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *'
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function parseCron(expression) {
  const original = String(expression || '').trim();
  const normalized = PRESETS[original] || original;
  const parts = normalized.split(/\s+/).filter(Boolean);
  if (parts.length !== 5) throw new Error('Expected 5-field cron: minute hour day-of-month month day-of-week');
  const [minute, hour, dayOfMonth, month, dayOfWeek] = parts;
  return { original, normalized, fields: { minute, hour, dayOfMonth, month, dayOfWeek }, preset: PRESETS[original] ? original : null };
}

export function explainCron(expression) {
  const parsed = parseCron(expression);
  const f = parsed.fields;
  const warnings = validateFields(f);
  const parts = [
    explainField('minute', f.minute, 0, 59),
    explainField('hour', f.hour, 0, 23),
    explainField('day of month', f.dayOfMonth, 1, 31),
    explainField('month', f.month, 1, 12, MONTHS),
    explainField('day of week', f.dayOfWeek, 0, 7, DOW)
  ];
  return { ...parsed, explanation: sentence(parts, parsed.preset), parts, warnings, summary: { warnings: warnings.length } };
}

function validateFields(f) {
  const checks = [
    ['minute', f.minute, 0, 59], ['hour', f.hour, 0, 23], ['dayOfMonth', f.dayOfMonth, 1, 31], ['month', f.month, 1, 12], ['dayOfWeek', f.dayOfWeek, 0, 7]
  ];
  const warnings = [];
  for (const [name, value, min, max] of checks) {
    for (const n of numbersIn(value)) if (n < min || n > max) warnings.push({ code: 'out_of_range', field: name, message: `${name} contains ${n}, expected ${min}-${max}.` });
  }
  if (f.dayOfMonth !== '*' && f.dayOfWeek !== '*') warnings.push({ code: 'dom_and_dow', field: 'dayOfMonth/dayOfWeek', message: 'Both day-of-month and day-of-week are restricted; cron implementations differ on AND/OR behavior.' });
  return warnings;
}

function numbersIn(value) {
  return [...String(value).matchAll(/\d+/g)].map(m => Number(m[0]));
}

function explainField(name, value, min, max, names = null) {
  const label = name;
  if (value === '*') return { field: name, text: `every ${label}` };
  if (value.includes(',')) return { field: name, text: `${label} ${value.split(',').map(v => renderValue(v, names)).join(', ')}` };
  const step = value.match(/^(.+)\/(\d+)$/);
  if (step) {
    const base = step[1] === '*' ? `every ${step[2]} ${plural(label)}` : `every ${step[2]} ${plural(label)} from ${renderRange(step[1], names)}`;
    return { field: name, text: base };
  }
  if (value.includes('-')) return { field: name, text: `${label} from ${renderRange(value, names)}` };
  return { field: name, text: `${label} ${renderValue(value, names)}` };
}

function renderRange(value, names) {
  const [a, b] = value.split('-');
  return `${renderValue(a, names)} through ${renderValue(b, names)}`;
}
function renderValue(value, names) {
  const n = Number(value);
  if (names && Number.isFinite(n)) {
    if (names === DOW && n === 7) return 'Sun';
    return names[n - (names === MONTHS ? 1 : 0)] || value;
  }
  return value;
}
function plural(label) { return label === 'day of month' ? 'days of month' : label === 'day of week' ? 'days of week' : `${label}s`; }
function sentence(parts, preset) {
  const [minute, hour, dom, month, dow] = parts.map(p => p.text);
  const base = `Runs at ${minute.replace(/^minute /, 'minute ')} of ${hour.replace(/^hour /, 'hour ')} on ${dom.replace(/^day of month /, 'day ')} in ${month.replace(/^month /, 'month ')} when ${dow}.`;
  return preset ? `${preset} (${base})` : base;
}

export function formatReport(report, format = 'text') {
  if (format === 'json') return `${JSON.stringify(report, null, 2)}\n`;
  if (format === 'markdown') {
    const lines = ['# Cron Explanation', '', `Expression: \`${report.original}\``, '', report.explanation, '', '| Field | Value | Meaning |', '|---|---|---|'];
    for (const p of report.parts) lines.push(`| ${p.field} | \`${report.fields[p.field.replace(/ (.)/g, (_, c) => c.toUpperCase())] || report.fields[p.field]}\` | ${p.text} |`);
    if (report.warnings.length) lines.push('', '## Warnings', '', ...report.warnings.map(w => `- **${w.code}**: ${w.message}`));
    return `${lines.join('\n')}\n`;
  }
  const lines = [`Cron: ${report.original}`, report.preset ? `Expanded: ${report.normalized}` : null, report.explanation, ''];
  for (const p of report.parts) lines.push(`- ${p.field}: ${p.text}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `~ ${w.code}: ${w.message}`));
  return `${lines.filter(Boolean).join('\n')}\n`;
}
