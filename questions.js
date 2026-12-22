// Question bank and the sample SQL database for DS interview gym.
// Loaded by index.html before check.js and app.js; also loaded by tests/run.js under Node.
//
// Each question has: topic (a TOPICS key), type, id (unique, kept forever: saved progress is
// keyed by it), title, diff (Easy, Medium or Hard), prompt (light markdown: `code`, **bold**,
// blank-line paragraphs, "- " lists) and hint. Per type:
//   sql  - sol (reference query, run on SEED), ord (true if row order matters), note
//   py   - starter, sol, tests: [{call, exp}] (Python expressions) or [{name, code}] (asserts),
//          pandas (true to load pandas)
//   num  - ans (number), tol (accepted absolute error), sol (worked solution)
//   open - points (what a strong answer covers; Claude grades against these)

const SEED = `CREATE TABLE users(user_id INTEGER PRIMARY KEY, name TEXT, country TEXT, signup_date TEXT, channel TEXT);
INSERT INTO users VALUES
(1,'Asha','IN','2024-01-03','organic'),(2,'Ben','US','2024-01-05','paid'),(3,'Chen','CN','2024-01-05','referral'),
(4,'Dara','US','2024-01-10','organic'),(5,'Eli','UK','2024-01-12','paid'),(6,'Fatima','IN','2024-01-15','organic'),
(7,'Gus','US','2024-01-20','referral'),(8,'Hana','JP','2024-02-01','paid'),(9,'Ivan','UK','2024-02-03','organic'),
(10,'Jia','CN','2024-02-07','paid'),(11,'Kofi','US','2024-02-10','organic'),(12,'Lena','UK','2024-02-14','referral');
CREATE TABLE orders(order_id INTEGER PRIMARY KEY, user_id INTEGER, order_date TEXT, amount REAL, status TEXT);
INSERT INTO orders VALUES
(101,1,'2024-01-04',120.00,'completed'),(102,2,'2024-01-06',80.00,'completed'),(103,1,'2024-01-15',45.50,'completed'),
(104,3,'2024-01-16',200.00,'cancelled'),(105,4,'2024-01-18',60.00,'completed'),(106,2,'2024-01-25',150.00,'completed'),
(107,5,'2024-01-28',30.00,'completed'),(108,6,'2024-02-02',95.00,'completed'),(109,3,'2024-02-05',210.00,'completed'),
(110,8,'2024-02-06',75.00,'completed'),(111,1,'2024-02-10',60.00,'cancelled'),(112,7,'2024-02-12',300.00,'completed'),
(113,9,'2024-02-15',40.00,'completed'),(114,4,'2024-02-18',85.00,'completed'),(115,2,'2024-02-20',20.00,'completed'),
(116,10,'2024-03-01',130.00,'completed'),(117,6,'2024-03-03',55.00,'completed'),(118,8,'2024-03-05',110.00,'completed'),
(119,3,'2024-03-08',90.00,'completed'),(120,5,'2024-03-10',65.00,'cancelled'),(121,7,'2024-03-12',45.00,'completed'),
(122,1,'2024-03-15',70.00,'completed');
CREATE TABLE logins(user_id INTEGER, login_date TEXT);
INSERT INTO logins VALUES
(1,'2024-01-03'),(1,'2024-01-04'),(1,'2024-01-05'),(1,'2024-01-06'),(1,'2024-01-10'),
(2,'2024-01-05'),(2,'2024-01-06'),(2,'2024-01-08'),(3,'2024-01-05'),(3,'2024-01-09'),
(4,'2024-01-10'),(4,'2024-01-11'),(4,'2024-01-12'),(5,'2024-01-12'),(5,'2024-01-20'),
(6,'2024-01-15'),(6,'2024-01-16'),(7,'2024-01-20'),(7,'2024-01-22'),(7,'2024-01-23'),
(8,'2024-02-01'),(8,'2024-02-02'),(8,'2024-02-03'),(8,'2024-02-04'),(9,'2024-02-03'),
(10,'2024-02-07'),(10,'2024-02-08'),(11,'2024-02-10'),(11,'2024-02-15'),
(12,'2024-02-14'),(12,'2024-02-15'),(12,'2024-02-16');
CREATE TABLE employees(emp_id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER, manager_id INTEGER);
INSERT INTO employees VALUES
(1,'Maya','Engineering',185000,NULL),(2,'Noah','Engineering',150000,1),(3,'Omar','Engineering',160000,1),
(4,'Priya','Engineering',160000,2),(5,'Quinn','Data',170000,1),(6,'Ravi','Data',140000,5),
(7,'Sara','Data',175000,5),(8,'Tom','Sales',120000,1),(9,'Uma','Sales',95000,8),
(10,'Vik','Sales',120000,8),(11,'Wen','Data',140000,5);
CREATE TABLE ab_test(user_id INTEGER, variant TEXT, converted INTEGER);
INSERT INTO ab_test VALUES
(1,'control',1),(2,'treatment',1),(3,'control',0),(4,'treatment',1),(5,'control',0),(6,'treatment',0),
(7,'control',1),(8,'treatment',1),(9,'control',0),(10,'treatment',1),(11,'control',0),(12,'treatment',0);`;

const TABLES = [
  ['users', 'user_id, name, country, signup_date, channel', '12 users; channel is organic, paid or referral'],
  ['orders', 'order_id, user_id, order_date, amount, status', '22 orders; status is completed or cancelled'],
  ['logins', 'user_id, login_date', 'one row per user per day they logged in'],
  ['employees', 'emp_id, name, dept, salary, manager_id', 'manager_id is NULL for the top manager'],
  ['ab_test', 'user_id, variant, converted', 'variant is control or treatment; converted is 0 or 1']
];
const SCHEMA_TEXT = TABLES.map(t => `${t[0]}(${t[1]}) -- ${t[2]}`).join('\n') + '\nDates are TEXT in YYYY-MM-DD format.';

