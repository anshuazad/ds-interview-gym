// Checks the question bank and the answer checkers. Run from the repo root:
//   node tests/run.js
// Needs Node 18+, the sqlite3 command and python3 (pandas questions are skipped without pandas).
// When the CI environment variable is set, as on GitHub Actions, a skipped check counts as a failure.
// No packages to install. Exits with status 1 if anything fails.
const { spawnSync } = require('child_process');
const { SEED, TNAME, Q } = require('../questions.js');
const { compare, PYH, parseNum, isCorrect } = require('../check.js');

let failed = 0, passed = 0;
const ok = (cond, what) => { if (cond) passed++; else { failed++; console.log('FAIL  ' + what); } };
const has = cmd => spawnSync(cmd, ['--version']).status === 0;
const skip = what => { if (process.env.CI) ok(false, what + ' (checks may not be skipped in CI)'); else console.log('skip  ' + what); };

// ---------- question data ----------
const ids = new Set();
for (const q of Q) {
  const at = `${q.id || '(no id)'}:`;
  ok(q.id && !ids.has(q.id), `${at} id missing or repeated`); ids.add(q.id);
  ok(TNAME[q.topic] && q.topic !== 'all', `${at} unknown topic ${q.topic}`);
  ok(['Easy', 'Medium', 'Hard'].includes(q.diff), `${at} difficulty is ${q.diff}`);
  ok(q.title && q.prompt && q.hint, `${at} title, prompt or hint missing`);
  if (q.type === 'sql') ok(q.sol && typeof q.ord === 'boolean', `${at} sql needs sol and ord`);
  else if (q.type === 'py') ok(q.sol && q.starter && q.tests?.length, `${at} py needs sol, starter and tests`);
  else if (q.type === 'num') ok(Number.isFinite(q.ans) && q.tol > 0 && q.sol, `${at} num needs ans, tol > 0 and sol`);
  else if (q.type === 'open') ok(q.points?.length >= 3, `${at} open needs at least 3 points`);
  else ok(false, `${at} unknown type ${q.type}`);
  if (q.refs !== undefined) ok(Array.isArray(q.refs) && q.refs.every(r => Array.isArray(r) && r.length === 2 && r[0] && /^https:\/\/\S+$/.test(r[1])),
    `${at} refs must be [title, https URL] pairs`);
}

// ---------- SQL reference solutions run and return rows ----------
if (has('sqlite3')) {
  for (const q of Q.filter(q => q.type === 'sql')) {
    const r = spawnSync('sqlite3', ['-json', ':memory:'], { input: SEED + '\n' + q.sol, encoding: 'utf8' });
    const rows = r.status === 0 && !r.stderr && r.stdout.trim() ? JSON.parse(r.stdout) : [];
    ok(rows.length > 0, `${q.id}: reference query ${r.stderr ? 'failed: ' + r.stderr.trim() : 'returned no rows'}`);
  }
} else skip('SQL solutions: no sqlite3 command');

// ---------- Python reference solutions pass their own tests ----------
const pandasOk = has('python3') && spawnSync('python3', ['-c', 'import pandas']).status === 0;
if (has('python3')) {
  for (const q of Q.filter(q => q.type === 'py')) {
    if (q.pandas && !pandasOk) { skip(`${q.id}: pandas not installed`); continue; }
    const prog = `USER_CODE = ${JSON.stringify(q.sol)}\nTESTS_JSON = ${JSON.stringify(JSON.stringify(q.tests))}\n` +
      `SETUP = ${JSON.stringify(q.pandas ? 'import pandas as pd\nimport numpy as np' : '')}\n` +
      PYH.replace(/json\.dumps\((.*)\)\s*$/, 'print(json.dumps($1))');
    const r = spawnSync('python3', ['-I', '-'], { input: prog, encoding: 'utf8' });
    let out = null;
    try { out = JSON.parse(r.stdout); } catch (e) {}
    ok(out && !out.err && out.res.every(t => t[1]), `${q.id}: reference solution fails: ${out ? out.err || JSON.stringify(out.res.filter(t => !t[1])) : r.stderr.trim()}`);
  }
} else skip('Python solutions: no python3');

// ---------- numeric answer checker ----------
const correct = (ans, tol, typed) => { const p = parseNum(typed); return Number.isFinite(p.x) && isCorrect({ ans, tol }, p); };
for (const [ans, tol, typed, want] of [
  [1 / 6, 0.002, '0.17', true], [1 / 6, 0.002, '17%', true], [1 / 6, 0.002, '16.7%', true], [1 / 6, 0.002, '1/6', true],
  [1 / 6, 0.002, '0.1667', true], [1 / 6, 0.002, '0.2', false], [1 / 6, 0.002, '0.16', false],
  [2 / 3, 0.003, '.67', true], [1 / 221, 0.0001, '0.0045', true], [1 / 221, 0.0001, '0.005', false], [1 / 221, 0.0001, '0', false],
  [Math.exp(-3), 0.001, '0.05', true], [0.5073, 0.003, '0.5', false], [3840, 250, '3,840', true], [3840, 250, '4000', true],
  [3840, 250, '4100', false], [6, 0.01, '6.0', true], [0.25, 0.003, '25 %', true], [2, 0.02, 'two', false], [2, 0.02, '', false]
]) ok(correct(ans, tol, typed) === want, `answer "${typed}" for ${ans} should be ${want ? 'accepted' : 'rejected'}`);
for (const q of Q.filter(q => q.type === 'num')) {
  ok(correct(q.ans, q.tol, String(q.ans)), `${q.id}: its own answer is rejected`);
  ok(correct(q.ans, q.tol, q.ans.toPrecision(2)), `${q.id}: ${q.ans.toPrecision(2)} (2 significant figures) is rejected`);
}

// ---------- SQL result comparison ----------
const res = (columns, values) => ({ columns, values });
const want = res(['a', 'b'], [['x', 1], ['y', 2.004]]);
ok(compare(res(['a', 'b'], [['x', 1], ['y', 2]]), want, true) === '', 'rounding to 2 decimals should match');
ok(compare(res(['p', 'q'], [['y', 2], ['x', 1]]), want, false) === '', 'any order should match when order does not matter');
ok(/wrong order/.test(compare(res(['a', 'b'], [['y', 2], ['x', 1]]), want, true)), 'wrong order should be caught');
ok(/column/.test(compare(res(['a'], [['x'], ['y']]), want, false)), 'missing column should be caught');
ok(/row/.test(compare(res(['a', 'b'], [['x', 1]]), want, false)), 'missing row should be caught');
ok(/values differ/.test(compare(res(['a', 'b'], [['x', 1], ['y', 3]]), want, false)), 'wrong value should be caught');

console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
