# DS interview gym

A free practice site for data science interviews, laid out like a coding-practice site: a problem list with your progress, and a workspace with the problem on the left and an editor and console on the right.

**Live:** https://anshuazad.github.io/ds-interview-gym/

It has 211 problems across eight topics:

- **SQL**: queries run against a small sample database, in your browser.
- **Python and pandas**: functions are checked against test cases. Python runs in your browser with [Pyodide](https://pyodide.org), which downloads about 10 MB the first time.
- **Probability and stats**: numeric answers are checked automatically. Fractions, percentages and rounded answers are accepted.
- **Experiments & causal inference, product sense and machine learning**: mostly open questions that you compare with the key points a strong answer covers.
- **Case studies**: one scenario followed through several questions in a row, from SQL to metrics, analysis and an experiment or launch decision, with new information partway through.
- **Behavioural**: questions about your past work, with what a strong answer shows.

Your answers and progress are saved in your browser and aren't sent anywhere.

When the page is opened inside claude.ai, it can also use Claude to grade open answers, give hints on your attempt, write new problems and save progress to your account. On GitHub Pages those features are hidden.

## Run it locally

There is no build step. Serve the folder and open the page:

```sh
python3 -m http.server
# then open http://localhost:8000
```

## Files

| File | What it holds |
|---|---|
| `index.html` | page layout |
| `style.css` | all styling, light and dark |
| `questions.js` | the question bank and the sample SQL tables |
| `check.js` | running code and checking answers; no page code, so the tests can load it |
| `app.js` | everything else: problem list, workspace, editor, the worker that runs code, saving progress |
| `tests/run.js` | checks for the question bank and the answer checkers |
| `tests/browser/` | browser tests of the real page |

Libraries load from CDNs at pinned versions: CodeMirror 5, sql.js and Pyodide.

SQL and Python run in a Web Worker. User code gets 5 seconds (SQL) or 10 seconds (Python), and is then stopped with "Time Limit Exceeded" instead of freezing the tab.

## Add a question

Add an object to `Q` in `questions.js`. The comment at the top of that file lists the fields for each type (`sql`, `py`, `num`, `open`).

- **Never change or reuse an `id`.** Saved progress is keyed by it.
- For SQL questions, the reference query is the answer key: a user's output is compared with its output on the sample data.
- For open questions, every key point should hold up against a published source, and `refs` lists 1–3 of those sources as further reading. Open each link and check that it supports the points before you add it. Prefer free textbooks, papers and official documentation over blog posts.

Then run the tests.

## Tests

```sh
node tests/run.js
```

You need Node 18 or later, the `sqlite3` command and `python3`. Questions that use pandas are skipped if pandas isn't installed. Nothing needs to be installed from npm.

GitHub Actions runs these checks and the browser tests below on every pull request and every push to `main` ([`.github/workflows/test.yml`](.github/workflows/test.yml)). There, a skipped check counts as a failure.

The tests check that:

- every question has the fields its type needs, and every id is unique
- every SQL reference query runs on the sample data and returns rows
- every Python reference solution passes its own test cases
- the numeric checker accepts each question's answer, and sensible roundings of it
- the SQL checker catches wrong values, rows, columns and order

The tests can't tell whether a probability answer is mathematically right, only that it's a valid number. Check new ones by hand.

### Browser tests

`tests/browser/` drives the real page in Chromium with [Playwright](https://playwright.dev). It checks that:

- every SQL and Python reference solution is accepted in the browser (pandas included)
- wrong answers and errors get the right verdict
- a query or loop that never ends is stopped with "Time Limit Exceeded", and the next run works
- rounded probability answers pass
- drafts and progress survive moving on and reloading
- open questions work without Claude

```sh
npm ci                                # once: installs Playwright
npx playwright install chromium       # once: downloads Chromium
npm run test:browser
```

The page downloads sql.js and Pyodide from their CDNs, so these tests need internet access and take a few minutes. The site itself doesn't need npm: `package.json` is only for the tests.

## Deploy

GitHub Pages serves the `main` branch. A merged pull request goes live within about a minute.