const TOPICS = [['all', 'All'], ['sql', 'SQL'], ['python', 'Python & pandas'], ['prob', 'Probability & stats'], ['ab', 'Experiments'], ['product', 'Product sense'], ['ml', 'Machine learning']];
const TNAME = Object.fromEntries(TOPICS);

const Q = [
// ---------- SQL ----------
{topic:'sql', type:'sql', id:'sql-revenue-by-country', title:'Revenue by country', diff:'Easy',
 prompt:'Return the total revenue from **completed** orders for each country.\n\nColumns: `country`, `revenue`. Sort by revenue, highest first.',
 hint:'Join `orders` to `users` on `user_id`, keep only completed orders, then `GROUP BY country`.', ord:true,
 note:'Filter out cancelled orders before you aggregate. Summing every order is the classic trap here.',
 sol:`SELECT u.country, SUM(o.amount) AS revenue
FROM orders o
JOIN users u ON u.user_id = o.user_id
WHERE o.status = 'completed'
GROUP BY u.country
ORDER BY revenue DESC;`},
{topic:'sql', type:'sql', id:'sql-never-ordered', title:'Users who never ordered', diff:'Easy',
 prompt:'Find users who have never placed an order of any status.\n\nColumns: `user_id`, `name`. Any order.',
 hint:'A `LEFT JOIN` from users to orders leaves `NULL` order columns for users with no match.', ord:false,
 note:'`NOT IN` returns nothing if the subquery contains a NULL; `LEFT JOIN … IS NULL` and `NOT EXISTS` are safer.',
 sol:`SELECT u.user_id, u.name
FROM users u
LEFT JOIN orders o ON o.user_id = u.user_id
WHERE o.order_id IS NULL;`},
{topic:'sql', type:'sql', id:'sql-paid-more-than-manager', title:'Paid more than their manager', diff:'Easy',
 prompt:'List employees whose salary is strictly higher than their manager\'s salary.\n\nColumns: `employee` (name), `salary`, `manager` (manager\'s name). Any order.',
 hint:'Self-join `employees` to itself: one copy for the employee, one for the manager, joined on `manager_id = emp_id`.', ord:false,
 note:'Self-joins come up constantly for hierarchies. Alias both copies clearly.',
 sol:`SELECT e.name AS employee, e.salary, m.name AS manager
FROM employees e
JOIN employees m ON m.emp_id = e.manager_id
WHERE e.salary > m.salary;`},
{topic:'sql', type:'sql', id:'sql-second-highest-salary', title:'Second-highest salary per department', diff:'Medium',
 prompt:'For each department, return the second-highest **distinct** salary. If two people share the top salary, the second-highest is the next lower value.\n\nColumns: `dept`, `salary`. Any order.',
 hint:'`DENSE_RANK()` over salaries within each department gives tied salaries the same rank with no gaps.', ord:false,
 note:'Know the difference: `ROW_NUMBER` breaks ties arbitrarily, `RANK` leaves gaps after ties, `DENSE_RANK` does not.',
 sol:`SELECT DISTINCT dept, salary
FROM (
  SELECT dept, salary,
         DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
  FROM employees
)
WHERE r = 2;`},
{topic:'sql', type:'sql', id:'sql-top-earners', title:'Top earners in each department', diff:'Medium',
 prompt:'Return the highest-paid employee in each department. If several people tie for the top salary, return all of them.\n\nColumns: `dept`, `name`, `salary`. Any order.',
 hint:'Rank salaries within each department and keep rank 1. Pick a ranking function that keeps ties.', ord:false,
 note:'An alternative is joining to `SELECT dept, MAX(salary) … GROUP BY dept`. Both keep ties.',
 sol:`SELECT dept, name, salary
FROM (
  SELECT dept, name, salary,
         RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
  FROM employees
)
WHERE r = 1;`},
{topic:'sql', type:'sql', id:'sql-first-order', title:'Each customer\'s first order', diff:'Medium',
 prompt:'For each user with at least one **completed** order, return the date and amount of their first completed order.\n\nColumns: `user_id`, `order_date`, `amount`. Any order.',
 hint:'Number each user\'s completed orders by date with `ROW_NUMBER()` and keep row 1.', ord:false,
 note:'Filtering `status` inside the subquery matters: filter after ranking and a cancelled first order would hide the real one.',
 sol:`SELECT user_id, order_date, amount
FROM (
  SELECT user_id, order_date, amount,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date) AS rn
  FROM orders
  WHERE status = 'completed'
)
WHERE rn = 1;`},
{topic:'sql', type:'sql', id:'sql-mom-growth', title:'Month-over-month revenue growth', diff:'Medium',
 prompt:'Compute completed revenue per month and its growth versus the previous month.\n\nColumns: `month` (text like `2024-01`), `revenue`, `growth_pct` (percent, rounded to 1 decimal; NULL for the first month). Sort by month.',
 hint:'`strftime(\'%Y-%m\', order_date)` gives the month. `LAG(revenue) OVER (ORDER BY month)` gives the previous month.', ord:true,
 note:'Multiply by `100.0`, not `100`, so integer division can\'t silently round your answer.',
 sol:`WITH m AS (
  SELECT strftime('%Y-%m', order_date) AS month, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY 1
)
SELECT month, revenue,
       ROUND(100.0 * (revenue - LAG(revenue) OVER (ORDER BY month))
             / LAG(revenue) OVER (ORDER BY month), 1) AS growth_pct
FROM m
ORDER BY month;`},
{topic:'sql', type:'sql', id:'sql-running-total', title:'Running total of daily revenue', diff:'Medium',
 prompt:'For February 2024, return each day that had completed orders, that day\'s completed revenue, and the running total for the month so far.\n\nColumns: `order_date`, `revenue`, `running_total`. Sort by date.',
 hint:'Aggregate to one row per day first, then apply `SUM(revenue) OVER (ORDER BY order_date)`.', ord:true,
 note:'Aggregate before the window function. A window over raw orders double-counts days with several orders.',
 sol:`WITH d AS (
  SELECT order_date, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'completed'
    AND order_date BETWEEN '2024-02-01' AND '2024-02-29'
  GROUP BY order_date
)
SELECT order_date, revenue,
       SUM(revenue) OVER (ORDER BY order_date) AS running_total
FROM d
ORDER BY order_date;`},
{topic:'sql', type:'sql', id:'sql-ab-conversion', title:'Conversion rate by variant', diff:'Easy',
 prompt:'From `ab_test`, compute the conversion rate for each variant as a fraction between 0 and 1, rounded to 2 decimals.\n\nColumns: `variant`, `conversion_rate`. Any order.',
 hint:'`converted` is 0 or 1, so its average is the conversion rate.', ord:false,
 note:'In an interview, follow up with sample size: with 6 users per arm, this difference tells you almost nothing.',
 sol:`SELECT variant, ROUND(AVG(converted), 2) AS conversion_rate
FROM ab_test
GROUP BY variant;`},
{topic:'sql', type:'sql', id:'sql-top-spenders', title:'Top 2 spenders per country', diff:'Hard',
 prompt:'For each country, find the two users with the highest total spend on completed orders (fewer if a country has fewer buyers).\n\nColumns: `country`, `name`, `total`. Any order.',
 hint:'Compute each user\'s total in a CTE, then rank users within each country and keep ranks 1 and 2.', ord:false,
 note:'"Top N per group" is one of the most common SQL screen questions. Say how you would handle ties.',
 sol:`WITH t AS (
  SELECT u.country, u.name, SUM(o.amount) AS total
  FROM orders o
  JOIN users u ON u.user_id = o.user_id
  WHERE o.status = 'completed'
  GROUP BY u.user_id
), r AS (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY country ORDER BY total DESC) AS rn
  FROM t
)
SELECT country, name, total FROM r WHERE rn <= 2;`},
{topic:'sql', type:'sql', id:'sql-aov-by-channel', title:'Average order value by channel', diff:'Medium',
 prompt:'For each acquisition channel, compute the average value of completed orders, rounded to 2 decimals. Only include channels with at least 5 completed orders.\n\nColumns: `channel`, `aov`. Any order.',
 hint:'Filter rows with `WHERE`, filter groups with `HAVING COUNT(*) >= 5`.', ord:false,
 note:'`WHERE` filters rows before grouping, `HAVING` filters groups after. Interviewers often ask exactly that.',
 sol:`SELECT u.channel, ROUND(AVG(o.amount), 2) AS aov
FROM orders o
JOIN users u ON u.user_id = o.user_id
WHERE o.status = 'completed'
GROUP BY u.channel
HAVING COUNT(*) >= 5;`},
{topic:'sql', type:'sql', id:'sql-day1-retention', title:'Day-1 retention', diff:'Hard',
 prompt:'Day-1 retention is the share of all users who logged in on the day after they signed up.\n\nReturn one column, `day1_retention_pct`: a percentage rounded to 2 decimals (for example `41.67`).',
 hint:'`date(signup_date, \'+1 day\')` gives the next day. Join logins on that date and count distinct users over all users.', ord:false,
 note:'Keep the denominator as all signups. Dividing by users who logged in at all inflates retention.',
 sol:`SELECT ROUND(100.0 * COUNT(DISTINCT l.user_id) / (SELECT COUNT(*) FROM users), 2)
       AS day1_retention_pct
FROM users u
JOIN logins l
  ON l.user_id = u.user_id
 AND l.login_date = date(u.signup_date, '+1 day');`},
{topic:'sql', type:'sql', id:'sql-login-streaks', title:'Three days in a row', diff:'Hard',
 prompt:'Find users who logged in on at least 3 consecutive days.\n\nColumns: `user_id`. Any order.',
 hint:'Gaps and islands: within a streak, `julianday(login_date) - ROW_NUMBER()` stays constant. Group by it.', ord:false,
 note:'The same trick finds streaks, sessions and runs of anything. `LAG`/`LEAD` comparisons also work for fixed lengths.',
 sol:`WITH g AS (
  SELECT user_id,
         julianday(login_date)
           - ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) AS grp
  FROM logins
)
SELECT DISTINCT user_id
FROM g
GROUP BY user_id, grp
HAVING COUNT(*) >= 3;`},
// ---------- Python ----------
{topic:'python', type:'py', id:'py-moving-average', title:'Moving average', diff:'Easy',
 prompt:'Write `moving_average(nums, k)` that returns a list with the average of every window of `k` consecutive numbers.\n\nReturn an empty list when `k` is larger than the list. Aim for O(n) time.',
 hint:'Keep a running window sum: add the new number and subtract the one that left.',
 starter:`def moving_average(nums, k):
    # your code here
    pass
`,
 tests:[{call:'moving_average([1, 2, 3, 4, 5], 2)', exp:'[1.5, 2.5, 3.5, 4.5]'},{call:'moving_average([10, 20, 30], 3)', exp:'[20.0]'},{call:'moving_average([1, 2], 3)', exp:'[]'},{call:'moving_average([], 1)', exp:'[]'}],
 sol:`def moving_average(nums, k):
    if k <= 0 or k > len(nums):
        return []
    s = sum(nums[:k])
    out = [s / k]
    for i in range(k, len(nums)):
        s += nums[i] - nums[i - k]
        out.append(s / k)
    return out
`},
{topic:'python', type:'py', id:'py-precision-recall', title:'Precision and recall', diff:'Easy',
 prompt:'Write `precision_recall(y_true, y_pred)` for binary labels (0 or 1). Return a tuple `(precision, recall)`.\n\nIf a denominator is zero, return `0.0` for that value.',
 hint:'Count true positives, false positives and false negatives in one pass with `zip`.',
 starter:`def precision_recall(y_true, y_pred):
    # your code here
    pass
`,
 tests:[{call:'precision_recall([1, 0, 1, 1, 0], [1, 1, 0, 1, 0])', exp:'(2/3, 2/3)'},{call:'precision_recall([1, 1, 0], [0, 0, 0])', exp:'(0.0, 0.0)'},{call:'precision_recall([0, 1], [1, 1])', exp:'(0.5, 1.0)'}],
 sol:`def precision_recall(y_true, y_pred):
    tp = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 1)
    fp = sum(1 for t, p in zip(y_true, y_pred) if t == 0 and p == 1)
    fn = sum(1 for t, p in zip(y_true, y_pred) if t == 1 and p == 0)
    precision = tp / (tp + fp) if tp + fp else 0.0
    recall = tp / (tp + fn) if tp + fn else 0.0
    return (precision, recall)
`},
{topic:'python', type:'py', id:'py-top-k-words', title:'Most frequent words', diff:'Easy',
 prompt:'Write `top_k_words(text, k)` that returns the `k` most common words as a list of `(word, count)` tuples.\n\nLowercase the text and treat any run of letters a–z as a word. Break ties alphabetically.',
 hint:'`re.findall` plus `collections.Counter`, then sort by `(-count, word)`.',
 starter:`import re
from collections import Counter

def top_k_words(text, k):
    # your code here
    pass
`,
 tests:[{call:'top_k_words("The cat and the hat. The END!", 2)', exp:'[("the", 3), ("and", 1)]'},{call:'top_k_words("b a b a c", 3)', exp:'[("a", 2), ("b", 2), ("c", 1)]'},{call:'top_k_words("", 3)', exp:'[]'}],
 sol:`import re
from collections import Counter

def top_k_words(text, k):
    words = re.findall(r"[a-z]+", text.lower())
    counts = Counter(words)
    return sorted(counts.items(), key=lambda x: (-x[1], x[0]))[:k]
`},
{topic:'python', type:'py', id:'py-nearest-centroid', title:'Assign points to clusters', diff:'Medium',
 prompt:'Write `assign_clusters(points, centroids)`, the assignment step of k-means. Return a list with, for each point, the index of the nearest centroid by Euclidean distance.\n\nPoints and centroids are tuples of the same dimension. On a tie, use the lowest index.',
 hint:'For each point, take `min` over centroid indices with the squared distance as the key. No square root needed.',
 starter:`def assign_clusters(points, centroids):
    # your code here
    pass
`,
 tests:[{call:'assign_clusters([(0, 0), (10, 10), (1, 2)], [(0, 0), (9, 9)])', exp:'[0, 1, 0]'},{call:'assign_clusters([(5, 5)], [(0, 0), (5, 5), (5, 5)])', exp:'[1]'},{call:'assign_clusters([(1, 1, 1)], [(0, 0, 0), (2, 2, 2.1)])', exp:'[0]'}],
 sol:`def assign_clusters(points, centroids):
    def d2(p, c):
        return sum((a - b) ** 2 for a, b in zip(p, c))
    return [min(range(len(centroids)), key=lambda j: d2(p, centroids[j])) for p in points]
`},
{topic:'python', type:'py', id:'py-roc-auc', title:'ROC AUC from scratch', diff:'Medium',
 prompt:'Write `roc_auc(y_true, scores)` that returns the area under the ROC curve without any libraries.\n\nUse the ranking definition: the probability that a random positive gets a higher score than a random negative, counting ties as one half. Assume at least one positive and one negative.',
 hint:'Compare every (positive, negative) pair: 1 if the positive scores higher, 0.5 on a tie. Divide by the number of pairs.',
 starter:`def roc_auc(y_true, scores):
    # your code here
    pass
`,
 tests:[{call:'roc_auc([0, 0, 1, 1], [0.1, 0.4, 0.35, 0.8])', exp:'0.75'},{call:'roc_auc([1, 0], [0.9, 0.1])', exp:'1.0'},{call:'roc_auc([1, 0], [0.5, 0.5])', exp:'0.5'},{call:'roc_auc([0, 1, 0, 1], [0.9, 0.1, 0.8, 0.2])', exp:'0.0'}],
 sol:`def roc_auc(y_true, scores):
    pos = [s for y, s in zip(y_true, scores) if y == 1]
    neg = [s for y, s in zip(y_true, scores) if y == 0]
    wins = sum(1.0 if p > n else 0.5 if p == n else 0.0 for p in pos for n in neg)
    return wins / (len(pos) * len(neg))
`},
{topic:'python', type:'py', id:'py-pandas-mau', title:'Monthly active users in pandas', diff:'Medium', pandas:true,
 prompt:'`df` has columns `user_id` and `date` (text, `YYYY-MM-DD`). Write `monthly_active(df)` that returns a DataFrame with columns `month` (text like `2024-01`) and `mau` (number of distinct users that month), sorted by month, with a plain 0..n index.',
 hint:'Slice the month with `df["date"].str[:7]`, then `groupby(...)["user_id"].nunique()` and `reset_index(name="mau")`.',
 starter:`import pandas as pd

def monthly_active(df):
    # your code here
    pass
`,
 tests:[{name:'Two months of logins', code:"_df = pd.DataFrame({'user_id':[1,1,2,3,2,1],'date':['2024-01-03','2024-01-20','2024-01-05','2024-02-01','2024-02-11','2024-02-28']})\n_r = monthly_active(_df)\nassert list(_r.columns) == ['month','mau'], f'columns are {list(_r.columns)}'\nassert _r['month'].tolist() == ['2024-01','2024-02'], f\"months are {_r['month'].tolist()}\"\nassert [int(x) for x in _r['mau']] == [2,3], f\"mau is {_r['mau'].tolist()}\"\nassert list(_r.index) == [0,1], 'reset the index'"},
        {name:'Months come back sorted', code:"_df = pd.DataFrame({'user_id':[5,6],'date':['2024-03-09','2024-01-02']})\n_r = monthly_active(_df)\nassert _r['month'].tolist() == ['2024-01','2024-03'], f\"months are {_r['month'].tolist()}\""}],
 sol:`import pandas as pd

def monthly_active(df):
    m = df.assign(month=df["date"].str[:7])
    return (m.groupby("month")["user_id"].nunique()
             .reset_index(name="mau")
             .sort_values("month")
             .reset_index(drop=True))
`},
{topic:'python', type:'py', id:'py-pandas-fill', title:'Fill missing values by group', diff:'Medium', pandas:true,
 prompt:'`df` has columns `city` and `temp`, and some `temp` values are missing. Write `fill_by_group(df)` that returns a new DataFrame where each missing `temp` is replaced by the mean `temp` of its city.\n\nDo not modify the input DataFrame.',
 hint:'`df.groupby("city")["temp"].transform("mean")` returns a Series aligned to the original rows.',
 starter:`import pandas as pd
import numpy as np

def fill_by_group(df):
    # your code here
    pass
`,
 tests:[{name:'Fills with the city mean', code:"_d = pd.DataFrame({'city':['A','A','B','B','A'],'temp':[10.0,np.nan,20.0,np.nan,14.0]})\n_o = fill_by_group(_d)\nassert _o['temp'].tolist() == [10.0,12.0,20.0,20.0,14.0], f\"temp is {_o['temp'].tolist()}\""},
        {name:'Leaves the input unchanged', code:"_d = pd.DataFrame({'city':['A','A','B','B','A'],'temp':[10.0,np.nan,20.0,np.nan,14.0]})\nfill_by_group(_d)\nassert _d['temp'].isna().sum() == 2, 'the input DataFrame was modified'"}],
 sol:`import pandas as pd
import numpy as np

def fill_by_group(df):
    out = df.copy()
    out["temp"] = out["temp"].fillna(out.groupby("city")["temp"].transform("mean"))
    return out
`},
// ---------- Probability & stats ----------
{topic:'prob', type:'num', id:'p-dice-seven', title:'Two dice sum to seven', diff:'Easy',
 prompt:'You roll two fair six-sided dice. What is the probability that they sum to 7?', ans:1/6, tol:0.002,
 hint:'Count the outcomes that sum to 7 out of all 36 equally likely outcomes.',
 sol:'Six of the 36 outcomes sum to 7: (1,6), (2,5), (3,4), (4,3), (5,2), (6,1).\n\n6/36 = **1/6 ≈ 0.1667**.'},
{topic:'prob', type:'num', id:'p-at-least-one-six', title:'At least one six', diff:'Easy',
 prompt:'You roll a fair die four times. What is the probability of getting at least one six?', ans:1-(5/6)**4, tol:0.002,
 hint:'"At least one" is easiest through the complement: no sixes at all.',
 sol:'P(no six in 4 rolls) = (5/6)^4 ≈ 0.4823.\n\nP(at least one six) = 1 − 0.4823 = **0.5177**.'},
{topic:'prob', type:'num', id:'p-bayes-test', title:'Positive test, rare disease', diff:'Medium',
 prompt:'A disease affects 1% of people. A test catches 99% of people who have it, and gives a false positive for 5% of people who don\'t. Someone tests positive. What is the probability they have the disease?', ans:0.0099/0.0594, tol:0.003,
 hint:'Bayes: P(D | +) = P(+ | D) P(D) / P(+). Work out P(+) across both groups.',
 sol:'P(+ and sick) = 0.01 × 0.99 = 0.0099.\nP(+ and healthy) = 0.99 × 0.05 = 0.0495.\n\nP(sick | +) = 0.0099 / (0.0099 + 0.0495) = **1/6 ≈ 0.167**. Most positives are false positives because the disease is rare.'},
{topic:'prob', type:'num', id:'p-wait-for-six', title:'Rolls until the first six', diff:'Easy',
 prompt:'You roll a fair die until a six appears. What is the expected number of rolls, including the roll that shows the six?', ans:6, tol:0.01,
 hint:'The number of trials until the first success is geometric.',
 sol:'For a geometric distribution with success probability p, E[N] = 1/p.\n\np = 1/6, so E[N] = **6**.'},
{topic:'prob', type:'num', id:'p-birthday', title:'Shared birthday', diff:'Medium',
 prompt:'There are 23 people in a room. Ignoring leap years and assuming birthdays are uniform over 365 days, what is the probability that at least two share a birthday?', ans:0.5073, tol:0.003,
 hint:'Compute the probability that all 23 birthdays are different, then take the complement.',
 sol:'P(all different) = (365/365)(364/365)…(343/365) ≈ 0.4927.\n\nP(at least one shared) = 1 − 0.4927 ≈ **0.507**.'},
{topic:'prob', type:'num', id:'p-two-heads', title:'Flips until two heads in a row', diff:'Hard',
 prompt:'You flip a fair coin until you get two heads in a row. What is the expected number of flips?', ans:6, tol:0.01,
 hint:'Set up states: E0 from scratch, E1 after one head. Write an equation for each.',
 sol:'E0 = 1 + ½E1 + ½E0 (a tail sends you back to the start).\nE1 = 1 + ½·0 + ½E0 (a head finishes; a tail restarts).\n\nSubstituting: E0 = 1 + ½(1 + ½E0) + ½E0, so ¼E0 = 1.5 and E0 = **6**.'},
{topic:'prob', type:'num', id:'p-standard-error', title:'Standard error of the mean', diff:'Easy',
 prompt:'A sample of 400 users has a mean session length of 12 minutes and a standard deviation of 20 minutes. What is the standard error of the mean, in minutes?', ans:1, tol:0.01,
 hint:'SE = s / √n.',
 sol:'SE = 20 / √400 = 20 / 20 = **1 minute**. A 95% confidence interval is then about 12 ± 1.96.'},
{topic:'prob', type:'num', id:'p-coin-z', title:'Is the coin fair?', diff:'Easy',
 prompt:'A coin lands heads 60 times in 100 flips. Under the hypothesis that it is fair, what is the z-score of this result?', ans:2, tol:0.02,
 hint:'Under H0 the number of heads has mean np and standard deviation √(np(1−p)).',
 sol:'Mean = 100 × 0.5 = 50. SD = √(100 × 0.5 × 0.5) = 5.\n\nz = (60 − 50) / 5 = **2.0**, about p ≈ 0.046 two-sided: borderline at the 5% level.'},
{topic:'prob', type:'num', id:'p-sample-size', title:'Sample size for an A/B test', diff:'Hard',
 prompt:'Your baseline conversion rate is 10%. You want to detect an increase to 12% with a two-sided test at α = 0.05 and 80% power. Roughly how many users do you need **per group**?', ans:3840, tol:250,
 hint:'n ≈ (z₁₋α/₂ + z₁₋β)² × [p₁(1−p₁) + p₂(1−p₂)] / (p₂ − p₁)², with z values 1.96 and 0.84.',
 sol:'(1.96 + 0.84)² ≈ 7.84.\np₁(1−p₁) + p₂(1−p₂) = 0.09 + 0.1056 = 0.1956.\n(p₂ − p₁)² = 0.0004.\n\nn ≈ 7.84 × 0.1956 / 0.0004 ≈ **3,840 per group**. Rule of thumb: halve the effect and you need four times the users.'},
{topic:'prob', type:'num', id:'p-max-uniform', title:'Expected maximum of two uniforms', diff:'Medium',
 prompt:'X and Y are independent and uniform on [0, 1]. What is the expected value of max(X, Y)?', ans:2/3, tol:0.003,
 hint:'P(max ≤ m) = m². Differentiate to get the density, then integrate m × density.',
 sol:'CDF of the max: F(m) = m², so the density is 2m.\n\nE[max] = ∫₀¹ m · 2m dm = **2/3**. In general the max of n uniforms has mean n/(n+1).'},
{topic:'prob', type:'num', id:'p-broken-stick', title:'Broken stick triangle', diff:'Hard',
 prompt:'A stick is broken at two points chosen uniformly at random along its length. What is the probability that the three pieces can form a triangle?', ans:0.25, tol:0.003,
 hint:'The pieces form a triangle exactly when every piece is shorter than half the stick.',
 sol:'Let the break points be X and Y on [0, 1]. A triangle forms when no piece is ≥ ½.\n\nIn the unit square that region is two small triangles with total area **1/4**.'},
{topic:'prob', type:'num', id:'p-poisson-zero', title:'No orders in an hour', diff:'Medium',
 prompt:'Orders arrive as a Poisson process with an average of 3 per hour. What is the probability of zero orders in a given hour?', ans:Math.exp(-3), tol:0.001,
 hint:'P(K = k) = λᵏ e^(−λ) / k!.',
 sol:'P(K = 0) = e^(−3) ≈ **0.0498**.'},
{topic:'prob', type:'num', id:'p-two-aces', title:'Two aces', diff:'Easy',
 prompt:'You draw two cards from a shuffled 52-card deck without replacement. What is the probability that both are aces?', ans:1/221, tol:0.0001,
 hint:'Multiply the probability of an ace on the first draw by the probability of an ace on the second, given the first.',
 sol:'(4/52) × (3/51) = 12/2652 = **1/221 ≈ 0.00452**.'},
{topic:'prob', type:'open', id:'st-explain-pvalue', title:'Explain a p-value to a PM', diff:'Easy',
 prompt:'A product manager asks you: "The test came back with p = 0.03. What does that actually mean?" Explain it without jargon.',
 hint:'Start from "if there were truly no difference…", then say what a p-value is not.',
 points:['Assuming there is no real difference (the null hypothesis), the p-value is the chance of seeing a result at least as extreme as the one observed.','It is not the probability that the null is true, not the chance the result is a fluke, and not the size of the effect.','Small p means the data would be surprising if nothing were going on; compare it to a threshold chosen before the test (usually 0.05).','Pair it with the effect size and confidence interval to judge whether the change matters for the business.','A concrete analogy helps, such as a coin landing heads 9 times out of 10.']},
{topic:'prob', type:'open', id:'st-simpsons-paradox', title:'Simpson\'s paradox', diff:'Medium',
 prompt:'What is Simpson\'s paradox? Give an example from product analytics and say how you would guard against it.',
 hint:'Think of a mix shift between segments with different base rates.',
 points:['A trend that holds within every subgroup reverses or disappears when the groups are combined, because group sizes differ and a confounder drives the mix.','Example: a new version converts better on both mobile and desktop but worse overall, because most of its traffic is mobile, which converts less.','Guard against it by segmenting on key confounders and checking for mix shifts between periods or groups.','Randomised experiments remove the confounding; in observational data, stratify or reweight.','Decide which level of aggregation actually answers the causal question.']},
// ---------- Experiments ----------
{topic:'ab', type:'open', id:'ab-ship-after-3-days', title:'Ship after 3 days?', diff:'Medium',
 prompt:'Your checkout experiment shows +3% conversion with p = 0.04 after 3 days. The PM wants to ship today. What do you say?',
 hint:'Cover validity first (peeking, duration, sample ratio), then size and guardrails, then a recommendation.',
 points:['Was the sample size and duration fixed in advance? Stopping at the first significant result (peeking) inflates the false-positive rate well above 5%.','Three days misses weekly seasonality; run at least a full week, ideally two.','Novelty or primacy effects: early lifts often fade, so check the effect day by day.','Check sample ratio mismatch and that assignment and logging work.','Look at the confidence interval and practical significance, not just p; is the lower bound above zero and the gain worth the cost?','Check guardrail metrics (revenue per user, refunds, latency) and key segments such as new vs returning users and platforms.','Recommend continuing to the planned sample size, or use a sequential testing method if early stopping is a real need.']},
{topic:'ab', type:'open', id:'ab-sample-ratio-mismatch', title:'Sample ratio mismatch', diff:'Medium',
 prompt:'A 50/50 test ends with 50,600 users in control and 49,400 in treatment. Is that a problem? How would you check, and what could cause it?',
 hint:'Run a chi-square goodness-of-fit test against the expected 50,000 / 50,000 split.',
 points:['Chi-square test: χ² = 600²/50,000 + 600²/50,000 = 14.4, p ≈ 0.0001, so this is a real mismatch and not chance.','Results can\'t be trusted until it is explained, because the groups may now differ in who got in.','Causes: bucketing or randomisation bugs, redirects or slower loads dropping users in one arm, uneven bot filtering, logging differences, or a trigger condition that depends on the treatment.','Debug by slicing the ratio by day, platform, browser and country, and comparing assignment logs with exposure logs.','Fix the cause and rerun; don\'t reweight the data and carry on.']},
{topic:'ab', type:'open', id:'ab-marketplace-interference', title:'Testing in a two-sided marketplace', diff:'Hard',
 prompt:'You want to test a new pricing algorithm in a ride-sharing marketplace. Why might a standard user-level A/B test mislead you, and how would you design the experiment instead?',
 hint:'Think about what treatment and control riders share.',
 points:['Interference: treatment and control riders compete for the same drivers, so units are not independent (SUTVA is violated) and the measured lift can be biased, often overstated.','Randomise at a coarser level: by city or region (cluster or geo tests), or with switchback tests that alternate treatment over time windows within a market.','Trade-off: fewer units means less power; run longer, use variance reduction, and analyse geo tests with difference-in-differences or synthetic controls.','Switchback windows must be long enough for carry-over to fade, and the analysis must handle autocorrelation.','Measure both sides: rider conversion and wait times, driver earnings and utilisation, marketplace balance, plus guardrails.']},
{topic:'ab', type:'open', id:'ab-multiple-metrics', title:'Many metrics, one test', diff:'Medium',
 prompt:'Your experiment dashboard tracks 20 metrics. Two are significant at p < 0.05. How do you interpret this?',
 hint:'How many false positives would you expect by chance alone?',
 points:['With 20 independent metrics at α = 0.05, you expect about one false positive; the chance of at least one is 1 − 0.95²⁰ ≈ 64%.','Decide on one primary decision metric plus guardrails before the test; treat the rest as exploratory.','Correct for multiple comparisons: Bonferroni (0.05 / 20 = 0.0025) is strict; Benjamini–Hochberg controls the false discovery rate.','Ask whether the significant metrics plausibly connect to the change and agree with each other.','Confirm surprising findings with a follow-up experiment.']},
{topic:'ab', type:'open', id:'ab-variance-reduction', title:'Get results faster', diff:'Hard',
 prompt:'Your experiments need six weeks to reach adequate power. How could you get reliable results faster without simply accepting more false positives?',
 hint:'Reduce variance, focus on affected users, or change the design.',
 points:['CUPED or regression adjustment using a pre-experiment covariate, such as the same metric in prior weeks; variance shrinks by a factor of (1 − ρ²).','Use more sensitive metrics: cap or winsorise outliers, use binary or ratio metrics, or validated proxy metrics.','Trigger analysis: only analyse users who actually encountered the change.','Stratified randomisation or blocking on key covariates.','Sequential testing designs that allow valid early stopping.','Raise the traffic allocation or test fewer variants at once.']},
// ---------- Product sense ----------
{topic:'product', type:'open', id:'pr-dau-drop', title:'Daily active users fell 10%', diff:'Medium',
 prompt:'Daily active users dropped 10% week over week. Walk through how you would investigate.',
 hint:'Structure it: is it real, is it external, is it us, and where is it concentrated?',
 points:['Clarify the definition of DAU, the timing, and whether the drop was sudden or gradual.','Rule out data issues first: tracking or logging changes, pipeline delays, bot filtering.','External factors: seasonality, holidays, the same week last year, competitor launches, outages, app store changes.','Internal changes: releases, experiments, marketing spend, notification changes.','Segment by platform, app version, country, new vs returning users, acquisition channel and tenure to find where the drop concentrates.','Break DAU into new, retained and resurrected users, and look at the funnel from app open to active.','Form hypotheses, confirm them with data, size the impact and recommend a fix plus monitoring.']},
{topic:'product', type:'open', id:'pr-disappearing-posts', title:'Metrics for a new feature', diff:'Medium',
 prompt:'A social app is launching photo updates that disappear after 24 hours. How would you define success, and which metrics would you track?',
 hint:'Start from the goal of the feature, then choose one headline metric, supporting metrics and guardrails.',
 points:['Start from the goal: more casual sharing between close friends, engagement and retention.','A headline metric, such as the share of daily users who post or view an update each day.','Adoption: share of users who post at least once, daily creators, time to first post.','Engagement: posts per creator, views per post, replies and reactions.','Retention: repeat posting rate and the effect on overall app retention.','Guardrails and cannibalisation: impact on main feed posts, messaging, time spent elsewhere, reports and blocks.','Measure with an A/B test that accounts for network effects, for example clustering by friend groups.']},
{topic:'product', type:'open', id:'pr-delivery-subscription', title:'Launch a subscription?', diff:'Hard',
 prompt:'A food-delivery app is considering a monthly subscription that includes free delivery. How would you decide whether to launch it?',
 hint:'The core trade-off is lost delivery fees against extra orders. Watch out for who self-selects into subscribing.',
 points:['Goals: order frequency, retention and share of wallet, weighed against margin.','Key trade-off: lost delivery-fee revenue against incremental orders; heavy users who already order a lot will subscribe first (cannibalisation and selection bias).','Model the break-even number of extra orders per subscriber and compare subscriber value with similar non-subscribers.','Test design: randomise who is offered the plan and analyse intent-to-treat; consider geo tests for effects on couriers and restaurants.','Metrics: subscription conversion, orders per user, contribution margin per user, churn, courier utilisation, restaurant outcomes.','Long-term view: churn after any free trial, and price-sensitivity tests.']},
{topic:'product', type:'open', id:'pr-north-star', title:'Pick a north-star metric', diff:'Easy',
 prompt:'What north-star metric would you choose for a music streaming app, and why? What could go wrong with it?',
 hint:'A good north star reflects value to users, predicts long-term revenue and is something teams can move.',
 points:['It should reflect value delivered to listeners, track long-term retention and revenue, and be measurable and movable by teams.','Example: weekly listening time per active user, or the number of users who listen on 3 or more days a week.','Pitfalls: time-based metrics can be gamed by autoplay; raw counts can reward low-quality engagement.','Pair it with guardrails: retention, satisfaction signals such as skips and saves, subscription conversion, artist outcomes.','Break it down into input metrics that individual teams own, such as discovery, playlist saves and onboarding.']},
{topic:'product', type:'open', id:'pr-engagement-vs-revenue', title:'Engagement up, revenue down', diff:'Hard',
 prompt:'A change to feed ranking increased engagement by 4% but reduced ad revenue by 2%. Should the company launch it?',
 hint:'Check the results are trustworthy, understand why it happened, then weigh short-term against long-term value.',
 points:['Confirm both effects are statistically significant and stable over time, and how each metric is defined.','Understand the mechanism: fewer ad impressions, lower ad click rate, or a shift in which users engage.','Short term vs long term: does more engagement improve retention and recover revenue later? Use a long-running holdout to find out.','Put both effects in a common currency, such as the long-term revenue value of engagement.','Check segments: is the revenue drop concentrated somewhere fixable, for example by tuning ad load?','Recommend a decision: launch with ad-load adjustments, or iterate, and agree the trade-off with stakeholders.']},
// ---------- Machine learning ----------
{topic:'ml', type:'open', id:'ml-bias-variance', title:'Bias-variance trade-off', diff:'Easy',
 prompt:'Explain the bias-variance trade-off. How do you tell which one is hurting your model, and what do you do about each?',
 hint:'Define both, then use training versus validation error to diagnose.',
 points:['Bias is error from overly simple assumptions (underfitting); variance is sensitivity to the particular training data (overfitting). Expected error = bias² + variance + irreducible noise.','Diagnose with learning curves: high training and validation error means bias; low training error with a big gap to validation error means variance.','Fix bias: richer features, a more flexible model, less regularisation, longer training.','Fix variance: more data, regularisation, a simpler model, bagging or ensembles, early stopping, feature selection.','Use cross-validation to choose model complexity.']},
{topic:'ml', type:'open', id:'ml-fraud-imbalance', title:'Fraud with 0.1% positives', diff:'Medium',
 prompt:'You are building a fraud model where only 0.1% of transactions are fraud. How do you train and evaluate it?',
 hint:'Start with why accuracy fails, then cover training, thresholds and validation.',
 points:['Accuracy is useless: predicting "not fraud" every time scores 99.9%. Use precision, recall, PR-AUC, or recall at a fixed precision.','Handle imbalance with class weights in the loss, or by undersampling the majority or oversampling the minority (only inside the training folds).','Choose the decision threshold from business costs: missed fraud versus wrongly declined customers.','Split by time, not at random, to avoid leakage and to mimic production; fraud patterns drift.','Useful features: transaction velocity, device, merchant, user history. Account for delayed labels.','Monitor in production, retrain regularly, and route uncertain cases to human review.']},
{topic:'ml', type:'open', id:'ml-l1-vs-l2', title:'L1 vs L2 regularisation', diff:'Easy',
 prompt:'What is the difference between L1 and L2 regularisation, and when would you use each?',
 hint:'Compare the penalties, then what each does to the weights.',
 points:['Both add a penalty to the loss to reduce overfitting: L1 adds λΣ|w|, L2 adds λΣw².','L1 pushes some weights exactly to zero, giving sparse models and built-in feature selection; L2 shrinks all weights smoothly.','Geometric intuition: the L1 constraint region is a diamond whose corners lie on the axes.','L2 handles correlated features better by spreading weight; L1 tends to pick one of them. Elastic net combines both.','Bayesian view: L2 corresponds to a Gaussian prior, L1 to a Laplace prior. Scale features before regularising.']},
{topic:'ml', type:'open', id:'ml-precision-or-recall', title:'Precision or recall?', diff:'Easy',
 prompt:'For a spam filter and for a cancer screening test, would you favour precision or recall? Explain the trade-off.',
 hint:'Ask which mistake is more expensive in each case.',
 points:['Precision = TP / (TP + FP); recall = TP / (TP + FN). Moving the decision threshold trades one for the other.','Spam filter: favour precision, because sending a real email to spam (a false positive) is costly.','Cancer screening: favour recall, because missing a cancer (a false negative) is far worse, and follow-up tests weed out false positives.','Set the threshold from the costs of each error; use F1 or Fβ when you need one number, and PR curves to compare models.']},
{topic:'ml', type:'open', id:'ml-forest-vs-boosting', title:'Random forest vs gradient boosting', diff:'Medium',
 prompt:'Compare random forests and gradient boosting. When would you choose each?',
 hint:'Bagging versus boosting: how the trees are built and what kind of error each reduces.',
 points:['Both are tree ensembles. A random forest uses bagging: deep trees trained independently on bootstrap samples with random feature subsets, then averaged, which reduces variance.','Gradient boosting trains shallow trees one after another, each fitting the errors (gradients) of the ensemble so far, which reduces bias.','Boosting is usually more accurate on tabular data when tuned, but is more sensitive to hyperparameters (learning rate, depth, number of trees) and needs early stopping to avoid overfitting.','Random forests are robust with little tuning, train in parallel, and give out-of-bag error estimates.','Common implementations: XGBoost, LightGBM, CatBoost.']},
{topic:'ml', type:'open', id:'ml-data-leakage', title:'Great offline, poor in production', diff:'Medium',
 prompt:'Your churn model has an AUC of 0.98 offline but performs poorly in production. What might have happened?',
 hint:'An AUC that high usually means the model saw something it shouldn\'t have.',
 points:['Target leakage: features that encode the outcome or are only known after it, such as an account-closed date or a cancellation survey.','Temporal leakage: a random split instead of a time-based split, or features computed with future data.','Preprocessing leakage: scaling, imputation, target encoding or oversampling fitted on all the data before splitting.','The same users appearing in both training and test sets.','Training-serving skew: features computed differently in production, or not available at prediction time; data drift since training.','Fix with time-based validation, an audit of when each feature is available, pipelines fitted only on training folds, and monitoring.']}
];

if (typeof module !== 'undefined') module.exports = { SEED, TABLES, SCHEMA_TEXT, TOPICS, TNAME, Q };
