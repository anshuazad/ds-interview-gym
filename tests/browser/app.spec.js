// End-to-end tests of the real page in a browser. Run with: npm run test:browser
// SQL and Python run exactly as for users: sql.js and Pyodide load from their CDNs into the
// page's worker, so the first Python test waits for a ~10 MB download.
const { test, expect } = require('@playwright/test');
const { Q } = require('../../questions.js');

const byId = id => Q.find(q => q.id === id);
const verdict = page => page.locator('#con .verdict');
const setCode = (page, code) => page.locator('.CodeMirror').evaluate((el, c) => el.CodeMirror.setValue(c), code);
const openProblem = async (page, id) => {
  await page.evaluate(h => { location.hash = h; }, id);
  await expect(page.locator('#lp .qt')).toContainText(byId(id).title);
};
// Submit, wait for any verdict, then check it, so a wrong verdict fails fast with its text.
const submit = async (page, want, timeout = 15_000) => {
  await expect(page.locator('#subb')).toBeEnabled({ timeout });
  await page.locator('#subb').click();
  await expect(verdict(page)).toBeVisible({ timeout });
  await expect(verdict(page)).toHaveText(want);
};

// Every test fails on an uncaught error in the page.
let errors;
test.beforeEach(async ({ page }) => {
  errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
});
test.afterEach(() => expect(errors).toEqual([]));

test('the problem list shows every problem and filters', async ({ page }) => {
  const rows = page.locator('#tbody tr');
  await expect(rows).toHaveCount(Q.length);
  await page.locator('#search').fill('retention');
  await expect(rows).toHaveCount(Q.filter(q => q.title.toLowerCase().includes('retention')).length);
  await page.locator('#search').fill('');
  await page.locator('#chips [data-t="sql"]').click();
  await expect(rows).toHaveCount(Q.filter(q => q.topic === 'sql').length);
  await page.locator('#fdiff').selectOption('Hard');
  await expect(rows).toHaveCount(Q.filter(q => q.topic === 'sql' && q.diff === 'Hard').length);
});

test('SQL: right, wrong and broken queries get the right verdicts', async ({ page }) => {
  const q = byId('sql-revenue-by-country');
  await openProblem(page, q.id);
  await setCode(page, q.sol.replace("WHERE o.status = 'completed'\n", ''));
  await submit(page, 'Wrong Answer', 30_000);
  await setCode(page, 'SELEC 1');
  await submit(page, 'Runtime Error');
  await setCode(page, q.sol);
  await page.locator('#runb').click();
  await expect(verdict(page)).toHaveText('Output');
  await submit(page, 'Accepted');
  await page.locator('#home').click();
  await expect(page.locator(`#tbody tr:has(a[href="#${q.id}"]) td.s.solved`)).toHaveCount(1);
});

test('SQL: the description lists the tables first, then the task, then an example with every row and the expected output', async ({ page }) => {
  await openProblem(page, 'sql-never-ordered');
  const lp = page.locator('#lp');
  const order = await lp.evaluate(el => [...el.querySelectorAll('h3, .prompt')].map(e => e.tagName === 'H3' ? e.textContent : 'prompt'));
  expect(order).toEqual(['Tables', 'prompt', 'Example']);
  await expect(page.locator('#exin-users tbody tr')).toHaveCount(12);
  await expect(page.locator('#exin-orders tbody tr')).toHaveCount(22);
  await expect(page.locator('#exout tbody tr')).toHaveCount(2);              // users 11 and 12 never ordered
  await expect(page.locator('#exout tbody')).toContainText('Kofi');
  await expect(lp).toContainText('Rows may come in any order.');
});

test('the description keeps its scroll position while you type and run', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });  // tall enough that a half-loaded pane would fit
  await openProblem(page, 'sql-second-highest-salary');
  await expect(page.locator('#exout tbody tr').first()).toBeVisible();
  const lp = page.locator('#lp'), top = () => lp.evaluate(el => el.scrollTop);
  await lp.evaluate(el => { el.scrollTop = el.scrollHeight; });
  const y = await top();
  expect(y).toBeGreaterThan(100);
  await page.locator('.CodeMirror-code').click();
  await page.keyboard.type('SELECT 1');
  await page.waitForTimeout(2000);                     // past the draft-save delay
  expect(await top()).toBe(y);
  await page.locator('#runb').click();                 // the first run marks it Attempted and redraws the pane
  await expect(page.locator('#con table')).toBeVisible();
  expect(await top()).toBe(y);
});

test('the clock stops when a problem is solved and shows the time it took when reopened', async ({ page }) => {
  const q = byId('sql-never-ordered'), clock = page.locator('#clock');
  await openProblem(page, q.id);
  await expect(clock).not.toHaveClass(/done/);
  await page.waitForTimeout(2200);
  await setCode(page, q.sol);
  await submit(page, 'Accepted');
  await expect(clock).toHaveClass(/done/);
  const t = await clock.textContent();
  expect(t).toMatch(/^0:0[2-9]$/);
  await page.waitForTimeout(2200);
  await expect(clock).toHaveText(t);                    // stopped
  await setCode(page, 'SELECT 1');
  await submit(page, 'Wrong Answer');                    // a later wrong answer keeps it solved and stopped
  await expect(clock).toHaveText(t);
  await openProblem(page, 'sql-second-highest-salary');
  await expect(clock).not.toHaveClass(/done/);
  await expect(clock).toHaveText(/^0:0[0-2]$/);          // an unsolved problem starts from zero
  await page.reload();
  await openProblem(page, q.id);
  await expect(clock).toHaveText(t);
  await expect(clock).toHaveAttribute('title', 'Solved in ' + t);
});

