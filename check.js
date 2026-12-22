// Running and checking answers. Nothing here touches the page, so tests/run.js can load it
// under Node. Loaded by index.html after questions.js and before app.js.

// engine() is self-contained (it uses nothing outside itself) so its source can run in a
// Web Worker, where a query or loop that never ends can be stopped. If workers are
// unavailable it runs on the page instead. Errors carry a code: 'load' (download failed),
// 'sql' (the query failed). It says 'Running…' once the user's code starts.
function engine(cfg) {
  const fail = (message, code) => Object.assign(new Error(message), { code });
  const load = src => typeof importScripts === 'function'
    ? new Promise(res => { importScripts(src); res(); })
    : new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not download ' + src)); document.head.append(s); });
  let sqlP = null, pyP = null, pdP = null;
  async function getSql(say) {
    if (!sqlP) { say?.('Loading the SQL engine (1.3 MB)…'); sqlP = load(cfg.sqljs).then(() => initSqlJs()); }
    try { return await sqlP; } catch (e) { sqlP = null; throw fail(e.message || String(e), 'load'); }
  }
  async function getPy(pandas, say) {
    if (!pyP) {
      say?.('Starting Python (about 10 MB the first time)…');
      pyP = load(cfg.pyo + 'pyodide.js').then(() => loadPyodide({ indexURL: cfg.pyo })).then(py => {
        try { py.setStdin({ error: true }); } catch (e) {}
        return py;
      });
    }
    let py;
    try { py = await pyP; } catch (e) { pyP = null; throw fail(e.message || String(e), 'load'); }
    if (pandas) {
      // Import here, before the time limit starts: the first pandas import takes seconds.
      if (!pdP) { say?.('Loading pandas…'); pdP = py.loadPackage(['pandas']).then(() => py.runPython('import pandas, numpy')); }
      try { await pdP; } catch (e) { pdP = null; throw fail(e.message || String(e), 'load'); }
    }
    return py;
  }
  return {
    async sql(code, say) {
      const SQL = await getSql(say);
      say?.('Running…');
      const d = new SQL.Database(), t = performance.now();
      try {
        d.run(cfg.seed);
        const r = d.exec(code), last = r.length ? r[r.length - 1] : { columns: [], values: [] };
        return { columns: last.columns, values: last.values, ms: performance.now() - t };
      } catch (e) { throw fail(e.message || String(e), 'sql'); }
      finally { d.close(); }
    },
    async py(code, tests, pandas, say) {
      const py = await getPy(pandas, say);
      say?.('Running…');
      const out = [];
      py.setStdout({ batched: s => out.push(s) });
      py.setStderr({ batched: s => out.push(s) });
      py.globals.set('USER_CODE', code);
      py.globals.set('TESTS_JSON', JSON.stringify(tests));
      py.globals.set('SETUP', pandas ? 'import pandas as pd\nimport numpy as np' : '');
      const r = JSON.parse(py.runPython(cfg.harness));
      return { err: r.err, res: r.res || [], out: out.join('\n') };
    }
  };
}
const nv = v => v === null || v === undefined ? null : typeof v === 'number' ? Math.round(v * 100) / 100 : String(v);
function compare(u, r, ordered) {
  if (u.columns.length !== r.columns.length) return `Expected ${r.columns.length} column${r.columns.length > 1 ? 's' : ''} (${r.columns.join(', ')}), got ${u.columns.length}.`;
  if (u.values.length !== r.values.length) return `Expected ${r.values.length} row${r.values.length === 1 ? '' : 's'}, got ${u.values.length}.`;
  const a = u.values.map(x => JSON.stringify(x.map(nv))), b = r.values.map(x => JSON.stringify(x.map(nv)));
  const as = [...a].sort(), bs = [...b].sort();
  const same = as.every((x, i) => x === bs[i]);
  if (!same) return 'The row count matches, but some values differ from the expected output.';
  if (ordered && !a.every((x, i) => x === b[i])) return 'Right rows, wrong order. Check the sort the question asks for.';
  return '';
}

const PYH = String.raw`
import json, traceback
def __close(a, b):
    if hasattr(a, "item") and not hasattr(a, "__len__"):
        a = a.item()
    if isinstance(a, bool) or isinstance(b, bool):
        return a == b
    if isinstance(a, (int, float)) and isinstance(b, (int, float)):
        return abs(a - b) < 1e-6
    if isinstance(a, (list, tuple)) and isinstance(b, (list, tuple)):
        return len(a) == len(b) and all(__close(x, y) for x, y in zip(a, b))
    return a == b
__ns = {"__name__": "__main__"}
__res = []
__err = None
try:
    exec(SETUP, __ns)
    exec(compile(USER_CODE, "solution.py", "exec"), __ns)
except Exception:
    __err = "\n".join(l for l in traceback.format_exc().splitlines() if "<exec>" not in l and "_pyodide" not in l)
if __err is None:
    for __t in json.loads(TESTS_JSON):
        __label = __t.get("name") or __t.get("call")
        try:
            if "call" in __t:
                __got = eval(__t["call"], __ns)
                __exp = eval(__t["exp"], __ns)
                __ok = __close(__got, __exp)
                __res.append([__label, __ok, "" if __ok else "got " + repr(__got) + ", expected " + repr(__exp)])
            else:
                exec(__t["code"], __ns)
                __res.append([__label, True, ""])
        except AssertionError as e:
            __res.append([__label, False, str(e) or "assertion failed"])
        except Exception as e:
            __res.append([__label, False, type(e).__name__ + ": " + str(e)])
json.dumps({"err": __err, "res": __res})
`;

// Returns the value and, for a plain decimal or percentage, the decimal places (dp) and
// significant digits (sig) typed. 16.7% gives { x: 0.167, dp: 3, sig: 3 }.
function parseNum(s) {
  s = s.trim().replace(/,/g, '').replace(/\s+/g, '');
  let m = s.match(/^-?(\d*)(?:\.(\d*))?(%?)$/);
  if (m && (m[1] || m[2])) {
    const pct = m[3] === '%', x = Number(s.replace('%', ''));
    return { x: pct ? x / 100 : x, dp: (m[2] || '').length + (pct ? 2 : 0), sig: (m[1] + (m[2] || '')).replace(/^0+/, '').length };
  }
  if ((m = s.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/))) return { x: Number(m[1]) / Number(m[2]) };
  return { x: s === '' ? NaN : Number(s) };
}
// Within the tolerance, or the exact answer rounded to the places typed, given at least two
// significant digits: 0.17 and 17% pass for 1/6, but 0.2 does not.
function isCorrect(q, p) {
  if (Math.abs(p.x - q.ans) <= q.tol) return true;
  return p.dp !== undefined && p.dp <= 15 && p.sig >= 2 && Math.abs(p.x - Number(q.ans.toFixed(p.dp))) < 1e-9;
}

if (typeof module !== 'undefined') module.exports = { engine, nv, compare, PYH, parseNum, isCorrect };
