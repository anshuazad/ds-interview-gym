# DS interview gym

A free practice site for data science interviews, laid out like a coding-practice site: a problem list with your progress, and a workspace with the problem on the left and an editor and console on the right.

**Live:** https://anshuazad.github.io/ds-interview-gym/

It has 51 problems across six topics:

- **SQL**: queries run against a small sample database, in your browser.
- **Python and pandas**: functions are checked against test cases. Python runs in your browser with [Pyodide](https://pyodide.org), which downloads about 10 MB the first time.
- **Probability and stats**: numeric answers are checked automatically. Fractions, percentages and rounded answers are accepted.
- **Experiments, product sense and machine learning**: open questions that you compare with the key points a strong answer covers.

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

Libraries load from CDNs at pinned versions: CodeMirror 5, sql.js and Pyodide.

SQL and Python run in a Web Worker. User code gets 5 seconds (SQL) or 10 seconds (Python), and is then stopped with "Time Limit Exceeded" instead of freezing the tab.

## Add a question

Add an object to `Q` in `questions.js`. The comment at the top of that file lists the fields for each type (`sql`, `py`, `num`, `open`).

- **Never change or reuse an `id`.** Saved progress is keyed by it.
- For SQL questions, the reference query is the answer key: a user's output is compared with its output on the sample data.

Then run the tests.

## Tests

```sh
node tests/run.js
```

You need Node 18 or later, the `sqlite3` command and `python3`. Questions that use pandas are skipped if pandas isn't installed. Nothing needs to be installed from npm.

GitHub Actions runs the tests on every pull request and every push to `main` ([`.github/workflows/test.yml`](.github/workflows/test.yml)). There, a skipped check counts as a failure.

The tests check that:

- every question has the fields its type needs, and every id is unique
- every SQL reference query runs on the sample data and returns rows
- every Python reference solution passes its own test cases
- the numeric checker accepts each question's answer, and sensible roundings of it
- the SQL checker catches wrong values, rows, columns and order

The tests can't tell whether a probability answer is mathematically right, only that it's a valid number. Check new ones by hand.

## Deploy

GitHub Pages serves the `main` branch. A merged pull request goes live within about a minute.
