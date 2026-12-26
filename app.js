// DS interview gym: the problem list, the workspace, running code and saving progress.
// Uses globals from questions.js (SEED, TABLES, SCHEMA_TEXT, TOPICS, TNAME, Q) and
// check.js (engine, compare, PYH, parseNum, isCorrect). Everything here stays inside this block.
{
const SQLJS = 'https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js';
const PYO = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';

// ---------- helpers & state ----------
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inl = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
const md = s => String(s ?? '').split(/\n\s*\n/).map(b => {
  const ls = b.split('\n');
  if (ls.every(l => /^\s*[-*] /.test(l))) return '<ul>' + ls.map(l => '<li>' + inl(l.replace(/^\s*[-*] /, '')) + '</li>').join('') + '</ul>';
  return '<p>' + ls.map(inl).join('<br>') + '</p>';
}).join('');
const COLS = {};
for (const m of SEED.matchAll(/CREATE TABLE (\w+)\(([^;]*?)\);/g)) COLS[m[1]] = m[2].split(',').map(s => s.trim().split(/\s+/).slice(0, 2));
const DC = { Easy: 'e', Medium: 'm', Hard: 'h' };
const ICON = {
  solved: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-label="Solved"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  tried: '<svg viewBox="0 0 24 24" aria-label="Attempted"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/></svg>'
};

let P = {}, G = [];
try { P = JSON.parse(localStorage.getItem('dsgym.progress') || '{}') || {}; } catch (e) { P = {}; }
try { G = JSON.parse(localStorage.getItem('dsgym.gen') || '[]') || []; } catch (e) { G = []; }
let view = 'list', cur = null, topic = 'all', ltab = 'desc', ctab = 'result', t0 = Date.now(), saveT = 0, busy = false, lastRun = 'They have not run it yet.';
let db = null, base = '', sample = null, pending = '';
const writes = {}, revealed = new Set(), results = {};

function addGen(g) {
  if (!g || typeof g.id !== 'string' || !/^gen-[a-z0-9]+$/.test(g.id) || typeof g.title !== 'string' || !TNAME[g.topic] || Q.some(q => q.id === g.id)) return false;
  Q.push(g); return true;
}
G.forEach(addGen);
const st = id => P[id]?.s || '';
const label = id => st(id) === 'solved' ? 'Solved' : st(id) === 'tried' ? 'Attempted' : '';
const num = q => Q.indexOf(q) + 1;


// ---------- running code ----------
function tbl(r, max = 60) {
  if (!r.columns.length) return '<p class="muted">The query ran but returned no result set.</p>';
  return '<div class="scroll"><table><thead><tr>' + r.columns.map(c => '<th>' + esc(c) + '</th>').join('') + '</tr></thead><tbody>' +
    r.values.slice(0, max).map(row => '<tr>' + row.map(v => '<td>' + esc(v === null ? 'NULL' : v) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>' + (r.values.length > max ? `<p class="muted">Showing ${max} of ${r.values.length} rows.</p>` : '') +
    (r.values.length === 0 ? '<p class="muted">0 rows.</p>' : '');
}
// Code runs in a worker. Once the user's code starts, it gets LIMIT ms; past that the worker
// is terminated (the call rejects with code 'timeout') and a fresh one starts next time.
const CFG = { sqljs: SQLJS, pyo: PYO, seed: SEED, harness: PYH };
const LIMIT = { sql: 5000, py: 10000 };
const fail = (message, code) => Object.assign(new Error(message), { code });
let W = null, wseq = 0, local = null, noWorker = false;
const calls = new Map();
function stopWorker(error) {
  W?.terminate(); W = null;
  for (const c of calls.values()) { clearTimeout(c.timer); c.rej(error); }
  calls.clear();
}
function startWorker() {
  if (W) return W;
  const src = `const E = (${engine})(${JSON.stringify(CFG)});
onmessage = async e => {
  const { id, kind, args } = e.data, say = text => postMessage({ id, say: text });
  try { postMessage({ id, ok: await E[kind](...args, say) }); }
  catch (err) { postMessage({ id, err: { message: String((err && err.message) || err), code: (err && err.code) || '' } }); }
};`;
  let w;
  try { w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); }
  catch (e) { throw fail(String(e?.message || e), 'worker'); }
  w.onmessage = e => {
    const d = e.data, c = calls.get(d.id);
    if (!c) return;
    if ('say' in d) { c.say(d.say); return; }
    clearTimeout(c.timer); calls.delete(d.id);
    d.err ? c.rej(fail(d.err.message, d.err.code)) : c.res(d.ok);
  };
  w.onerror = e => { e.preventDefault(); stopWorker(fail(e.message || 'The code runner stopped.', 'worker')); };
  return W = w;
}
function viaWorker(kind, args, say) {
  return new Promise((res, rej) => {
    const w = startWorker(), id = ++wseq;
    const c = { res, rej, timer: 0, say: t => {
      say?.(t);
      if (t === 'Running…' && !c.timer) c.timer = setTimeout(() => {
        calls.delete(id);
        rej(fail('Time limit exceeded', 'timeout'));
        stopWorker(fail('The code runner was restarted after a time limit. Try again.', 'stopped'));
      }, LIMIT[kind]);
    } };
    calls.set(id, c);
    w.postMessage({ id, kind, args });
  });
}
async function exec(kind, args, say) {
  if (!noWorker) {
    try { return await viaWorker(kind, args, say); }
    catch (e) {
      if (e.code !== 'worker' && e.code !== 'load') throw e;
      // The worker could not start or download the engine. If the page itself can, run
      // there from now on (without the time limit).
      local ||= engine(CFG);
      const r = await local[kind](...args, say);
      noWorker = true;
      return r;
    }
  }
  local ||= engine(CFG);
  return local[kind](...args, say);
}
const runSql = (code, say) => exec('sql', [code], say);
const runPy = (code, tests, pandas, say) => exec('py', [code, tests, pandas], say);

// ---------- list view ----------
function visible() {
  const term = $('search').value.trim().toLowerCase(), fd = $('fdiff').value, fs = $('fstat').value;
  return Q.filter(q => (topic === 'all' || q.topic === topic) &&
    (!term || q.title.toLowerCase().includes(term) || String(num(q)) === term) &&
    (fd === 'all' || q.diff === fd) &&
    (fs === 'all' || (fs === 'todo' ? !st(q.id) : st(q.id) === fs)));
}
function renderChips() {
  $('chips').innerHTML = TOPICS.map(([k, n]) => {
    const qs = Q.filter(q => k === 'all' || q.topic === k);
    return `<button class="chip" type="button" data-t="${k}" aria-pressed="${k === topic}">${esc(n)}<span>${qs.length}</span></button>`;
  }).join('');
}
function renderRows() {
  const v = visible();
  $('tbody').innerHTML = v.length ? v.map(q => {
    const s = st(q.id);
    return `<tr><td class="s ${s}">${ICON[s] || ''}</td><td><a href="#${esc(q.id)}">${num(q)}. ${esc(q.title)}</a></td><td class="t">${esc(TNAME[q.topic])}</td><td class="${DC[q.diff] || ''}">${esc(q.diff)}</td></tr>`;
  }).join('') : '<tr><td colspan="4" class="muted">No problems match these filters.</td></tr>';
}
function renderStats() {
  const solved = Q.filter(q => st(q.id) === 'solved').length, C = 2 * Math.PI * 50, f = Q.length ? solved / Q.length : 0;
  const rows = ['Easy', 'Medium', 'Hard'].map(d => {
    const qs = Q.filter(q => q.diff === d), s = qs.filter(q => st(q.id) === 'solved').length;
    return `<div><span class="lab"><span class="${DC[d]}">${d}</span><span><b>${s}</b>/${qs.length}</span></span><span class="track"><i style="width:${qs.length ? 100 * s / qs.length : 0}%;background:var(--${DC[d]})"></i></span></div>`;
  }).join('');
  $('ring').innerHTML = `<svg viewBox="0 0 120 120" role="img" aria-label="${solved} of ${Q.length} solved"><circle cx="60" cy="60" r="50" fill="none" stroke="var(--hover)" stroke-width="9"/><circle cx="60" cy="60" r="50" fill="none" stroke="var(--acc)" stroke-width="9" stroke-linecap="${f ? 'round' : 'butt'}" stroke-dasharray="${f * C} ${C}" transform="rotate(-90 60 60)"/><text x="60" y="60" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor">${solved}</text><text x="60" y="80" text-anchor="middle" font-size="12" fill="var(--mute)">of ${Q.length} solved</text></svg><div class="dl">${rows}</div>`;
  $('tbars').innerHTML = TOPICS.slice(1).map(([k, n]) => {
    const qs = Q.filter(q => q.topic === k), s = qs.filter(q => st(q.id) === 'solved').length;
    return `<span>${esc(n)}</span><span class="track"><i style="width:${qs.length ? 100 * s / qs.length : 0}%"></i></span><span>${s}/${qs.length}</span>`;
  }).join('');
}
function renderTop() {
  $('prog').innerHTML = `<b>${Q.filter(q => st(q.id) === 'solved').length}</b>/${Q.length} solved`;
  const ws = view === 'ws';
  for (const id of ['prev', 'next', 'clock', 'runbar']) $(id).hidden = !ws;
  $('tolist').hidden = !ws;
  if (ws && cur) {
    $('runb').hidden = !(cur.type === 'sql' || cur.type === 'py');
    $('subb').textContent = cur.type === 'open' ? 'Grade with Claude' : 'Submit';
    $('subb').hidden = cur.type === 'open' && !sample;
  }
}
function renderAll() { renderChips(); renderRows(); renderStats(); renderTop(); }
function setView(v) {
  view = v;
  document.body.classList.toggle('inws', v === 'ws');
  $('lv').hidden = v !== 'list';
  $('ws').hidden = v !== 'ws';
  renderTop();
  if (v === 'ws') ED.refresh();
}

// ---------- persistence ----------
function saveLocal() {
  try { localStorage.setItem('dsgym.progress', JSON.stringify(P)); localStorage.setItem('dsgym.gen', JSON.stringify(G)); } catch (e) {}
}
const setSync = t => { $('sync').textContent = t; };
function put(path, obj) {
  if (!db) return;
  writes[path] = (writes[path] || Promise.resolve()).then(() => db.doc(path).set(obj)).catch(() => setSync('Could not save to your account just now; progress is kept in this browser.'));
}
function record(id, patch) {
  const before = st(id);
  const next = { ...(P[id] || {}), id, ...patch, t: Date.now() };
  if (before === 'solved' && patch.s && patch.s !== 'solved') next.s = 'solved';
  // The clock stops on the first solve; the time it took is kept with the progress.
  if (next.s === 'solved' && before !== 'solved' && cur?.id === id && !Number.isFinite(next.secs)) next.secs = Math.floor((Date.now() - t0) / 1000);
  P[id] = next;
  saveLocal();
  tick();
  put(base + '/' + id, next);
  if ((next.s || '') !== before) {
    renderAll();
    if (cur?.id === id && view === 'ws' && ltab !== 'hints') { const y = $('lp').scrollTop; renderLeft(); $('lp').scrollTop = y; }
  }
}
async function connect() {
  const c = self.claude;
  if (!c?.use) return;
  c.use('sample').then(s => {
    if (!s) return;
    sample = s; document.body.classList.add('ai'); renderTop();
    if (cur && !results[cur.id] && ctab === 'result') renderConsole();
  }).catch(() => {});
  const [d, u] = await Promise.all([c.use('db'), c.use('user')]);
  if (!d || !u) return;
  const uid = await u.id();
  if (!uid) return;
  const b = 'data/users/' + uid;
  const timer = setTimeout(() => setSync('Still connecting to your saved progress; for now it is kept in this browser.'), 10000);
  try {
    const [ps, gs] = await Promise.all([d.collection(b).get(), d.collection(b + '/lists/gen').get()]);
    clearTimeout(timer);
    db = d; base = b;
    const remote = {};
    ps.docs.forEach(s => {
      const v = s.data();
      if (!v || typeof v.id !== 'string') return;
      remote[v.id] = v.t || 0;
      if (!P[v.id] || (v.t || 0) > (P[v.id].t || 0)) P[v.id] = { ...v };
    });
    const known = new Set(G.map(g => g.id));
    gs.docs.forEach(s => { const v = s.data(); if (v && !known.has(v.id) && addGen({ ...v })) G.push({ ...v }); });
    if (ps.metadata && ps.metadata.fromCache === false) {
      for (const id in P) if ((P[id].t || 0) > (remote[id] ?? -1)) put(b + '/' + id, P[id]);
      const rg = new Set(gs.docs.map(s => s.data()?.id));
      G.forEach(g => { if (!rg.has(g.id)) put(b + '/lists/gen/' + g.id, g); });
    }
    saveLocal();
    setSync('Progress is saved to your account.');
    renderAll();
    if (pending && cur?.id !== pending && Q.some(q => q.id === pending)) open(pending);
  } catch (e) {
    clearTimeout(timer);
    setSync('Could not reach your saved progress; it is kept in this browser.');
  }
}

// ---------- editor ----------
let cm = null, ta = null;
// Unsaved edits, by problem id and field, so one problem's pending save never cancels another's.
let drafts = {};
function flush() {
  clearTimeout(saveT);
  const d = drafts;
  drafts = {};
  for (const id in d) record(id, d[id]);
}
function draftChanged(v, key = 'a') {
  if (!cur) return;
  (drafts[cur.id] ||= {})[key] = v;
  clearTimeout(saveT);
  saveT = setTimeout(flush, 1200);
}
addEventListener('pagehide', flush);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });
if (window.CodeMirror) {
  // Input goes through an editable div, not CodeMirror's hidden textarea: password-manager extensions
  // treat that textarea as a login field and pop up over the editor.
  cm = CodeMirror($('edhost'), {
    inputStyle: 'contenteditable', theme: 'gym', lineNumbers: true, indentUnit: 4, tabSize: 4, indentWithTabs: false, matchBrackets: true, autoCloseBrackets: true,
    extraKeys: {
      Tab: c => c.somethingSelected() ? c.indentSelection('add') : c.execCommand('insertSoftTab'),
      'Shift-Tab': 'indentLess',
      'Ctrl-Enter': () => act('submit'), 'Cmd-Enter': () => act('submit'),
      "Ctrl-'": () => act('run'), "Cmd-'": () => act('run'),
      Esc: c => c.getInputField().blur()
    }
  });
  cm.getInputField().setAttribute('aria-label', 'Code editor. Press Escape, then Tab, to leave.');
  cm.on('change', (c, ch) => { if (ch.origin !== 'setValue') draftChanged(c.getValue()); });
} else {
  ta = document.createElement('textarea');
  ta.className = 'fallback'; ta.spellcheck = false; ta.autocomplete = 'off'; ta.setAttribute('aria-label', 'Code editor');
  $('edhost').append(ta);
  ta.addEventListener('input', () => draftChanged(ta.value));
  ta.addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); act('submit'); }
    else if ((e.ctrlKey || e.metaKey) && e.key === "'") { e.preventDefault(); act('run'); }
    else if (e.key === 'Tab' && !e.shiftKey) { e.preventDefault(); ta.setRangeText('    ', ta.selectionStart, ta.selectionEnd, 'end'); draftChanged(ta.value); }
  });
}
const ED = {
  get: () => cm ? cm.getValue() : ta.value,
  set: (v, mode) => { if (cm) { cm.setOption('mode', mode); cm.setValue(v); cm.clearHistory(); } else ta.value = v; },
  refresh: () => { if (cm) setTimeout(() => cm.refresh(), 0); }
};
const isCode = q => q.type === 'sql' || q.type === 'py';
// Sources a reader can check the model answer against: q.refs is [[title, https URL], ...].
const refsHtml = q => {
  const refs = (q.refs || []).filter(r => /^https:\/\//.test(r[1] || ''));
  return refs.length ? '<h3>Further reading</h3><ul class="refs">' + refs.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(t)}</a></li>`).join('') + '</ul>' : '';
};
// The tables a SQL problem's reference query reads; all of them if it names none we know.
const usedTables = q => { const u = TABLES.filter(t => new RegExp('\\b' + t[0] + '\\b', 'i').test(q.sol || '')); return u.length ? u : TABLES; };
function value() {
  if (!cur) return '';
  if (isCode(cur)) return ED.get();
  return ($(cur.type === 'num' ? 'ans' : 'prose'))?.value ?? '';
}

// ---------- workspace ----------
function open(id, draft, notes) {
  flush();
  pending = id || '';
  const q = Q.find(x => x.id === id);
  if (!q) { setView('list'); return; }
  cur = q; t0 = Date.now(); ltab = 'desc'; lastRun = 'They have not run it yet.';
  tick();
  if (location.hash.slice(1) !== q.id) location.hash = q.id;
  renderLeft();
  renderRight(draft, notes);
  ctab = q.type === 'sql' ? 'tables' : q.type === 'py' ? 'cases' : 'result';
  renderConsole();
  setView('ws');
  renderRows();
  if (q.type === 'sql') runSql('SELECT 1').catch(() => {});
}
function renderLeft() {
  const q = cur, s = st(q.id);
  const tabs = [['desc', 'Description'], ['hints', 'Hints'], ['sol', q.type === 'open' ? 'Key points' : 'Solution']];
  $('ltabs').innerHTML = tabs.map(([k, n]) => `<button class="tab" type="button" role="tab" data-lt="${k}" aria-selected="${k === ltab}">${n}</button>`).join('');
  let h = '';
  if (ltab === 'desc') {
    h = `<h1 class="qt">${num(q)}. ${esc(q.title)}</h1><div class="pills"><span class="pill ${DC[q.diff] || ''}">${esc(q.diff)}</span><span class="pill">${esc(TNAME[q.topic])}</span>${s ? `<span class="pill ${s === 'solved' ? 'ok' : 'tried'}">${label(q.id)}</span>` : ''}${q.gen ? '<span class="pill">Written by Claude</span>' : ''}</div>`;
    if (q.type === 'sql') h += '<h3>Tables</h3>' + usedTables(q).map(t => `<p><code>${t[0]}</code> <span class="muted">${esc(t[2])}</span></p><div class="scroll"><table class="mini"><tr><th>Column</th><th>Type</th></tr>${(COLS[t[0]] || []).map(c => `<tr><td>${esc(c[0])}</td><td>${esc(c[1] || '')}</td></tr>`).join('')}</table></div>`).join('');
    h += `<div class="prompt">${md(q.prompt)}</div>`;
    if (q.type === 'sql') h += '<h3>Example</h3><p class="exl">Input</p>' + usedTables(q).map(t => `<p><code>${t[0]}</code> table</p><div class="exbox" id="exin-${t[0]}">${exHtml(`SELECT * FROM ${t[0]}`)}</div>`).join('') +
      `<p class="exl">Output</p><div class="exbox" id="exout">${exHtml(q.sol)}</div><p class="muted">${q.ord ? 'Rows must come in this order.' : 'Rows may come in any order.'} Your query is checked on these tables.</p>`;
    if (q.type === 'py') {
      const ex = q.tests.filter(t => t.call).slice(0, 2);
      if (ex.length) h += ex.map((t, i) => `<h3>Example ${i + 1}</h3><pre class="ex">Input: ${esc(t.call)}\nOutput: ${esc(t.exp)}</pre>`).join('');
    }
  } else if (ltab === 'hints') {
    h = `<h3>Hint</h3>${md(q.hint)}`;
    if (q.type !== 'open') h += '<div class="aion" style="flex-direction:column;align-items:flex-start;gap:10px;margin-top:8px"><button class="btn" type="button" data-act="nudge" id="nudgeb">Ask Claude for a nudge on your attempt</button><p class="pre" id="nudgeout"></p></div>';
  } else {
    if (!revealed.has(q.id) && s !== 'solved') {
      h = `<p class="muted">Give it a real try first: interviewers care about how you get there.</p><button class="btn" type="button" data-act="reveal">Show ${q.type === 'open' ? 'key points' : 'solution'}</button>`;
    } else if (q.type === 'sql') h = `<h3>Solution</h3><pre class="code">${esc(q.sol)}</pre>${q.note ? '<p>' + inl(q.note) + '</p>' : ''}`;
    else if (q.type === 'py') h = `<h3>Solution</h3><pre class="code">${esc(q.sol)}</pre>`;
    else if (q.type === 'num') h = `<h3>Solution</h3>${md(q.sol)}`;
    else h = '<h3>Key points a strong answer covers</h3><ul>' + (q.points || []).map(p => '<li>' + inl(p) + '</li>').join('') + '</ul>' + refsHtml(q) + '<button class="btn" type="button" data-act="mark">Mark as solved</button>';
    if (q.type !== 'open' && (revealed.has(q.id) || s === 'solved')) h += refsHtml(q);
  }
  $('lp').innerHTML = h;
  if (ltab === 'desc' && q.type === 'sql') fillExample(q);
}
// The example shows every row of the tables a problem uses and the reference query's output on them.
// Results already loaded are drawn at once, so redrawing the pane keeps its height and scroll position.
const exCache = new Map(), exDone = new Map();
const exRun = code => {
  if (!exCache.has(code)) exCache.set(code, runSql(code).then(r => { exDone.set(code, r); return r; }, e => { exCache.delete(code); throw e; }));
  return exCache.get(code);
};
const exHtml = code => exDone.has(code) ? tbl(exDone.get(code)) : '<p class="muted">Loading…</p>';
function fillExample(q) {
  const put = (id, h) => { const el = document.getElementById(id); if (el && cur === q) el.innerHTML = h; };
  const bad = e => `<p class="muted">Could not load the example: ${esc(e.message || e)}</p>`;
  for (const [t] of usedTables(q)) if (!exDone.has(`SELECT * FROM ${t}`)) exRun(`SELECT * FROM ${t}`).then(r => put('exin-' + t, tbl(r)), e => put('exin-' + t, bad(e)));
  if (!exDone.has(q.sol)) exRun(q.sol).then(r => put('exout', tbl(r)), e => put('exout', bad(e)));
}
function renderRight(draft, notes) {
  const q = cur, rec = P[q.id] || {}, code = isCode(q);
  $('lang').textContent = { sql: 'SQLite', py: 'Python 3', num: 'Answer', open: 'Your answer' }[q.type];
  $('reset').hidden = !code;
  $('edwrap').hidden = !code;
  $('alt').hidden = code;
  if (code) { ED.set(draft ?? rec.a ?? q.starter ?? '', q.type === 'sql' ? 'text/x-sqlite' : 'python'); return; }
  if (q.type === 'num') {
    $('alt').innerHTML = '<label for="ans">Your answer</label><input id="ans" inputmode="decimal" autocomplete="off" placeholder="e.g. 0.25, 1/4 or 25%"><p class="muted">Decimals, fractions and percentages all work, and so do rounded answers like 0.17 for 1/6. Press Enter to submit.</p><label for="notes">Working</label><textarea id="notes" placeholder="Scratch space for your working. Saved with your progress."></textarea>';
    $('ans').value = draft ?? rec.a ?? '';
    $('notes').value = notes ?? rec.n ?? '';
  } else {
    $('alt').innerHTML = '<label for="prose">Your answer</label><textarea id="prose" autocomplete="off" placeholder="Answer as you would out loud in the interview: structure first, then detail."></textarea><p class="muted" id="wc"></p>';
    $('prose').value = draft ?? rec.a ?? '';
    wordCount();
  }
}
function wordCount() { const p = $('prose'), w = $('wc'); if (p && w) { const n = (p.value.match(/\S+/g) || []).length; w.textContent = n ? `${n} words` : ''; } }
function defaultResult(q) {
  if (q.type === 'open') return sample
    ? '<p class="muted">Write your answer, then press Grade with Claude for a score out of 5 and what to improve.</p>'
    : '<p class="muted">Claude grading is only available when this page is opened in claude.ai. Compare your answer with the key points, then mark it solved.</p><div class="row" style="margin-top:10px"><button class="btn" type="button" data-act="showkeys">Show key points</button><button class="btn" type="button" data-act="mark">Mark as solved</button></div>';
  if (q.type === 'num') return '<p class="muted">Submit your answer to check it.</p>';
  return '<p class="muted">Run executes your code; Submit checks it' + (q.type === 'py' ? ' against every test case' : ' against the expected output') + '. Ctrl or ⌘ + \' runs, Ctrl or ⌘ + Enter submits.</p>';
}
function renderConsole() {
  const q = cur;
  const tabs = q.type === 'sql' ? [['tables', 'Tables'], ['result', 'Result']] : q.type === 'py' ? [['cases', 'Testcases'], ['result', 'Result']] : [['result', 'Result']];
  $('ctabs').innerHTML = tabs.map(([k, n]) => `<button class="tab" type="button" role="tab" data-ct="${k}" aria-selected="${k === ctab}">${n}</button>`).join('') +
    '<span class="sp"></span><button class="btn ghost icon" type="button" id="cmin" aria-label="Collapse or expand the console"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg></button>';
  let h = '';
  if (ctab === 'tables') h = '<div class="row">' + usedTables(q).map(t => `<button class="btn" type="button" data-act="peek" data-tb="${t[0]}">${t[0]}</button>`).join('') + '</div><div id="peek"><p class="muted" style="margin-top:10px">Pick a table to see its first rows.</p></div>';
  else if (ctab === 'cases') h = '<ul class="cases">' + q.tests.map((t, i) => `<li><b>Case ${i + 1}</b><br>${t.call ? `<code>${esc(t.call)}</code><br><span class="muted">Expected: <code>${esc(t.exp)}</code></span>` : esc(t.name || 'Hidden check')}</li>`).join('') + '</ul><p class="muted" style="margin-top:10px">Run uses the first two cases; Submit uses them all.</p>';
  else h = results[q.id] || defaultResult(q);
  $('con').innerHTML = h;
}
function setResult(id, html) {
  results[id] = html;
  if (cur?.id !== id) return;
  $('console').classList.remove('min');
  if (ctab !== 'result') { ctab = 'result'; renderConsole(); } else $('con').innerHTML = html;
}
function mmss(s) { return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }
function tick() {
  if (view !== 'ws' || !cur) return;
  const c = $('clock'), done = st(cur.id) === 'solved', secs = P[cur.id]?.secs, known = Number.isFinite(secs);
  c.classList.toggle('done', done);
  c.textContent = done ? (known ? mmss(secs) : 'Solved') : mmss(Math.floor((Date.now() - t0) / 1000));
  c.title = done ? (known ? 'Solved in ' + mmss(secs) : 'Solved before solve times were kept') : 'Time on this problem';
}
setInterval(tick, 1000);

const busyOn = on => { busy = on; $('runb').disabled = on; $('subb').disabled = on; };

async function act(kind) {
  if (busy || !cur || view !== 'ws') return;
  const q = cur;
  if (q.type === 'open') { if (kind === 'submit') grade(); return; }
  if (q.type === 'num') kind = 'submit';
  busyOn(true);
  setResult(q.id, '<p class="muted">Running…</p>');
  try {
    if (q.type === 'num') {
      const code = value(), p = parseNum(code);
      if (!Number.isFinite(p.x)) { setResult(q.id, '<p class="verdict bad">Enter a number</p><p class="muted">Decimals, fractions like 1/6 and percentages like 16.7% all work.</p>'); return; }
      const ok = isCorrect(q, p);
      lastRun = `They answered ${code}, which is ${ok ? 'correct' : 'incorrect'}.`;
      record(q.id, { a: code, s: ok ? 'solved' : 'tried' });
      setResult(q.id, ok ? '<p class="verdict ok">Accepted</p><p class="muted">Open the Solution tab to compare your working.</p>' : '<p class="verdict bad">Wrong Answer</p><p class="muted">Try again, or open the Hints tab.</p>');
      return;
    }
    const code = ED.get();
    if (!code.trim()) { setResult(q.id, '<p class="muted">Write some code first.</p>'); return; }
    if (q.type === 'sql') {
      let u;
      try { u = await runSql(code, s => setResult(q.id, `<p class="muted">${esc(s)}</p>`)); }
      catch (e) {
        if (e.code !== 'sql' && e.code !== 'timeout') throw e;
        const tle = e.code === 'timeout';
        lastRun = tle ? `Their query hit the ${LIMIT.sql / 1000}-second time limit and was stopped.` : 'SQLite error: ' + e.message;
        record(q.id, { a: code, s: 'tried' });
        setResult(q.id, tle
          ? `<p class="verdict bad">Time Limit Exceeded</p><p>Your query ran for more than ${LIMIT.sql / 1000} seconds and was stopped. Look for a recursive CTE with no stopping condition.</p>`
          : `<p class="verdict bad">Runtime Error</p><pre class="code pre">${esc(e.message)}</pre>`);
        return;
      }
      const ms = Math.max(1, Math.round(u.ms));
      if (kind === 'run') {
        lastRun = 'They ran the query without submitting. First rows: ' + JSON.stringify(u.values.slice(0, 5));
        record(q.id, { a: code, s: 'tried' });
        setResult(q.id, `<p class="verdict">Output</p><p class="muted">Ran in ${ms} ms · ${u.values.length} row${u.values.length === 1 ? '' : 's'}. Submit to check it.</p><div class="box">${tbl(u)}</div>`);
        return;
      }
      const r = await runSql(q.sol);
      const msg = compare(u, r, q.ord);
      lastRun = msg ? 'Submitted. Problem: ' + msg + ' Their first rows: ' + JSON.stringify(u.values.slice(0, 5)) : 'Correct.';
      record(q.id, { a: code, s: msg ? 'tried' : 'solved' });
      setResult(q.id, msg
        ? `<p class="verdict bad">Wrong Answer</p><p>${esc(msg)}</p><div class="cmp"><div class="box"><h4>Your output</h4>${tbl(u)}</div><div class="box"><h4>Expected</h4>${tbl(r)}</div></div>`
        : `<p class="verdict ok">Accepted</p><p class="muted">Runtime ${ms} ms · all ${u.values.length} row${u.values.length === 1 ? '' : 's'} match.</p>${q.note ? '<p>' + inl(q.note) + '</p>' : ''}<div class="box">${tbl(u)}</div>`);
      return;
    }
    const tests = kind === 'run' ? q.tests.slice(0, 2) : q.tests;
    const started = Date.now();
    let msg = '';
    const paint = () => setResult(q.id, `<p class="muted">${esc(msg)} ${Math.round((Date.now() - started) / 1000)} s</p>`);
    const iv = setInterval(paint, 1000);
    let r;
    try { r = await runPy(code, tests, q.pandas, s => { msg = s; paint(); }); }
    catch (e) { if (e.code !== 'timeout') throw e; r = null; }
    finally { clearInterval(iv); }
    if (!r) {
      lastRun = `${kind === 'run' ? 'They ran the sample cases' : 'They submitted'}, but the code hit the ${LIMIT.py / 1000}-second time limit and was stopped.`;
      record(q.id, { a: code, s: 'tried' });
      setResult(q.id, `<p class="verdict bad">Time Limit Exceeded</p><p>Your code ran for more than ${LIMIT.py / 1000} seconds and was stopped. Look for a loop that never ends.</p>`);
      return;
    }
    const n =r.res.filter(x => x[1]).length, all = !r.err && r.res.length > 0 && n === r.res.length;
    lastRun = (kind === 'run' ? 'Ran the sample cases. ' : 'Submitted. ') + (r.err ? 'Python error: ' + r.err : r.res.map(x => (x[1] ? 'PASS ' : 'FAIL ') + x[0] + (x[2] ? ' — ' + x[2] : '')).join('\n'));
    record(q.id, { a: code, s: kind === 'submit' && all ? 'solved' : 'tried' });
    const head = r.err ? '<p class="verdict bad">Runtime Error</p>' : kind === 'run'
      ? `<p class="verdict ${all ? 'ok' : 'bad'}">${all ? 'Sample cases passed' : 'Sample cases failed'}</p><p class="muted">${n} / ${r.res.length} passed. Submit to run every case.</p>`
      : `<p class="verdict ${all ? 'ok' : 'bad'}">${all ? 'Accepted' : 'Wrong Answer'}</p><p class="muted">${n} / ${r.res.length} testcases passed</p>`;
    setResult(q.id, head + (r.err ? `<pre class="code pre">${esc(r.err)}</pre>` :
      '<ul class="cases">' + r.res.map((x, i) => `<li><b class="${x[1] ? 'ok' : 'bad'}">${x[1] ? 'Passed' : 'Failed'}</b> · Case ${i + 1}<br><code>${esc(x[0])}</code>${x[2] ? `<br><span class="bad">${esc(x[2])}</span>` : ''}</li>`).join('') + '</ul>') +
      (r.out.trim() ? `<div class="box"><h4>Stdout</h4><pre class="pre" style="margin:0">${esc(r.out)}</pre></div>` : ''));
  } catch (e) {
    setResult(q.id, `<p class="verdict bad">Something went wrong</p><p>${esc(e.message || e)}</p><p class="muted">Check your connection and try again.</p>`);
  } finally { busyOn(false); }
}

function aiError(e, put) {
  if (e?.code === 'not_granted') { sample = null; document.body.classList.remove('ai'); renderTop(); put('<p class="muted">Claude feedback was not allowed on this page, so it is hidden.</p>'); return; }
  put(`<p class="bad">${e?.code === 'rate_limited' ? 'Claude is busy right now. Try again in a minute.' : 'Claude could not answer: ' + esc(e?.message || 'unknown error')}</p>`);
}
async function nudge() {
  if (!sample || !cur) return;
  const q = cur, btn = $('nudgeb');
  if (btn) btn.disabled = true;
  const out = () => $('nudgeout');
  if (out()) out().textContent = 'Thinking…';
  const prompt = `You are a friendly data science interview coach. A candidate is practising this ${TNAME[q.topic]} question and wants a nudge.

Question: ${q.title}
${q.prompt}
${q.type === 'sql' ? '\nSchema (SQLite):\n' + SCHEMA_TEXT + '\n' : ''}
Their current attempt:
${value() || '(empty)'}

What happened when they last ran it:
${lastRun}

Give a short nudge of 2 to 5 sentences: name the specific mistake or the next step. Do not write the full solution. Plain text only, no headings or markdown.`;
  try {
    const r = await sample(prompt, { onText: ({ text }) => { if (cur === q && out()) out().textContent = text; } });
    if (cur === q && out()) out().textContent = r.text;
  } catch (e) { aiError(e, h => { if (cur === q && out()) out().innerHTML = h; }); }
  finally { if (btn) btn.disabled = false; }
}
async function grade() {
  if (!sample || !cur || busy) return;
  const q = cur, ans = value().trim();
  if (ans.length < 40) { setResult(q.id, '<p class="muted">Write a fuller answer first; a few sentences at least.</p>'); return; }
  busyOn(true);
  record(q.id, { a: ans, s: 'tried' });
  setResult(q.id, '<p class="muted">Claude is reading your answer…</p>');
  const prompt = `You are a senior data scientist interviewing a candidate at a large tech company. Grade their answer to this interview question strictly but fairly.

Question: ${q.prompt}

A strong answer covers:
- ${(q.points || []).join('\n- ')}

Candidate's answer:
"""
${ans}
"""

Return only JSON: {"score": integer 1 to 5 where 5 is a strong-hire answer, "verdict": one sentence, "covered": [short strings naming what they did well], "missing": [short strings naming important gaps or mistakes], "next": "2 to 4 sentences on how to make the answer interview-ready, including how to structure it"}`;
  try {
    const j = await sample.json(prompt);
    const sc = Math.max(1, Math.min(5, Math.round(Number(j?.score) || 1)));
    const L = a => Array.isArray(a) && a.length ? '<ul>' + a.slice(0, 8).map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '<p class="muted">None.</p>';
    record(q.id, { a: ans, s: sc >= 4 ? 'solved' : 'tried', sc });
    setResult(q.id, `<p class="verdict ${sc >= 4 ? 'ok' : 'bad'}">Score ${sc} / 5</p><p>${esc(j?.verdict)}</p><h3>Covered well</h3>${L(j?.covered)}<h3>Missing</h3>${L(j?.missing)}<h3>Make it interview-ready</h3><p>${esc(j?.next)}</p><p class="muted">A score of 4 or 5 marks the problem solved.</p>`);
  } catch (e) { aiError(e, h => setResult(q.id, h)); }
  finally { busyOn(false); }
}
async function peek(t) {
  const el = () => $('peek');
  if (el()) el().innerHTML = '<p class="muted" style="margin-top:10px">Loading the SQL engine…</p>';
  try { const r = await runSql(`SELECT * FROM ${t} LIMIT 6`); if (el()) el().innerHTML = `<div class="box"><h4>First rows of ${esc(t)}</h4>${tbl(r)}</div>`; }
  catch (e) { if (el()) el().innerHTML = `<p class="bad">${esc(e.message)}</p>`; }
}

// ---------- new problems from Claude ----------
async function generate() {
  if (!sample) return;
  const t = topic === 'all' ? 'sql' : topic, diff = $('gdiff').value, btn = $('gen');
  btn.disabled = true;
  $('genmsg').textContent = `Writing a new ${diff.toLowerCase()} ${TNAME[t]} problem…`;
  const titles = Q.filter(q => q.topic === t).map(q => q.title).join('; ');
  const head = `Write one new ${diff} data science interview question for the topic "${TNAME[t]}", in the style asked at large tech companies. It must differ from these existing questions: ${titles}.\n\nReturn only JSON with these fields: `;
  const spec = {
    sql: `{"title": short title, "difficulty": "${diff}", "prompt": the question in plain text, with table and column names in backticks; state the exact output columns in order, any required sort order and any rounding, "hint": one sentence, "solution_sql": a correct SQLite query, "ordered": true only if the prompt requires a sort order, "note": one sentence on the key idea}.\nIt must be answerable with SQLite (window functions available) on exactly this small sample schema:\n${SCHEMA_TEXT}`,
    python: `{"title", "difficulty": "${diff}", "prompt": ask the candidate to write one Python function; name it and describe inputs, outputs and edge cases; use pandas only if natural, "pandas": boolean, "starter": a function stub with imports, ending in pass, 4-space indents, "tests": 3 to 5 objects {"call": a Python expression calling the function, "exp": a Python literal of the expected result}, "hint": one sentence, "solution": a correct reference implementation}`,
    prob: `{"title", "difficulty": "${diff}", "prompt": a probability or statistics question with one numeric answer; say whether to give a probability between 0 and 1, "answer": the numeric answer as a JSON number, "tolerance": acceptable absolute error, "hint": one sentence, "solution": a worked solution in 3 to 8 short lines}. Double-check the arithmetic.`,
    open: `{"title", "difficulty": "${diff}", "prompt": the question as an interviewer would ask it, "hint": one sentence on how to structure an answer, "points": 5 to 7 strings, each a key point a strong answer covers}`
  };
  const type = t === 'sql' ? 'sql' : t === 'python' ? 'py' : t === 'prob' ? 'num' : 'open';
  try {
    let q = null, err = '';
    for (let tries = 0; tries < 2 && !q; tries++) {
      const j = await sample.json(head + (spec[t] || spec.open) + (err ? `\n\nYour previous attempt failed: ${err}. Fix it.` : ''), { modelTier: 'complex' });
      const g = { id: 'gen-' + Date.now().toString(36), topic: t, type, gen: true, title: String(j?.title || 'New problem').slice(0, 120), diff: ['Easy', 'Medium', 'Hard'].includes(j?.difficulty) ? j.difficulty : diff, prompt: String(j?.prompt || ''), hint: String(j?.hint || '') };
      if (!g.prompt) { err = 'the prompt was empty'; continue; }
      if (type === 'sql') {
        g.sol = String(j.solution_sql || ''); g.ord = !!j.ordered; g.note = String(j.note || '');
        try { const r = await runSql(g.sol); if (!r.values.length) { err = 'the solution query returned no rows on the sample data'; continue; } }
        catch (e) {
          if (e.code !== 'sql' && e.code !== 'timeout') throw e;
          err = e.code === 'timeout' ? 'the solution query did not finish within the time limit' : 'the solution query failed in SQLite: ' + e.message; continue;
        }
      } else if (type === 'num') {
        g.ans = Number(j.answer); g.tol = Math.abs(Number(j.tolerance)) || Math.max(Math.abs(g.ans) * 0.01, 0.001); g.sol = String(j.solution || '');
        if (!Number.isFinite(g.ans)) { err = 'answer was not a number'; continue; }
      } else if (type === 'py') {
        g.pandas = !!j.pandas; g.starter = String(j.starter || ''); g.sol = String(j.solution || '');
        const tests = (Array.isArray(j.tests) ? j.tests : []).filter(x => x && typeof x.call === 'string' && typeof x.exp === 'string').map(x => ({ call: x.call, exp: x.exp }));
        $('genmsg').textContent = 'Checking the tests against the reference solution…';
        let r;
        try { r = await runPy(g.sol, tests, g.pandas, s => { $('genmsg').textContent = s; }); }
        catch (e) { if (e.code !== 'timeout') throw e; err = 'the reference solution did not finish within the time limit'; continue; }
        g.tests = r.err ? [] : tests.filter((x, i) => r.res[i]?.[1]);
        if (!g.tests.length) { err = 'the reference solution did not pass its own tests' + (r.err ? ': ' + r.err : ''); continue; }
      } else {
        g.points = (Array.isArray(j.points) ? j.points : []).map(String).slice(0, 8);
        if (g.points.length < 3) { err = 'too few key points'; continue; }
      }
      q = g;
    }
    if (!q) throw new Error('Claude\'s problem did not pass checks (' + err + '). Try again.');
    G.push(q); addGen(q); saveLocal(); put(base + '/lists/gen/' + q.id, q);
    $('genmsg').textContent = 'Added "' + q.title + '". Problems written by Claude are checked automatically, but may be less polished.';
    renderAll(); open(q.id);
  } catch (e) {
    $('genmsg').textContent = e?.code === 'rate_limited' ? 'Claude is busy right now. Try again in a minute.' : e?.code === 'not_granted' ? 'Claude was not allowed on this page.' : (e.message || 'Could not write a problem.');
  } finally { btn.disabled = false; }
}

// ---------- events ----------
function step(d) {
  let list = visible(), i = list.indexOf(cur);
  if (i < 0) { list = Q; i = Q.indexOf(cur); }
  open(list[(i + d + list.length) % list.length].id);
}
function pick() {
  const pool = (view === 'list' ? visible() : Q).filter(q => st(q.id) !== 'solved' && q !== cur);
  if (pool.length) open(pool[Math.floor(Math.random() * pool.length)].id);
  else $('genmsg').textContent = 'Nothing unsolved here. Nice work.';
}
const goList = () => { flush(); setView('list'); if (location.hash.slice(1) !== 'problems') location.hash = 'problems'; renderRows(); };
$('home').addEventListener('click', goList);
$('tolist').addEventListener('click', goList);
$('prev').addEventListener('click', () => step(-1));
$('next').addEventListener('click', () => step(1));
$('pick').addEventListener('click', pick);
$('runb').addEventListener('click', () => act('run'));
$('subb').addEventListener('click', () => act('submit'));
$('gen').addEventListener('click', generate);
$('search').addEventListener('input', renderRows);
$('fdiff').addEventListener('change', renderRows);
$('fstat').addEventListener('change', renderRows);
$('reset').addEventListener('click', () => { if (!cur || !isCode(cur)) return; delete drafts[cur.id]?.a; ED.set(cur.starter || '', cur.type === 'sql' ? 'text/x-sqlite' : 'python'); record(cur.id, { a: ED.get() }); });
document.addEventListener('click', e => {
  const b = e.target.closest('[data-t],[data-lt],[data-ct],[data-act],#cmin');
  if (!b) return;
  if (b.dataset.t) { topic = b.dataset.t; renderChips(); renderRows(); }
  else if (b.dataset.lt) { ltab = b.dataset.lt; renderLeft(); $('lp').scrollTop = 0; }
  else if (b.dataset.ct) { ctab = b.dataset.ct; $('console').classList.remove('min'); renderConsole(); }
  else if (b.id === 'cmin') { $('console').classList.toggle('min'); ED.refresh(); }
  else {
    const a = b.dataset.act;
    if (a === 'reveal') { revealed.add(cur.id); renderLeft(); }
    else if (a === 'showkeys') { revealed.add(cur.id); ltab = 'sol'; renderLeft(); }
    else if (a === 'mark') { record(cur.id, { a: value(), s: 'solved' }); setResult(cur.id, '<p class="verdict ok">Marked as solved</p>'); }
    else if (a === 'nudge') nudge();
    else if (a === 'peek') peek(b.dataset.tb);
  }
});
$('alt').addEventListener('input', e => {
  if (e.target.id === 'notes') draftChanged(e.target.value, 'n');
  else if (e.target.id === 'ans' || e.target.id === 'prose') { draftChanged(e.target.value); wordCount(); }
});
$('alt').addEventListener('keydown', e => {
  if (e.target.id === 'ans' && e.key === 'Enter') { e.preventDefault(); act('submit'); }
  if (e.target.id === 'prose' && (e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); act('submit'); }
});

const split = $('split'), gut = $('gutter');
let sv = 44;
try { sv = Number(localStorage.getItem('dsgym.split')) || 44; } catch (e) {}
function setSplit(v, save) {
  sv = Math.min(75, Math.max(25, v));
  split.style.setProperty('--split', sv + '%');
  if (save) { try { localStorage.setItem('dsgym.split', String(Math.round(sv))); } catch (e) {} ED.refresh(); }
}
setSplit(sv);
gut.addEventListener('pointerdown', e => { gut.setPointerCapture(e.pointerId); gut.classList.add('drag'); });
gut.addEventListener('pointermove', e => { if (!gut.hasPointerCapture(e.pointerId)) return; const r = split.getBoundingClientRect(); setSplit((e.clientX - r.left) / r.width * 100); });
gut.addEventListener('pointerup', e => { gut.releasePointerCapture(e.pointerId); gut.classList.remove('drag'); setSplit(sv, true); });
gut.addEventListener('keydown', e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setSplit(sv + (e.key === 'ArrowLeft' ? -3 : 3), true); } });
const ro = new ResizeObserver(() => ED.refresh());
ro.observe($('edwrap'));

addEventListener('hashchange', () => {
  const h = location.hash.slice(1);
  if (!h || h === 'problems') { if (view !== 'list') setView('list'); renderRows(); }
  else if ((h !== cur?.id || view !== 'ws') && Q.some(q => q.id === h)) open(h);
});
addEventListener('claude:export', e => e.detail.setRows('#rows', Q.map(q => ({ Number: num(q), Problem: q.title, Topic: TNAME[q.topic], Difficulty: q.diff, Status: label(q.id) || 'Not started', Prompt: q.prompt }))));

const hot = self.claude?.hot;
hot?.snapshot?.(() => ({ view, cur: cur?.id || '', draft: cur ? value() : null, notes: $('notes')?.value ?? null }));
function start(d) {
  d = d || {};
  renderAll();
  const h = location.hash.slice(1), has = id => id && Q.some(q => q.id === id);
  const str = v => typeof v === 'string' ? v : undefined;
  if (has(h)) open(h, d.cur === h ? str(d.draft) : undefined, d.cur === h ? str(d.notes) : undefined);
  else if (!h && d.view === 'ws' && has(d.cur)) open(d.cur, str(d.draft), str(d.notes));
  else { pending = h && h !== 'problems' ? h : ''; setView('list'); }
  connect().catch(() => {});
}
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