test('SQL: every reference solution is accepted in the browser', async ({ page }) => {
  for (const q of Q.filter(q => q.type === 'sql')) {
    await openProblem(page, q.id);
    await setCode(page, q.sol);
    await submit(page, 'Accepted', 30_000);
  }
});

test('SQL: a query that never ends is stopped, and the next one runs', async ({ page }) => {
  const q = byId('sql-never-ordered');
  await openProblem(page, q.id);
  await setCode(page, 'WITH RECURSIVE r(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM r) SELECT COUNT(*) FROM r;');
  await submit(page, 'Time Limit Exceeded', 30_000);
  await setCode(page, q.sol);
  await submit(page, 'Accepted', 30_000);
});

test('Python: every reference solution is accepted, pandas included', async ({ page }) => {
  test.setTimeout(300_000);
  for (const q of Q.filter(q => q.type === 'py')) {
    await openProblem(page, q.id);
    await setCode(page, q.sol);
    await submit(page, 'Accepted', 180_000);
    await expect(page.locator('#con')).toContainText(`${q.tests.length} / ${q.tests.length} testcases passed`);
  }
});

test('Python: a loop that never ends is stopped, and the next run works', async ({ page }) => {
  test.setTimeout(300_000);
  const q = byId('py-moving-average');
  await openProblem(page, q.id);
  await setCode(page, 'def moving_average(nums, k):\n    while True:\n        pass\n');
  await submit(page, 'Time Limit Exceeded', 180_000);
  await setCode(page, q.sol.replace('return out', 'return out[:-1]'));
  await submit(page, 'Wrong Answer', 180_000);
  await setCode(page, q.sol);
  await submit(page, 'Accepted', 180_000);
});

test('Probability: rounded answers pass, wrong ones do not', async ({ page }) => {
  await openProblem(page, 'p-dice-seven');
  const answer = async (text, want) => {
    await page.locator('#ans').fill(text);
    await page.locator('#ans').press('Enter');
    await expect(verdict(page)).toHaveText(want);
  };
  await answer('0.2', 'Wrong Answer');
  await answer('abc', 'Enter a number');
  await answer('0.17', 'Accepted');
  await answer('16.7%', 'Accepted');
  await answer('1/6', 'Accepted');
});

test('Drafts survive moving straight on and reloading', async ({ page }) => {
  await openProblem(page, 'pr-dau-drop');
  await page.locator('#prose').fill('Draft for the first problem');
  await page.locator('#next').click();                 // well inside the 1.2 s save delay
  const second = decodeURIComponent(new URL(page.url()).hash.slice(1));
  await expect(page.locator('#lp .qt')).toContainText(byId(second).title);
  await page.locator('#prose').fill('Draft for the second problem');
  await page.reload();                                 // before the second draft's delay ends
  await expect(page.locator('#prose')).toHaveValue('Draft for the second problem');
  await openProblem(page, 'pr-dau-drop');
  await expect(page.locator('#prose')).toHaveValue('Draft for the first problem');
});

test('Reset restores the starter code and it stays restored', async ({ page }) => {
  const q = byId('py-moving-average');
  await openProblem(page, q.id);
  await page.locator('.CodeMirror-code').click();
  await page.keyboard.type('# my attempt');
  await expect.poll(() => page.locator('.CodeMirror').evaluate(el => el.CodeMirror.getValue())).toContain('# my attempt');
  await page.locator('#reset').click();
  await page.waitForTimeout(1500);                     // past the save delay of the typed edit
  await page.reload();
  await expect.poll(() => page.locator('.CodeMirror').evaluate(el => el.CodeMirror.getValue())).toBe(q.starter);
});

test('the code editor takes typing without a textarea for password managers to latch on to', async ({ page }) => {
  await openProblem(page, 'sql-never-ordered');
  await expect(page.locator('#edhost textarea')).toHaveCount(0);
  await page.locator('.CodeMirror-code').click();
  await page.keyboard.type('SELECT 1');
  await page.keyboard.press('Enter');
  await page.keyboard.type('-- next line');
  await expect.poll(() => page.locator('.CodeMirror').evaluate(el => el.CodeMirror.getValue())).toBe('SELECT 1\n-- next line');
  await expect(page.locator('.CodeMirror-code')).toHaveCSS('outline-style', 'none');
});

test('Open questions without Claude show key points and can be marked solved', async ({ page }) => {
  await openProblem(page, 'ml-bias-variance');
  await expect(page.locator('#subb')).toBeHidden();
  await page.locator('#con [data-act="showkeys"]').click();
  await expect(page.locator('#lp')).toContainText('Key points a strong answer covers');
  const refs = byId('ml-bias-variance').refs || [];
  await expect(page.locator('#lp .refs a')).toHaveCount(refs.length);
  if (refs.length) await expect(page.locator('#lp .refs a').first()).toHaveAttribute('target', '_blank');
  await page.locator('#con [data-act="mark"]').click();
  await expect(verdict(page)).toHaveText('Marked as solved');
  await page.reload();
  await page.locator('#home').click();
  await expect(page.locator('#prog')).toHaveText('1/' + Q.length + ' solved');
});
