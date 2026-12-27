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
// Case studies run one scenario over several questions in a row, ids case-<scenario>-<part>; each
// part's prompt restates what it needs from earlier parts, so a part can be read on its own.
// Optional on any question: refs, [[title, https URL], ...], shown as further reading beside the
// solution. Every reference is opened and checked before it is added.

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
(7,'control',1),(8,'treatment',1),(9,'control',0),(10,'treatment',1),(11,'control',0),(12,'treatment',0);
CREATE TABLE friend_requests(sender_id INTEGER, receiver_id INTEGER, sent_date TEXT, accepted_date TEXT);
INSERT INTO friend_requests VALUES
(1,2,'2024-03-01','2024-03-01'),(1,3,'2024-03-01','2024-03-02'),(2,3,'2024-03-01',NULL),(4,1,'2024-03-01','2024-03-03'),
(5,6,'2024-03-01',NULL),(7,1,'2024-03-01','2024-03-01'),(2,5,'2024-03-02','2024-03-02'),(1,5,'2024-03-02','2024-03-04'),
(3,7,'2024-03-02',NULL),(8,2,'2024-03-02','2024-03-05'),(9,1,'2024-03-02',NULL),(2,7,'2024-03-03','2024-03-03'),
(3,2,'2024-03-03','2024-03-04'),(6,10,'2024-03-03','2024-03-06'),(10,11,'2024-03-03',NULL),(5,6,'2024-03-03',NULL),
(4,8,'2024-03-04','2024-03-04'),(11,4,'2024-03-04',NULL),(6,5,'2024-03-04','2024-03-05'),(1,7,'2024-03-04','2024-03-04'),
(1,6,'2024-03-04',NULL),(3,9,'2024-03-04','2024-03-07');
CREATE TABLE events(user_id INTEGER, event_time TEXT, event_type TEXT);
INSERT INTO events VALUES
(1,'2024-03-01 09:00:00','view'),(1,'2024-03-01 09:10:00','search'),(1,'2024-03-01 09:25:00','add_to_cart'),
(1,'2024-03-01 09:54:00','purchase'),(1,'2024-03-01 14:00:00','view'),(1,'2024-03-01 14:20:00','view'),
(2,'2024-03-01 10:00:00','search'),(2,'2024-03-01 10:05:00','view'),(2,'2024-03-01 10:40:00','add_to_cart'),
(2,'2024-03-02 08:00:00','purchase'),
(3,'2024-03-02 20:00:00','view'),(3,'2024-03-02 20:15:00','add_to_cart'),(3,'2024-03-04 21:00:00','purchase'),
(4,'2024-03-01 11:00:00','add_to_cart'),(4,'2024-03-01 11:05:00','purchase'),(4,'2024-03-03 16:00:00','view'),
(5,'2024-03-02 12:00:00','view'),(5,'2024-03-02 12:20:00','view'),(5,'2024-03-02 12:45:00','view'),
(5,'2024-03-02 13:10:00','search'),
(6,'2024-03-03 08:50:00','view'),(6,'2024-03-03 09:00:00','purchase'),
(7,'2024-03-01 18:00:00','view'),(7,'2024-03-01 18:10:00','add_to_cart'),(7,'2024-03-01 18:10:00','add_to_cart'),
(7,'2024-03-01 18:30:00','purchase'),(7,'2024-03-04 07:00:00','view'),(7,'2024-03-04 07:45:00','view'),
(8,'2024-03-02 15:00:00','view'),(8,'2024-03-02 15:20:00','add_to_cart'),(8,'2024-03-03 09:00:00','view'),
(8,'2024-03-03 09:10:00','add_to_cart'),(8,'2024-03-03 09:30:00','purchase'),
(9,'2024-03-04 22:50:00','view'),(9,'2024-03-04 23:15:00','add_to_cart'),(9,'2024-03-04 23:40:00','add_to_cart'),
(9,'2024-03-05 00:05:00','view'),
(10,'2024-03-05 10:00:00','search'),(10,'2024-03-05 10:29:00','search'),(10,'2024-03-05 11:00:00','view');
CREATE TABLE products(product_id INTEGER PRIMARY KEY, name TEXT, category TEXT, price REAL);
INSERT INTO products VALUES
(1,'Phone case','Accessories',15.00),(2,'Charging cable','Accessories',10.00),(3,'Screen wipes','Accessories',5.50),
(4,'Earbuds','Audio',60.00),(5,'Speaker','Audio',45.00),(6,'Desk lamp','Home',25.00),(7,'Coffee grinder','Home',50.00),
(8,'Smartwatch','Wearables',150.00),(9,'Fitness band','Wearables',40.00),(10,'Tripod','Accessories',35.00);
CREATE TABLE order_items(order_id INTEGER, product_id INTEGER, quantity INTEGER);
INSERT INTO order_items VALUES
(101,4,1),(101,6,1),(101,1,1),(101,2,2),(102,9,1),(102,1,1),(102,6,1),(103,9,1),(103,3,1),(104,8,1),(104,7,1),
(105,1,1),(105,5,1),(106,8,1),(107,1,2),(108,5,1),(108,7,1),(109,8,1),(109,4,1),(110,1,1),(110,2,1),(110,7,1),
(111,4,1),(112,8,2),(113,1,1),(113,6,1),(114,4,1),(114,2,1),(114,1,1),(115,2,2),(116,5,1),(116,9,1),(116,1,1),
(116,2,1),(116,2,2),(117,1,1),(117,9,1),(118,4,1),(118,9,1),(118,2,1),(119,5,2),(120,5,1),(120,2,2),
(121,5,1),(122,1,1),(122,2,1),(122,5,1);
CREATE TABLE plan_changes(user_id INTEGER, plan TEXT, changed_at TEXT);
INSERT INTO plan_changes VALUES
(1,'free','2024-01-03 10:00:00'),(1,'plus','2024-01-20 09:30:00'),(1,'pro','2024-02-15 18:00:00'),
(2,'free','2024-01-05 12:00:00'),(2,'pro','2024-01-06 08:00:00'),(2,'plus','2024-03-01 07:45:00'),(2,'plus','2024-03-01 07:45:00'),
(3,'free','2024-01-05 15:00:00'),
(4,'free','2024-01-10 09:00:00'),(4,'plus','2024-01-11 09:00:00'),(4,'cancelled','2024-02-11 09:00:00'),
(5,'free','2024-01-12 11:00:00'),(5,'plus','2024-02-01 13:00:00'),(5,'plus','2024-02-01 13:00:00'),(5,'free','2024-03-02 08:00:00'),
(6,'free','2024-01-15 20:00:00'),(6,'pro','2024-03-05 21:00:00'),
(7,'plus','2024-01-20 10:00:00'),(7,'cancelled','2024-02-20 10:00:00'),(7,'plus','2024-03-10 10:00:00'),
(8,'free','2024-02-01 09:00:00'),(8,'plus','2024-02-01 09:30:00'),
(9,'free','2024-02-03 16:00:00'),
(10,'pro','2024-02-07 14:00:00'),(10,'pro','2024-02-07 14:00:00');
CREATE TABLE fd_orders(order_id INTEGER PRIMARY KEY, customer_id INTEGER, city TEXT, placed_at TEXT, subtotal REAL, delivery_fee REAL, status TEXT);
INSERT INTO fd_orders VALUES
(1,201,'Leeds','2024-05-05 19:00:00',40.00,2.50,'completed'),(2,202,'Leeds','2024-05-06 12:10:00',22.00,2.50,'completed'),
(3,203,'Leeds','2024-05-08 19:05:00',30.00,2.50,'completed'),(4,204,'Leeds','2024-05-12 20:40:00',18.00,3.00,'completed'),
(5,205,'Bristol','2024-05-07 18:30:00',25.00,2.00,'completed'),(6,206,'Bristol','2024-05-09 13:00:00',20.00,2.00,'cancelled'),
(7,207,'Bristol','2024-05-10 20:15:00',28.00,3.00,'completed'),(8,208,'Bristol','2024-05-12 21:30:00',24.00,2.00,'completed'),
(9,209,'Glasgow','2024-05-06 18:00:00',16.00,2.50,'completed'),(10,210,'Glasgow','2024-05-11 12:45:00',26.00,2.50,'completed'),
(11,211,'Glasgow','2024-05-12 19:15:00',21.00,2.50,'completed'),(12,202,'Leeds','2024-05-13 12:30:00',24.00,2.50,'completed'),
(13,203,'Leeds','2024-05-15 19:20:00',21.00,3.00,'cancelled'),(14,212,'Leeds','2024-05-17 18:45:00',27.00,2.50,'completed'),
(15,205,'Bristol','2024-05-13 19:00:00',26.00,2.00,'completed'),(16,207,'Bristol','2024-05-14 20:30:00',22.00,3.00,'completed'),
(17,213,'Bristol','2024-05-16 12:15:00',30.00,2.00,'completed'),(18,208,'Bristol','2024-05-18 19:40:00',18.00,2.00,'completed'),
(19,214,'Bristol','2024-05-19 21:50:00',25.00,3.00,'completed'),(20,209,'Glasgow','2024-05-14 13:10:00',20.00,2.50,'completed'),
(21,210,'Glasgow','2024-05-16 19:30:00',24.00,2.50,'completed'),(22,215,'Glasgow','2024-05-18 18:20:00',19.00,2.50,'cancelled'),
(23,211,'Glasgow','2024-05-19 20:05:00',23.00,2.50,'completed'),(24,216,'Glasgow','2024-05-20 12:00:00',22.00,2.50,'completed');
CREATE TABLE fd_refunds(refund_id INTEGER PRIMARY KEY, order_id INTEGER, refunded_at TEXT, amount REAL);
INSERT INTO fd_refunds VALUES
(1,1,'2024-05-06 09:00:00',4.00),(2,3,'2024-05-09 10:00:00',5.00),(3,6,'2024-05-09 14:00:00',22.00),
(4,7,'2024-05-11 09:00:00',3.00),(5,8,'2024-05-13 10:30:00',6.00),(6,8,'2024-05-14 09:00:00',3.00),
(7,15,'2024-05-13 20:10:00',8.00),(8,16,'2024-05-14 21:00:00',5.00),(9,16,'2024-05-15 09:30:00',5.00),
(10,18,'2024-05-18 20:30:00',6.00),(11,19,'2024-05-20 10:00:00',7.00),(12,13,'2024-05-15 20:00:00',24.00),
(13,20,'2024-05-14 15:00:00',3.00);
CREATE TABLE cp_assignments(user_id INTEGER PRIMARY KEY, variant TEXT, assigned_on TEXT);
INSERT INTO cp_assignments VALUES
(301,'control','2024-06-03'),(302,'control','2024-06-03'),(303,'control','2024-06-04'),(304,'control','2024-06-04'),
(305,'control','2024-06-05'),(306,'control','2024-06-05'),(307,'control','2024-06-06'),(308,'control','2024-06-06'),
(309,'control','2024-06-07'),(310,'control','2024-06-07'),
(311,'treatment','2024-06-03'),(312,'treatment','2024-06-03'),(313,'treatment','2024-06-04'),(314,'treatment','2024-06-04'),
(315,'treatment','2024-06-05'),(316,'treatment','2024-06-05'),(317,'treatment','2024-06-06'),(318,'treatment','2024-06-06'),
(319,'treatment','2024-06-07'),(320,'treatment','2024-06-07');
CREATE TABLE cp_posts(post_id INTEGER PRIMARY KEY, user_id INTEGER, posted_at TEXT, post_type TEXT);
INSERT INTO cp_posts VALUES
(1,301,'2024-06-04 18:20:00','solo'),(2,301,'2024-06-08 12:05:00','solo'),(3,302,'2024-06-02 09:30:00','solo'),
(4,303,'2024-06-09 20:45:00','solo'),(5,305,'2024-06-12 08:15:00','solo'),(6,306,'2024-06-07 13:10:00','solo'),
(7,308,'2024-06-13 10:00:00','solo'),(8,309,'2024-06-10 19:30:00','solo'),
(9,311,'2024-06-03 21:00:00','collab'),(10,311,'2024-06-06 17:40:00','solo'),(11,312,'2024-06-05 11:25:00','collab'),
(12,313,'2024-06-11 22:10:00','solo'),(13,314,'2024-06-03 16:00:00','solo'),(14,315,'2024-06-08 09:50:00','collab'),
(15,315,'2024-06-10 18:35:00','collab'),(16,316,'2024-06-12 14:20:00','solo'),(17,317,'2024-06-09 20:00:00','collab'),
(18,319,'2024-06-14 07:45:00','solo'),(19,320,'2024-06-13 21:15:00','collab'),(20,330,'2024-06-05 15:00:00','solo');
CREATE TABLE cp_coauthors(post_id INTEGER, user_id INTEGER, status TEXT);
INSERT INTO cp_coauthors VALUES
(9,303,'accepted'),(9,312,'accepted'),(11,306,'declined'),(11,311,'accepted'),(14,307,'accepted'),
(15,307,'accepted'),(15,316,'pending'),(17,301,'accepted'),(17,330,'accepted'),(19,309,'pending'),(19,318,'accepted');
CREATE TABLE mt_trials(user_id INTEGER PRIMARY KEY, arm TEXT, trial_start TEXT);
INSERT INTO mt_trials VALUES
(401,'7_day','2024-03-04'),(402,'7_day','2024-03-10'),(403,'7_day','2024-03-18'),(404,'7_day','2024-03-25'),
(405,'7_day','2024-04-02'),(406,'7_day','2024-04-15'),(407,'7_day','2024-04-20'),(408,'7_day','2024-04-28'),
(409,'7_day','2024-05-10'),(410,'7_day','2024-05-25'),(411,'7_day','2024-06-05'),(412,'7_day','2024-06-20'),
(421,'30_day','2024-03-05'),(422,'30_day','2024-03-12'),(423,'30_day','2024-03-20'),(424,'30_day','2024-03-28'),
(425,'30_day','2024-04-05'),(426,'30_day','2024-04-12'),(427,'30_day','2024-04-22'),(428,'30_day','2024-05-01'),
(429,'30_day','2024-05-15'),(430,'30_day','2024-06-02'),(431,'30_day','2024-06-10'),(432,'30_day','2024-06-18');
CREATE TABLE mt_payments(payment_id INTEGER PRIMARY KEY, user_id INTEGER, paid_on TEXT, amount REAL, status TEXT);
INSERT INTO mt_payments VALUES
(1,401,'2024-03-11',10.99,'success'),(2,401,'2024-04-11',10.99,'success'),(3,401,'2024-05-11',10.99,'success'),(4,401,'2024-06-11',10.99,'success'),
(5,403,'2024-03-25',10.99,'failed'),(6,403,'2024-03-27',10.99,'success'),(7,403,'2024-04-27',10.99,'success'),
(8,404,'2024-04-01',10.99,'failed'),(9,405,'2024-04-09',10.99,'success'),(10,405,'2024-05-09',10.99,'success'),
(11,407,'2024-04-27',10.99,'success'),(12,408,'2024-06-28',10.99,'success'),(13,409,'2024-05-17',10.99,'success'),
(14,409,'2024-06-17',10.99,'success'),(15,410,'2024-06-01',10.99,'success'),(16,411,'2024-06-12',10.99,'failed'),
(17,412,'2024-06-27',10.99,'success'),
(18,421,'2024-04-04',10.99,'success'),(19,421,'2024-05-04',10.99,'success'),(20,421,'2024-06-04',10.99,'success'),
(21,422,'2024-04-11',10.99,'success'),(22,423,'2024-04-19',10.99,'failed'),(23,423,'2024-04-21',10.99,'failed'),
(24,424,'2024-04-27',10.99,'success'),(25,424,'2024-05-27',10.99,'success'),(26,425,'2024-05-05',10.99,'failed'),
(27,425,'2024-05-07',10.99,'success'),(28,425,'2024-06-07',10.99,'success'),(29,428,'2024-05-31',10.99,'success'),
(30,429,'2024-06-14',10.99,'success');
CREATE TABLE fx_rates(currency TEXT, usd_rate REAL, effective_from TEXT);
INSERT INTO fx_rates VALUES
('EUR',1.12,'2024-02-01'),('GBP',1.25,'2024-01-20'),('INR',0.012,'2024-01-01'),('EUR',1.10,'2024-01-01'),
('GBP',1.27,'2024-01-01'),('INR',0.0121,'2024-01-25'),('EUR',1.08,'2024-01-15');
CREATE TABLE fx_sales(sale_id INTEGER PRIMARY KEY, sale_date TEXT, amount REAL, currency TEXT);
INSERT INTO fx_sales VALUES
(1,'2024-01-10',100,'EUR'),(2,'2024-01-10',50,'USD'),(3,'2024-01-10',2000,'INR'),(4,'2024-01-15',200,'EUR'),
(5,'2024-01-15',80,'GBP'),(6,'2024-01-20',40,'GBP'),(7,'2024-01-20',120,'EUR'),(8,'2024-01-25',5000,'INR'),
(9,'2024-01-31',75,'EUR'),(10,'2024-01-31',30.5,'USD'),(11,'2024-02-01',75,'EUR'),(12,'2024-02-03',999,'INR'),
(13,'2024-02-03',60,'GBP');`;

const TABLES = [
  ['users', 'user_id, name, country, signup_date, channel', '12 users; channel is organic, paid or referral'],
  ['orders', 'order_id, user_id, order_date, amount, status', '22 orders; status is completed or cancelled'],
  ['logins', 'user_id, login_date', 'one row per user per day they logged in'],
  ['employees', 'emp_id, name, dept, salary, manager_id', 'manager_id is NULL for the top manager'],
  ['ab_test', 'user_id, variant, converted', 'variant is control or treatment; converted is 0 or 1'],
  ['friend_requests', 'sender_id, receiver_id, sent_date, accepted_date', 'one row per request sent; accepted_date is NULL if not accepted; a pair can appear more than once'],
  ['events', 'user_id, event_time, event_type', 'app events; event_time is YYYY-MM-DD HH:MM:SS; event_type is view, search, add_to_cart or purchase'],
  ['products', 'product_id, name, category, price', '10 products; category is Accessories, Audio, Home or Wearables'],
  ['order_items', 'order_id, product_id, quantity', 'lines of each order in orders; quantity × price adds up to the order amount; a product can appear on two lines of one order'],
  ['plan_changes', 'user_id, plan, changed_at', 'log of subscription plan changes; plan is free, plus, pro or cancelled; changed_at is YYYY-MM-DD HH:MM:SS'],
  ['fd_orders', 'order_id, customer_id, city, placed_at, subtotal, delivery_fee, status', 'food-delivery orders (case study); placed_at is YYYY-MM-DD HH:MM:SS; status is completed or cancelled'],
  ['fd_refunds', 'refund_id, order_id, refunded_at, amount', 'refunds on fd_orders; an order can have several partial refunds, often issued days later'],
  ['cp_assignments', 'user_id, variant, assigned_on', 'collaborative-posts experiment (case study); variant is control or treatment'],
  ['cp_posts', 'post_id, user_id, posted_at, post_type', 'photo posts, logged under the creator; posted_at is YYYY-MM-DD HH:MM:SS; post_type is solo or collab'],
  ['cp_coauthors', 'post_id, user_id, status', 'invitations to co-author a collab post; status is accepted, declined or pending; the creator is not listed'],
  ['mt_trials', 'user_id, arm, trial_start', 'free-trial length experiment (case study); arm is 7_day or 30_day'],
  ['mt_payments', 'payment_id, user_id, paid_on, amount, status', 'subscription payment attempts for mt_trials users; status is success or failed; data run to 2024-06-30'],
  ['fx_rates', 'currency, usd_rate, effective_from', 'one row per rate change; usd_rate is US dollars per unit of currency'],
  ['fx_sales', 'sale_id, sale_date, amount, currency', 'sales in their own currency; USD sales have no fx_rates row']
];
const SCHEMA_TEXT = TABLES.map(t => `${t[0]}(${t[1]}) -- ${t[2]}`).join('\n') + '\nDates are TEXT in YYYY-MM-DD format.';

const TOPICS = [['all', 'All'], ['sql', 'SQL'], ['python', 'Python & pandas'], ['prob', 'Probability & stats'], ['ab', 'Experiments & causal inference'], ['product', 'Product sense'], ['ml', 'Machine learning'], ['case', 'Case studies'], ['behavioural', 'Behavioural']];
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
{topic:'sql', type:'sql', id:'sql-friend-acceptance-by-day', title:'Friend-request acceptance rate by day', diff:'Easy',
 prompt:'On a social network, each row of `friend_requests` is one request sent. For each day on which requests were sent, return the share of that day\'s requests that have been accepted (on any later date), as a fraction between 0 and 1 rounded to 2 decimals. Count every row as a request, repeats included.\n\nColumns: `sent_date`, `acceptance_rate`. Sort by sent_date.',
 hint:'Group by `sent_date`; `COUNT(accepted_date)` counts only the non-NULL values.', ord:true,
 note:'Group by the day a request was sent, not the day it was accepted, or late acceptances land in the wrong day\'s rate.',
 sol:`SELECT sent_date,
       ROUND(1.0 * COUNT(accepted_date) / COUNT(*), 2) AS acceptance_rate
FROM friend_requests
GROUP BY sent_date
ORDER BY sent_date;`},
{topic:'sql', type:'sql', id:'sql-share-with-a-friend', title:'Share of users with a friend', diff:'Easy',
 prompt:'Two users are friends when a request between them, in either direction, has been accepted. What percentage of **all** users have at least one friend?\n\nReturn one column, `pct_with_friend`: a percentage rounded to 2 decimals.',
 hint:'Collect every user on either side of an accepted request, then divide by the number of rows in `users`.', ord:false,
 note:'The denominator is every user, not just those who appear in `friend_requests`: users who never sent or received a request still count.',
 sol:`WITH f AS (
  SELECT sender_id AS user_id FROM friend_requests WHERE accepted_date IS NOT NULL
  UNION
  SELECT receiver_id FROM friend_requests WHERE accepted_date IS NOT NULL
)
SELECT ROUND(100.0 * (SELECT COUNT(*) FROM f) / (SELECT COUNT(*) FROM users), 2)
       AS pct_with_friend;`},
{topic:'sql', type:'sql', id:'sql-most-friends', title:'User with the most friends', diff:'Medium',
 prompt:'Two users are friends when a request between them, in either direction, has been accepted. Find the user or users with the most friends. Count each friend once, even if the pair has more than one accepted request, and return everyone tied for the top.\n\nColumns: `user_id`, `friends`. Any order.',
 hint:'Stack both directions of the accepted requests so every user–friend pair appears once, then count per user.', ord:false,
 note:'`UNION ALL` counts a pair twice when both users sent a request that was accepted; `UNION` removes the duplicate. `LIMIT 1` would drop ties.',
 sol:`WITH pairs AS (
  SELECT sender_id AS user_id, receiver_id AS friend_id
  FROM friend_requests WHERE accepted_date IS NOT NULL
  UNION
  SELECT receiver_id, sender_id
  FROM friend_requests WHERE accepted_date IS NOT NULL
), c AS (
  SELECT user_id, COUNT(*) AS friends FROM pairs GROUP BY user_id
)
SELECT user_id, friends
FROM c
WHERE friends = (SELECT MAX(friends) FROM c);`},
{topic:'sql', type:'sql', id:'sql-mutual-friends', title:'Mutual friends of two users', diff:'Medium',
 prompt:'Two users are friends when a request between them, in either direction, has been accepted. Find the mutual friends of users 1 and 2: the users who are friends with both of them.\n\nColumns: `user_id`, `name`, one row per mutual friend. Any order.',
 hint:'Build a two-column list of friendships in both directions, then keep users paired with user 1 and also with user 2.', ord:false,
 note:'Friendship has no direction, so look in both columns, and deduplicate, since repeated requests can list the same pair twice.',
 sol:`WITH f AS (
  SELECT sender_id AS a, receiver_id AS b FROM friend_requests WHERE accepted_date IS NOT NULL
  UNION
  SELECT receiver_id, sender_id FROM friend_requests WHERE accepted_date IS NOT NULL
)
SELECT u.user_id, u.name
FROM users u
WHERE u.user_id IN (SELECT b FROM f WHERE a = 1)
  AND u.user_id IN (SELECT b FROM f WHERE a = 2);`},
{topic:'sql', type:'sql', id:'sql-ordered-funnel', title:'Funnel conversion with steps in order', diff:'Hard',
 prompt:'An online marketplace logs app events in `events`. A user reaches each funnel step only in order:\n\n- **viewed**: has at least one `view`\n- **carted**: has an `add_to_cart` later than their first `view`\n- **purchased**: has a `purchase` later than their first such `add_to_cart`\n\nSo a cart before any view, or a purchase with no qualifying cart before it, does not move a user forward.\n\nReturn one row with columns `viewed`, `carted`, `purchased` (numbers of users), `view_to_cart` (carted ÷ viewed) and `cart_to_purchase` (purchased ÷ carted), the two rates as fractions rounded to 2 decimals.',
 hint:'Find each user\'s first view time, then their first cart after it, then check for a purchase after that cart.', ord:false,
 note:'Counting users who ever did each event ignores order: a user who added to cart before viewing, or bought without a cart, is not a funnel conversion.',
 sol:`WITH v AS (
  SELECT user_id, MIN(event_time) AS t
  FROM events
  WHERE event_type = 'view'
  GROUP BY user_id
), c AS (
  SELECT v.user_id, MIN(e.event_time) AS t
  FROM v
  JOIN events e
    ON e.user_id = v.user_id AND e.event_type = 'add_to_cart' AND e.event_time > v.t
  GROUP BY v.user_id
), p AS (
  SELECT DISTINCT c.user_id
  FROM c
  JOIN events e
    ON e.user_id = c.user_id AND e.event_type = 'purchase' AND e.event_time > c.t
)
SELECT (SELECT COUNT(*) FROM v) AS viewed,
       (SELECT COUNT(*) FROM c) AS carted,
       (SELECT COUNT(*) FROM p) AS purchased,
       ROUND(1.0 * (SELECT COUNT(*) FROM c) / (SELECT COUNT(*) FROM v), 2) AS view_to_cart,
       ROUND(1.0 * (SELECT COUNT(*) FROM p) / (SELECT COUNT(*) FROM c), 2) AS cart_to_purchase;`},
{topic:'sql', type:'sql', id:'sql-sessions', title:'Sessions with a 30-minute timeout', diff:'Hard',
 prompt:'Split each user\'s `events` into sessions. A session starts at a user\'s first event, and a new one starts whenever more than 30 minutes have passed since that user\'s previous event. A session\'s length is the time from its first event to its last, so a session with one event lasts 0 minutes.\n\nFor each user with events, return their number of sessions and their average session length in minutes, rounded to 1 decimal.\n\nColumns: `user_id`, `sessions`, `avg_session_minutes`. Any order.',
 hint:'Use `LAG` to get the gap since the previous event, flag gaps over 30 minutes as session starts, and a running `SUM` of the flags numbers the sessions.', ord:false,
 note:'A running sum of "new session" flags is the standard sessionisation trick, and unlike grouping by date it keeps a session that crosses midnight together.',
 sol:`WITH g AS (
  SELECT user_id, event_time,
         (julianday(event_time)
          - julianday(LAG(event_time) OVER (PARTITION BY user_id ORDER BY event_time))) * 1440 AS gap
  FROM events
), s AS (
  SELECT user_id, event_time,
         SUM(CASE WHEN gap IS NULL OR gap > 30 THEN 1 ELSE 0 END)
           OVER (PARTITION BY user_id ORDER BY event_time ROWS UNBOUNDED PRECEDING) AS session_id
  FROM g
), l AS (
  SELECT user_id, session_id,
         (julianday(MAX(event_time)) - julianday(MIN(event_time))) * 1440 AS minutes
  FROM s
  GROUP BY user_id, session_id
)
SELECT user_id, COUNT(*) AS sessions, ROUND(AVG(minutes), 1) AS avg_session_minutes
FROM l
GROUP BY user_id;`},
{topic:'sql', type:'sql', id:'sql-cart-without-purchase', title:'Carts not followed by a purchase', diff:'Medium',
 prompt:'Find users who had at least one `add_to_cart` event that was **not** followed by a `purchase` from the same user within 24 hours, that is, no purchase later than the cart event and at most 24 hours after it.\n\nColumns: `user_id`. Any order.',
 hint:'For each cart event, use `NOT EXISTS` to look for a purchase by the same user inside the 24-hour window after it.', ord:false,
 note:'Checking whether the user ever purchased is the trap: a purchase two days later does not rescue a cart that was abandoned within the window.',
 sol:`SELECT DISTINCT c.user_id
FROM events c
WHERE c.event_type = 'add_to_cart'
  AND NOT EXISTS (
    SELECT 1
    FROM events p
    WHERE p.user_id = c.user_id
      AND p.event_type = 'purchase'
      AND p.event_time > c.event_time
      AND p.event_time <= datetime(c.event_time, '+1 day')
  );`},
{topic:'sql', type:'sql', id:'sql-median-by-country', title:'Median order value without a median function', diff:'Hard',
 prompt:'Compute the median amount of **completed** orders for each buyer country, without a median function. With an even number of orders, the median is the average of the two middle amounts.\n\nColumns: `country`, `median_amount`. Any order.',
 hint:'Number each country\'s amounts in order with `ROW_NUMBER()`, count them with `COUNT(*) OVER (PARTITION BY …)`, and keep the one or two middle rows.', ord:false,
 note:'Keeping rows where `rn BETWEEN cnt / 2.0 AND cnt / 2.0 + 1` leaves one middle row for an odd count and two for an even count, so their `AVG` is the median either way.',
 sol:`WITH r AS (
  SELECT u.country, o.amount,
         ROW_NUMBER() OVER (PARTITION BY u.country ORDER BY o.amount) AS rn,
         COUNT(*) OVER (PARTITION BY u.country) AS cnt
  FROM orders o
  JOIN users u ON u.user_id = o.user_id
  WHERE o.status = 'completed'
)
SELECT country, AVG(amount) AS median_amount
FROM r
WHERE rn BETWEEN cnt / 2.0 AND cnt / 2.0 + 1
GROUP BY country;`},
{topic:'sql', type:'sql', id:'sql-dau-mau', title:'DAU/MAU stickiness', diff:'Medium',
 prompt:'Stickiness is average DAU divided by MAU. For each month in `logins`, compute:\n\n- **average DAU**: the mean number of users who logged in per day, over **every calendar day** of the month (a day with no logins counts as 0)\n- **MAU**: the number of distinct users who logged in at least once that month\n\nColumns: `month` (text like `2024-01`), `stickiness_pct` (average DAU ÷ MAU as a percentage, rounded to 2 decimals). Sort by month.',
 hint:'With one row per user per day, a month\'s login rows divided by the number of days in that month is its average DAU.', ord:true,
 note:'Averaging DAU over only the days that had logins overstates stickiness; agree on which days count before you compute it.',
 sol:`WITH m AS (
  SELECT strftime('%Y-%m', login_date) AS month,
         COUNT(*) AS user_days,
         COUNT(DISTINCT user_id) AS mau
  FROM logins
  GROUP BY 1
)
SELECT month,
       ROUND(100.0 * user_days
             / CAST(strftime('%d', date(month || '-01', '+1 month', '-1 day')) AS INTEGER)
             / mau, 2) AS stickiness_pct
FROM m
ORDER BY month;`},
{topic:'sql', type:'sql', id:'sql-rolling-7-day', title:'7-day rolling average with missing days', diff:'Hard',
 prompt:'For each day from 2024-03-01 to 2024-03-15, compute the 7-day rolling average of daily completed revenue: the mean over that day and the 6 days before it. A day with no completed orders counts as 0 revenue and is still one of the 7 days.\n\nColumns: `day`, `rolling_avg` (rounded to 2 decimals). Sort by day.',
 hint:'Generate every date with a recursive CTE, `LEFT JOIN` daily revenue onto it, then average over `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`.', ord:true,
 note:'A window over only the days that had orders reaches back more than 7 calendar days; a date spine fixes that, and it must start 6 days early so the first windows are full.',
 sol:`WITH RECURSIVE days(day) AS (
  SELECT '2024-02-24'
  UNION ALL
  SELECT date(day, '+1 day') FROM days WHERE day < '2024-03-15'
), rev AS (
  SELECT order_date, SUM(amount) AS revenue
  FROM orders
  WHERE status = 'completed'
  GROUP BY order_date
), r AS (
  SELECT d.day,
         AVG(COALESCE(rev.revenue, 0))
           OVER (ORDER BY d.day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW) AS rolling_avg
  FROM days d
  LEFT JOIN rev ON rev.order_date = d.day
)
SELECT day, ROUND(rolling_avg, 2) AS rolling_avg
FROM r
WHERE day >= '2024-03-01'
ORDER BY day;`},
{topic:'sql', type:'sql', id:'sql-cohort-retention', title:'Monthly cohort retention', diff:'Medium',
 prompt:'Group users into cohorts by signup month. A user is active in a month if they placed at least one **completed** order in it. For each cohort and each month from its signup month to March 2024, return how many of the cohort were active, and that number as a percentage of the cohort\'s size (everyone who signed up that month, buyers or not).\n\nColumns: `cohort_month` (like `2024-01`), `month_number` (0 for the signup month, 1 for the next, and so on), `active_users`, `retention_pct` (rounded to 2 decimals). Sort by cohort_month, then month_number.',
 hint:'Turn each date into `year * 12 + month` so month_number is a subtraction, then count distinct users per cohort and month_number.', ord:true,
 note:'Divide by the full cohort size, not by users who ever ordered, and count distinct users, because one user can order several times in a month.',
 sol:`WITH c AS (
  SELECT user_id, strftime('%Y-%m', signup_date) AS cohort_month,
         strftime('%Y', signup_date) * 12 + strftime('%m', signup_date) AS m0
  FROM users
), a AS (
  SELECT DISTINCT c.cohort_month, c.user_id,
         strftime('%Y', o.order_date) * 12 + strftime('%m', o.order_date) - c.m0 AS month_number
  FROM c
  JOIN orders o ON o.user_id = c.user_id AND o.status = 'completed'
)
SELECT cohort_month, month_number, COUNT(*) AS active_users,
       ROUND(100.0 * COUNT(*)
             / (SELECT COUNT(*) FROM c WHERE c.cohort_month = a.cohort_month), 2) AS retention_pct
FROM a
GROUP BY cohort_month, month_number
ORDER BY cohort_month, month_number;`},
{topic:'sql', type:'sql', id:'sql-new-retained-resurrected', title:'New, retained and resurrected buyers', diff:'Hard',
 prompt:'Call a user active in a month if they placed at least one **completed** order in it. Classify each active user in each month:\n\n- **new**: the month of their first completed order\n- **retained**: they were also active in the previous calendar month\n- **resurrected**: not new, and not active in the previous calendar month\n\nColumns: `month` (like `2024-01`), `new_users`, `retained_users`, `resurrected_users`. One row per month with completed orders. Sort by month.',
 hint:'Reduce to one row per user per active month, then compare each month with the user\'s first active month and with their previous active month from `LAG`.', ord:true,
 note:'Cancelled orders are not activity: a cancelled order in the gap month would wrongly turn a resurrected user into a retained one.',
 sol:`WITH a AS (
  SELECT DISTINCT user_id,
         strftime('%Y-%m', order_date) AS month,
         strftime('%Y', order_date) * 12 + strftime('%m', order_date) AS m
  FROM orders
  WHERE status = 'completed'
), l AS (
  SELECT user_id, month, m,
         MIN(m) OVER (PARTITION BY user_id) AS first_m,
         LAG(m) OVER (PARTITION BY user_id ORDER BY m) AS prev_m
  FROM a
)
SELECT month,
       SUM(CASE WHEN m = first_m THEN 1 ELSE 0 END) AS new_users,
       SUM(CASE WHEN prev_m = m - 1 THEN 1 ELSE 0 END) AS retained_users,
       SUM(CASE WHEN m > first_m AND prev_m < m - 1 THEN 1 ELSE 0 END) AS resurrected_users
FROM l
GROUP BY month
ORDER BY month;`},
{topic:'sql', type:'sql', id:'sql-bought-together', title:'Products bought together', diff:'Medium',
 prompt:'Using `order_items` and `products`, find pairs of different products that appear together in at least 3 **completed** orders. Count an order once per pair, even if a product appears on more than one line of it.\n\nColumns: `product_a`, `product_b` (product names; `product_a` is the one with the smaller `product_id`), `orders`. Any order.',
 hint:'Self-join `order_items` on `order_id` with `a.product_id < b.product_id`, then count distinct orders per pair.', ord:false,
 note:'`a.product_id < b.product_id` keeps each pair once and drops self-pairs; `COUNT(DISTINCT order_id)` stops a repeated line from counting an order twice.',
 sol:`SELECT pa.name AS product_a, pb.name AS product_b, COUNT(DISTINCT a.order_id) AS orders
FROM order_items a
JOIN order_items b ON b.order_id = a.order_id AND a.product_id < b.product_id
JOIN orders o ON o.order_id = a.order_id
JOIN products pa ON pa.product_id = a.product_id
JOIN products pb ON pb.product_id = b.product_id
WHERE o.status = 'completed'
GROUP BY a.product_id, b.product_id
HAVING COUNT(DISTINCT a.order_id) >= 3;`},
{topic:'sql', type:'sql', id:'sql-category-pivot', title:'Monthly revenue by category, pivoted', diff:'Easy',
 prompt:'Show revenue from **completed** orders by month, with one column per product category. A line\'s revenue is `quantity × price`.\n\nColumns: `month` (like `2024-01`), `accessories`, `audio`, `home`, `wearables`, each rounded to 2 decimals and 0 when the category had no sales that month. Sort by month.',
 hint:'Join `orders`, `order_items` and `products`, group by month and write one `SUM(CASE WHEN category = … THEN … ELSE 0 END)` per category.', ord:true,
 note:'Leave out `ELSE 0` and a category with no sales in a month comes out NULL instead of 0.',
 sol:`SELECT strftime('%Y-%m', o.order_date) AS month,
       ROUND(SUM(CASE WHEN p.category = 'Accessories' THEN i.quantity * p.price ELSE 0 END), 2) AS accessories,
       ROUND(SUM(CASE WHEN p.category = 'Audio' THEN i.quantity * p.price ELSE 0 END), 2) AS audio,
       ROUND(SUM(CASE WHEN p.category = 'Home' THEN i.quantity * p.price ELSE 0 END), 2) AS home,
       ROUND(SUM(CASE WHEN p.category = 'Wearables' THEN i.quantity * p.price ELSE 0 END), 2) AS wearables
FROM orders o
JOIN order_items i ON i.order_id = o.order_id
JOIN products p ON p.product_id = i.product_id
WHERE o.status = 'completed'
GROUP BY month
ORDER BY month;`},
{topic:'sql', type:'sql', id:'sql-current-plan', title:'Users by current plan', diff:'Easy',
 prompt:'`plan_changes` logs every change to a user\'s subscription plan, and a sync bug wrote some rows twice. A user\'s current plan is the plan on their most recent change. For users with at least one change, count how many are currently on each plan, `cancelled` included.\n\nColumns: `plan`, `users`. Any order.',
 hint:'Keep each user\'s latest row with `ROW_NUMBER()` partitioned by user and ordered by `changed_at` descending, then group by plan.', ord:false,
 note:'Joining back to `MAX(changed_at)` returns both copies of a duplicated latest row; `ROW_NUMBER()` keeps exactly one row per user.',
 sol:`WITH r AS (
  SELECT user_id, plan,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY changed_at DESC) AS rn
  FROM plan_changes
)
SELECT plan, COUNT(*) AS users
FROM r
WHERE rn = 1
GROUP BY plan;`},
{topic:'sql', type:'sql', id:'sql-orders-histogram', title:'Histogram of orders per user', diff:'Easy',
 prompt:'Build a histogram of users by their number of **completed** orders. Users with no completed orders go in the 0 bucket. List only the counts that at least one user has.\n\nColumns: `orders`, `users`. Sort by orders.',
 hint:'Count completed orders per user with a `LEFT JOIN` from `users`, then group by that count.', ord:true,
 note:'Put `status = \'completed\'` in the `ON` clause: in `WHERE` it removes the NULL rows of users without orders, and the 0 bucket disappears.',
 sol:`WITH c AS (
  SELECT u.user_id, COUNT(o.order_id) AS orders
  FROM users u
  LEFT JOIN orders o ON o.user_id = u.user_id AND o.status = 'completed'
  GROUP BY u.user_id
)
SELECT orders, COUNT(*) AS users
FROM c
GROUP BY orders
ORDER BY orders;`},
{topic:'sql', type:'sql', id:'sql-pareto-buyers', title:'Top buyers making half of revenue', diff:'Hard',
 prompt:'Rank buyers by their total **completed** spend, highest first. Return the smallest group of top buyers whose combined spend is at least 50% of all completed revenue.\n\nColumns: `user_id`, `spend`, `cumulative_pct` (the running share of all completed revenue up to and including this buyer, as a percentage rounded to 2 decimals). Sort by spend, highest first.',
 hint:'A running `SUM` over spend in descending order gives the cumulative share; decide whether a buyer is needed by looking at the total before them.', ord:true,
 note:'Filtering on `cumulative_pct <= 50` drops the buyer who takes the total past half; keep a row when the running total before it is still under 50%.',
 sol:`WITH s AS (
  SELECT user_id, SUM(amount) AS spend
  FROM orders
  WHERE status = 'completed'
  GROUP BY user_id
), c AS (
  SELECT user_id, spend,
         SUM(spend) OVER (ORDER BY spend DESC ROWS UNBOUNDED PRECEDING) AS running,
         SUM(spend) OVER () AS total
  FROM s
)
SELECT user_id, spend, ROUND(100.0 * running / total, 2) AS cumulative_pct
FROM c
WHERE running - spend < 0.5 * total
ORDER BY spend DESC;`},
{topic:'sql', type:'sql', id:'sql-first-to-second-order', title:'Days from first to second purchase', diff:'Medium',
 prompt:'For each user with at least two **completed** orders, return the number of days between their first and second completed orders.\n\nColumns: `user_id`, `days_between` (a whole number). Any order.',
 hint:'Number each user\'s completed orders by date, or use `LEAD`, and subtract the dates with `julianday`.', ord:false,
 note:'Drop cancelled orders before numbering: otherwise a cancelled order can become a user\'s first purchase and stretch the gap.',
 sol:`WITH r AS (
  SELECT user_id, order_date,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY order_date) AS rn
  FROM orders
  WHERE status = 'completed'
)
SELECT a.user_id,
       CAST(julianday(b.order_date) - julianday(a.order_date) AS INTEGER) AS days_between
FROM r a
JOIN r b ON b.user_id = a.user_id AND b.rn = 2
WHERE a.rn = 1;`},
{topic:'sql', type:'sql', id:'sql-team-size', title:'Everyone under each manager', diff:'Medium',
 prompt:'For every employee who manages anyone, count everyone in their reporting tree: their direct reports, those people\'s reports, and so on down.\n\nColumns: `name`, `team_size`. Any order.',
 hint:'A recursive CTE that starts from every (manager, direct report) pair and keeps following `manager_id` downwards lists every (manager, report) pair.', ord:false,
 note:'Hierarchies of unknown depth need `WITH RECURSIVE`; a fixed number of self-joins breaks as soon as the organisation gets one level deeper.',
 sol:`WITH RECURSIVE t(manager_id, emp_id) AS (
  SELECT manager_id, emp_id FROM employees WHERE manager_id IS NOT NULL
  UNION ALL
  SELECT t.manager_id, e.emp_id
  FROM t
  JOIN employees e ON e.manager_id = t.emp_id
)
SELECT m.name, COUNT(*) AS team_size
FROM t
JOIN employees m ON m.emp_id = t.manager_id
GROUP BY m.emp_id;`},
{topic:'sql', type:'sql', id:'sql-ab-revenue-lift', title:'Revenue per user and lift by variant', diff:'Medium',
 prompt:'Users in `ab_test` were randomised into control and treatment. A variant\'s revenue per user is its users\' total **completed** order revenue divided by **all** users assigned to it, including those who never ordered.\n\nReturn one row: `control_rpu` and `treatment_rpu` (each rounded to 2 decimals), and `lift_pct`, the relative change of treatment over control as a percentage rounded to 2 decimals, computed from the unrounded values.',
 hint:'Total each assigned user\'s completed revenue with a `LEFT JOIN` from `ab_test`, count no orders as 0, average by variant, then put the variants side by side.', ord:false,
 note:'Dividing by buyers or by orders instead of assigned users changes the metric, and only the assigned-user version keeps the comparison randomised.',
 sol:`WITH u AS (
  SELECT a.user_id, a.variant, COALESCE(SUM(o.amount), 0) AS revenue
  FROM ab_test a
  LEFT JOIN orders o ON o.user_id = a.user_id AND o.status = 'completed'
  GROUP BY a.user_id, a.variant
), v AS (
  SELECT AVG(CASE WHEN variant = 'control' THEN revenue END) AS c,
         AVG(CASE WHEN variant = 'treatment' THEN revenue END) AS t
  FROM u
)
SELECT ROUND(c, 2) AS control_rpu, ROUND(t, 2) AS treatment_rpu,
       ROUND(100.0 * (t - c) / c, 2) AS lift_pct
FROM v;`},
{topic:'sql', type:'sql', id:'sql-fx-daily-usd', title:'Daily sales in US dollars at the rate in effect', diff:'Medium', prompt:'An online marketplace records each sale in the buyer\'s currency in `fx_sales`. Exchange rates live in `fx_rates`: whenever a currency\'s rate changes, a new row is added with the date it takes effect, and that rate applies from `effective_from` (inclusive) until the currency\'s next row. `usd_rate` is the number of US dollars per one unit of the currency. Sales already in `USD` have no rows in `fx_rates`.\n\nFor each `sale_date`, return the total sales converted to US dollars, each sale at the rate in effect on its own date, rounded to 2 decimal places.\n\nColumns: `sale_date`, `total_usd`. Order by `sale_date`.', hint:'For each sale, the rate you want is the one with the latest effective_from that is on or before the sale date; and remember the sales that need no conversion at all.', ord:true, sol:`SELECT s.sale_date,
       ROUND(SUM(s.amount * CASE WHEN s.currency = 'USD' THEN 1 ELSE (
         SELECT r.usd_rate FROM fx_rates r
         WHERE r.currency = s.currency AND r.effective_from <= s.sale_date
         ORDER BY r.effective_from DESC LIMIT 1) END), 2) AS total_usd
FROM fx_sales s
GROUP BY s.sale_date
ORDER BY s.sale_date;`, note:'Common slips: joining on `effective_from <= sale_date` without keeping only the latest matching rate, which counts a sale once per earlier rate; using `<` and missing a rate that starts on the sale date; an inner join that drops the USD sales. Another way is to give each rate an end date with `LEAD(effective_from) OVER (PARTITION BY currency ORDER BY effective_from)` and join on the date range.'},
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
{topic:'python', type:'py', id:'py-precision-recall-at-k', title:'Precision and recall at k', diff:'Easy',
 prompt:'A recommender shows each user a ranked list of items. Write `precision_recall_at_k(recommended, relevant, k)` that returns a tuple `(precision, recall)` for one user.\n\n- `recommended` is a list of distinct item ids, best first.\n- `relevant` is a set of the item ids the user actually engaged with.\n- **Precision@k** is the number of relevant items among the first `k` recommended, divided by `k`. Divide by `k` even when fewer than `k` items were recommended.\n- **Recall@k** is that same count divided by the number of relevant items, or `0.0` when `relevant` is empty.\n\n`k` is at least 1. Do not round.',
 hint:'Slice the first `k` recommendations and count how many of them are in the set.',
 starter:`def precision_recall_at_k(recommended, relevant, k):
    # your code here
    pass
`,
 tests:[{call:'precision_recall_at_k([5, 3, 9, 1, 7], {3, 7, 8}, 3)', exp:'(1/3, 1/3)'},{call:'precision_recall_at_k([5, 3, 9, 1, 7], {3, 7, 8}, 5)', exp:'(0.4, 2/3)'},{call:'precision_recall_at_k([1, 2], {1, 2, 3}, 4)', exp:'(0.5, 2/3)'},{call:'precision_recall_at_k([4], set(), 1)', exp:'(0.0, 0.0)'}],
 sol:`def precision_recall_at_k(recommended, relevant, k):
    hits = sum(1 for item in recommended[:k] if item in relevant)
    precision = hits / k
    recall = hits / len(relevant) if relevant else 0.0
    return (precision, recall)
`},
{topic:'python', type:'py', id:'py-watch-time', title:'Total distinct watch time', diff:'Easy',
 prompt:'A video streaming service records the parts of a video a viewer watched as `(start, end)` pairs of whole seconds, meaning seconds `start` up to but not including `end`, with `start < end`. Viewers rewind and skip, so pairs can overlap, nest or touch, and they arrive in any order.\n\nWrite `watch_time(intervals)` that returns, as an int, the number of distinct seconds of the video the viewer saw. An empty list gives `0`.\n\nTimes can be very large, so do not expand pairs into individual seconds.',
 hint:'Sort by start, then walk through the pairs extending the current merged block, and add its length when the next pair starts after it ends.',
 starter:`def watch_time(intervals):
    # your code here
    pass
`,
 tests:[{call:'watch_time([(0, 10), (5, 15), (20, 25)])', exp:'20'},{call:'watch_time([(30, 40), (0, 10), (10, 20), (12, 18)])', exp:'30'},{call:'watch_time([(0, 100), (10, 20), (50, 60)])', exp:'100'},{call:'watch_time([])', exp:'0'},{call:'watch_time([(0, 10**12), (5, 10**12 + 7), (2, 3)])', exp:'10**12 + 7'}],
 sol:`def watch_time(intervals):
    total = 0
    cur_start = cur_end = None
    for start, end in sorted(intervals):
        if cur_end is None or start > cur_end:
            if cur_end is not None:
                total += cur_end - cur_start
            cur_start, cur_end = start, end
        else:
            cur_end = max(cur_end, end)
    if cur_end is not None:
        total += cur_end - cur_start
    return total
`},
{topic:'python', type:'py', id:'py-welch-t', title:'Welch\'s t statistic', diff:'Medium',
 prompt:'Write `welch_t(a, b)` that compares the means of two samples without assuming equal variances. Return a tuple `(t, df)`:\n\n- `t` is the mean of `a` minus the mean of `b`, divided by the standard error `sqrt(var_a / n_a + var_b / n_b)`, where `var` is the sample variance (divide by n − 1).\n- `df` is the Welch–Satterthwaite degrees of freedom: `(var_a / n_a + var_b / n_b) ** 2` divided by `(var_a / n_a) ** 2 / (n_a - 1) + (var_b / n_b) ** 2 / (n_b - 1)`.\n\nUse only the standard library and do not round. Each sample has at least two values, and at least one sample has non-zero variance.',
 hint:'Compute each sample\'s mean, sample variance and `var / n` first; both outputs are built from the two `var / n` terms.',
 starter:`import math

def welch_t(a, b):
    # your code here
    pass
`,
 tests:[{call:'welch_t([1, 2, 3, 4, 5], [2, 4, 6, 8, 10])', exp:'(-1.8973665961, 5.8823529412)'},{call:'welch_t([10, 12, 14], [4, 6, 8])', exp:'(3.6742346142, 4.0)'},{call:'welch_t([5, 5, 5, 5], [1, 2, 3])', exp:'(5.1961524227, 2.0)'},{call:'welch_t([2.5, 3.1, 4.0, 3.3, 2.9, 3.8], [4.2, 5.0, 3.9, 4.8])', exp:'(-3.5165597127, 7.0206372361)'}],
 sol:`import math

def welch_t(a, b):
    def mean_var(x):
        m = sum(x) / len(x)
        return m, sum((v - m) ** 2 for v in x) / (len(x) - 1)
    ma, va = mean_var(a)
    mb, vb = mean_var(b)
    sa, sb = va / len(a), vb / len(b)
    t = (ma - mb) / math.sqrt(sa + sb)
    df = (sa + sb) ** 2 / (sa ** 2 / (len(a) - 1) + sb ** 2 / (len(b) - 1))
    return (t, df)
`},
{topic:'python', type:'py', id:'py-ndcg-at-k', title:'NDCG at k', diff:'Medium',
 prompt:'A search engine returns a ranked list of results, and raters have graded some items. Write `ndcg_at_k(ranked, relevance, k)`.\n\n- `ranked` is a list of distinct item ids, best first.\n- `relevance` is a dict from item id to a non-negative grade. Items missing from the dict have grade 0.\n- **DCG@k** is the sum over the first `k` positions of `grade / log2(position + 1)`, with positions counted from 1. Use the grade itself as the gain. If `ranked` has fewer than `k` items, the missing positions add nothing.\n- **IDCG@k** is the DCG@k of the best possible ordering: the `k` largest grades in `relevance`, in descending order. Graded items that were not retrieved still count here.\n\nReturn DCG@k divided by IDCG@k as a float, not rounded, or `0.0` when IDCG@k is 0.',
 hint:'Write one helper that turns a list of grades into a DCG, then call it on the retrieved grades and on the sorted grades.',
 starter:`import math

def ndcg_at_k(ranked, relevance, k):
    # your code here
    pass
`,
 tests:[{call:'ndcg_at_k(["a", "b", "c"], {"a": 3, "b": 2, "c": 3}, 3)', exp:'0.9777813616'},{call:'ndcg_at_k(["x", "a", "b"], {"a": 1, "b": 1}, 2)', exp:'0.3868528072'},{call:'ndcg_at_k(["a"], {"a": 1, "z": 2}, 2)', exp:'0.3800937667'},{call:'ndcg_at_k(["b", "a"], {"a": 2, "b": 2}, 5)', exp:'1.0'},{call:'ndcg_at_k(["p", "q"], {"q": 0}, 2)', exp:'0.0'}],
 sol:`import math

def ndcg_at_k(ranked, relevance, k):
    def dcg(grades):
        return sum(g / math.log2(i + 2) for i, g in enumerate(grades[:k]))
    actual = dcg([relevance.get(item, 0) for item in ranked])
    ideal = dcg(sorted(relevance.values(), reverse=True))
    return actual / ideal if ideal > 0 else 0.0
`},
{topic:'python', type:'py', id:'py-running-variance', title:'Running mean and variance in one pass', diff:'Medium',
 prompt:'Values arrive one at a time from a stream too large to keep. Write `running_stats(stream)` that returns a list with one tuple `(mean, variance)` per value: the mean and sample variance (divide by n − 1) of all values seen so far. The variance is `0.0` after the first value, and an empty stream gives `[]`.\n\nRead the values in a single pass and keep only a few running numbers, not the values themselves. Values can be around 10^9, where the shortcut of a running sum and a running sum of squares loses too much precision: results are not rounded and must be within 1e-6.',
 hint:'Keep the count, the mean and the running sum of squared deviations (Welford\'s method), and update all three from each new value\'s distance to the current mean.',
 starter:`def running_stats(stream):
    # your code here
    pass
`,
 tests:[{call:'running_stats([2, 4, 9])', exp:'[(2.0, 0.0), (3.0, 2.0), (5.0, 13.0)]'},{call:'running_stats([1e9 + 4, 1e9 + 7, 1e9 + 13, 1e9 + 16])', exp:'[(1000000004.0, 0.0), (1000000005.5, 4.5), (1000000008.0, 21.0), (1000000010.0, 30.0)]'},{call:'running_stats([])', exp:'[]'},{call:'running_stats([-1, 1, -1, 1])', exp:'[(-1.0, 0.0), (0.0, 2.0), (-1/3, 4/3), (0.0, 4/3)]'}],
 sol:`def running_stats(stream):
    n = 0
    mean = 0.0
    m2 = 0.0
    out = []
    for x in stream:
        n += 1
        delta = x - mean
        mean += delta / n
        m2 += delta * (x - mean)
        out.append((mean, m2 / (n - 1) if n > 1 else 0.0))
    return out
`},
{topic:'python', type:'py', id:'py-sessionise', title:'Split events into sessions', diff:'Medium',
 prompt:'A video streaming service logs events as `(user_id, ts)` tuples, where `user_id` is a string and `ts` is a whole number of seconds. The list is sorted by `ts`, and different users\' events are interleaved.\n\nWrite `sessionise(events, gap)`. An event starts a new session for its user when more than `gap` seconds have passed since that user\'s previous event; a difference of exactly `gap` stays in the same session.\n\nReturn a list of `(user_id, start_ts, end_ts, n_events)` tuples, one per session, sorted by `user_id` and then `start_ts`. An empty list gives `[]`.',
 hint:'Keep a dict from each user to their open session, and close it when that user\'s next event is too far away.',
 starter:`def sessionise(events, gap):
    # your code here
    pass
`,
 tests:[{call:'sessionise([("u1", 0), ("u2", 10), ("u1", 100), ("u1", 2000), ("u2", 2100), ("u1", 2200)], 1800)', exp:'[("u1", 0, 100, 2), ("u1", 2000, 2200, 2), ("u2", 10, 10, 1), ("u2", 2100, 2100, 1)]'},{call:'sessionise([("a", 0), ("a", 30), ("a", 61)], 30)', exp:'[("a", 0, 30, 2), ("a", 61, 61, 1)]'},{call:'sessionise([], 60)', exp:'[]'},{call:'sessionise([("b", 5), ("a", 5), ("b", 5)], 0)', exp:'[("a", 5, 5, 1), ("b", 5, 5, 2)]'}],
 sol:`def sessionise(events, gap):
    open_sessions = {}
    done = []
    for user, ts in events:
        s = open_sessions.get(user)
        if s is not None and ts - s[2] <= gap:
            s[2] = ts
            s[3] += 1
        else:
            if s is not None:
                done.append(tuple(s))
            open_sessions[user] = [user, ts, ts, 1]
    done.extend(tuple(s) for s in open_sessions.values())
    return sorted(done)
`},
{topic:'python', type:'py', id:'py-macro-f1', title:'Macro-F1 for several classes', diff:'Medium',
 prompt:'A content-moderation model sorts posts into several classes. Write `macro_f1(y_true, y_pred)` for two equal-length lists of labels (strings or ints).\n\n- The classes are every label that appears in either list.\n- For each class, treat it as positive and every other class as negative, and compute F1 as `2 * TP / (2 * TP + FP + FN)`. The denominator is never zero for a class that appears.\n- Macro-F1 is the plain average of the per-class F1 scores, so a rare class counts as much as a common one.\n\nReturn a float, not rounded. No libraries.',
 hint:'Count TP, FP and FN per class in one pass with dicts: a wrong prediction is an FP for the predicted class and an FN for the true one.',
 starter:`def macro_f1(y_true, y_pred):
    # your code here
    pass
`,
 tests:[{call:'macro_f1(["cat", "dog", "dog", "bird", "cat"], ["cat", "dog", "cat", "bird", "dog"])', exp:'2/3'},{call:'macro_f1([0, 0, 0, 1], [0, 0, 0, 0])', exp:'3/7'},{call:'macro_f1([1, 1], [1, 2])', exp:'1/3'},{call:'macro_f1(["a", "b"], ["a", "b"])', exp:'1.0'}],
 sol:`from collections import Counter

def macro_f1(y_true, y_pred):
    tp, fp, fn = Counter(), Counter(), Counter()
    for t, p in zip(y_true, y_pred):
        if t == p:
            tp[t] += 1
        else:
            fp[p] += 1
            fn[t] += 1
    classes = set(y_true) | set(y_pred)
    scores = [2 * tp[c] / (2 * tp[c] + fp[c] + fn[c]) for c in classes]
    return sum(scores) / len(scores)
`},
{topic:'python', type:'py', id:'py-permutation-test', title:'Exact permutation test', diff:'Hard',
 prompt:'An experiment on a food-delivery app has tiny groups, so you want a p-value without assuming normality. Write `perm_test_pvalue(a, b)` for two lists of numbers.\n\n- The statistic is mean(`a`) − mean(`b`).\n- Pool the values and consider **every** way to choose `len(a)` of the pooled positions as group A, with the rest as group B. Positions are distinct even when values repeat, so there are C(n, len(a)) splits, including the observed one.\n- The two-sided p-value is the fraction of splits whose absolute statistic is at least the observed absolute statistic. So that floating-point noise does not break ties, count a split when its absolute statistic is at least the observed one minus `1e-9`.\n\nReturn a float, not rounded. Both lists are non-empty and together hold at most 14 values.',
 hint:'`itertools.combinations(range(n), len(a))` lists the splits, and the pooled total gives group B\'s sum without a second loop.',
 starter:`from itertools import combinations

def perm_test_pvalue(a, b):
    # your code here
    pass
`,
 tests:[{call:'perm_test_pvalue([3, 4], [1, 2])', exp:'1/3'},{call:'perm_test_pvalue([10, 12, 11], [1, 2, 3, 2])', exp:'1/35'},{call:'perm_test_pvalue([5, 5], [5])', exp:'1.0'},{call:'perm_test_pvalue([0.7, 0.9], [0.6, 0.8, 0.5])', exp:'0.4'},{call:'perm_test_pvalue([7, 9, 8, 6], [5, 6, 4, 7, 5])', exp:'1/18'}],
 sol:`from itertools import combinations

def perm_test_pvalue(a, b):
    pooled = list(a) + list(b)
    n, na = len(pooled), len(a)
    nb = n - na
    total = sum(pooled)
    observed = abs(sum(a) / na - sum(b) / nb)
    hits = splits = 0
    for idx in combinations(range(n), na):
        sa = sum(pooled[i] for i in idx)
        stat = abs(sa / na - (total - sa) / nb)
        splits += 1
        if stat >= observed - 1e-9:
            hits += 1
    return hits / splits
`},
{topic:'python', type:'py', id:'py-pandas-latest-row', title:'Keep the latest row per user', diff:'Easy', pandas:true,
 prompt:'A cloud storage product adds a row to `df` every time a user\'s plan changes. `df` has columns `user_id`, `updated_at` (text, `YYYY-MM-DD HH:MM:SS`) and `plan`. Write `latest_plan(df)` that returns each user\'s most recent row.\n\n- If a user has several rows with the same latest `updated_at`, keep the one that appears last in `df`.\n- Return the same columns in the same order, sorted by `user_id`, with a plain 0..n index.\n- Do not modify the input DataFrame.',
 hint:'Sort by `updated_at` with a stable sort, then `drop_duplicates` on `user_id`, keeping the last row.',
 starter:`import pandas as pd

def latest_plan(df):
    # your code here
    pass
`,
 tests:[{name:'Keeps each user\'s latest row', code:"_df = pd.DataFrame({'user_id':[2,1,2,1,3],'updated_at':['2024-03-01 09:00:00','2024-01-15 12:00:00','2024-02-01 08:30:00','2024-04-02 18:45:00','2024-01-01 00:00:00'],'plan':['pro','free','basic','team','free']})\n_r = latest_plan(_df)\nassert list(_r.columns) == ['user_id','updated_at','plan'], f'columns are {list(_r.columns)}'\n_u = [int(x) for x in _r['user_id']]\nassert _u == [1,2,3], f'user_id is {_u}'\n_p = _r['plan'].tolist()\nassert _p == ['team','pro','free'], f'plan is {_p}'\n_t = _r['updated_at'].tolist()\nassert _t == ['2024-04-02 18:45:00','2024-03-01 09:00:00','2024-01-01 00:00:00'], f'updated_at is {_t}'\nassert list(_r.index) == [0,1,2], 'reset the index'"},
        {name:'A tie goes to the later row', code:"_df = pd.DataFrame({'user_id':[7,7,7],'updated_at':['2024-05-01 10:00:00','2024-05-01 10:00:00','2024-04-30 23:59:59'],'plan':['basic','pro','team']})\n_r = latest_plan(_df)\n_p = _r['plan'].tolist()\nassert _p == ['pro'], f'plan is {_p}, expected the later of the two tied rows'"},
        {name:'Leaves the input unchanged', code:"_df = pd.DataFrame({'user_id':[2,1,2],'updated_at':['2024-03-01 09:00:00','2024-01-15 12:00:00','2024-02-01 08:30:00'],'plan':['pro','free','basic']})\n_c = _df.copy()\nlatest_plan(_df)\nassert _df.equals(_c), 'the input DataFrame was modified'"}],
 sol:`import pandas as pd

def latest_plan(df):
    return (df.sort_values("updated_at", kind="stable")
              .drop_duplicates("user_id", keep="last")
              .sort_values("user_id")
              .reset_index(drop=True))
`},
{topic:'python', type:'py', id:'py-pandas-ctr-segment', title:'Click-through rate by country', diff:'Medium', pandas:true,
 prompt:'A search engine\'s ads team has two DataFrames. `users` has columns `user_id` and `country`. `events` has columns `user_id` and `event`, where `event` is `impression` or `click`.\n\nWrite `ctr_by_country(users, events)` that returns a DataFrame with columns `country`, `impressions`, `clicks` and `ctr` (clicks divided by impressions, not rounded).\n\n- Ignore events whose `user_id` is not in `users`.\n- Include only countries with at least one impression. A country with impressions but no clicks has `clicks` 0 and `ctr` 0.0, even if nobody clicked at all.\n- Sort by `ctr` descending, then `country` ascending, with a plain 0..n index.',
 hint:'Merge to attach the country, count each event type per country with `pd.crosstab`, and make sure both count columns exist before dividing.',
 starter:`import pandas as pd

def ctr_by_country(users, events):
    # your code here
    pass
`,
 tests:[{name:'Two countries, one excluded', code:"_u = pd.DataFrame({'user_id':[1,2,3,4,5],'country':['US','US','IN','IN','BR']})\n_e = pd.DataFrame({'user_id':[1,1,1,2,3,3,4,4,5,9],'event':['impression','impression','click','impression','impression','click','impression','click','click','impression']})\n_r = ctr_by_country(_u, _e)\nassert list(_r.columns) == ['country','impressions','clicks','ctr'], f'columns are {list(_r.columns)}'\n_c = _r['country'].tolist()\nassert _c == ['IN','US'], f'country is {_c}'\n_i = [int(x) for x in _r['impressions']]\nassert _i == [2,3], f'impressions is {_i}'\n_k = [int(x) for x in _r['clicks']]\nassert _k == [2,1], f'clicks is {_k}'\n_t = [float(x) for x in _r['ctr']]\nassert abs(_t[0] - 1.0) < 1e-9 and abs(_t[1] - 1/3) < 1e-9, f'ctr is {_t}'\nassert list(_r.index) == [0,1], 'reset the index'"},
        {name:'No clicks anywhere', code:"_u = pd.DataFrame({'user_id':[1,2],'country':['FR','DE']})\n_e = pd.DataFrame({'user_id':[1,2,2],'event':['impression','impression','impression']})\n_r = ctr_by_country(_u, _e)\n_c = _r['country'].tolist()\nassert _c == ['DE','FR'], f'country is {_c}'\n_i = [int(x) for x in _r['impressions']]\nassert _i == [2,1], f'impressions is {_i}'\n_k = [int(x) for x in _r['clicks']]\nassert _k == [0,0], f'clicks is {_k}'\n_t = [float(x) for x in _r['ctr']]\nassert _t == [0.0,0.0], f'ctr is {_t}'"},
        {name:'Equal rates are sorted by country', code:"_u = pd.DataFrame({'user_id':[1,2,3],'country':['NZ','AU','CA']})\n_e = pd.DataFrame({'user_id':[1,1,1,2,2,2,2,2,2,3,3,3,3,3],'event':['impression','impression','click','impression','impression','impression','impression','click','click','impression','impression','impression','impression','click']})\n_r = ctr_by_country(_u, _e)\n_c = _r['country'].tolist()\nassert _c == ['AU','NZ','CA'], f'country is {_c}'\n_t = [float(x) for x in _r['ctr']]\nassert all(abs(a - b) < 1e-9 for a, b in zip(_t, [0.5,0.5,0.25])) and len(_t) == 3, f'ctr is {_t}'"}],
 sol:`import pandas as pd

def ctr_by_country(users, events):
    m = events.merge(users, on="user_id", how="inner")
    counts = pd.crosstab(m["country"], m["event"])
    counts = counts.reindex(columns=["impression", "click"], fill_value=0)
    out = pd.DataFrame({
        "country": counts.index.to_numpy(),
        "impressions": counts["impression"].to_numpy(),
        "clicks": counts["click"].to_numpy(),
    })
    out = out[out["impressions"] > 0]
    out = out.assign(ctr=out["clicks"] / out["impressions"])
    return out.sort_values(["ctr", "country"], ascending=[False, True]).reset_index(drop=True)
`},
{topic:'python', type:'py', id:'py-pandas-top-n-ties', title:'Top sellers per category with ties', diff:'Medium', pandas:true,
 prompt:'`sales` from an online marketplace has columns `category`, `product` and `revenue`, with one row per sale, so a product can appear many times. Write `top_n_products(sales, n)`.\n\n- Total the revenue per product within each category.\n- Rank products within their category by total revenue, highest first. Tied products share the best rank they cover and the next rank is skipped, so totals 50, 40, 40, 10 get ranks 1, 2, 2, 4.\n- Keep every product whose rank is at most `n`. A tie at the cut-off can return more than `n` products.\n\nReturn columns `category`, `product`, `revenue` (the total) and `rank` (an integer), sorted by `category`, then `rank`, then `product`, with a plain 0..n index.',
 hint:'Group by category and product to get totals, then rank within each category with `rank(method="min", ascending=False)`.',
 starter:`import pandas as pd

def top_n_products(sales, n):
    # your code here
    pass
`,
 tests:[{name:'A tie at the cut-off keeps both products', code:"_s = pd.DataFrame({'category':['books','books','books','books','games','games','games','games','games'],'product':['A','B','C','B','X','Y','Z','Z','W'],'revenue':[10,30,20,5,50,40,30,10,10]})\n_r = top_n_products(_s, 2)\nassert list(_r.columns) == ['category','product','revenue','rank'], f'columns are {list(_r.columns)}'\n_rows = [(c, p, float(v), int(k)) for c, p, v, k in zip(_r['category'], _r['product'], _r['revenue'], _r['rank'])]\nassert _rows == [('books','B',35.0,1),('books','C',20.0,2),('games','X',50.0,1),('games','Y',40.0,2),('games','Z',40.0,2)], f'rows are {_rows}'\nassert list(_r.index) == list(range(5)), 'reset the index'"},
        {name:'A tie for first with n = 1', code:"_s = pd.DataFrame({'category':['a','a','b','b'],'product':['q','p','r','s'],'revenue':[5,5,7,3]})\n_r = top_n_products(_s, 1)\n_rows = [(c, p, float(v), int(k)) for c, p, v, k in zip(_r['category'], _r['product'], _r['revenue'], _r['rank'])]\nassert _rows == [('a','p',5.0,1),('a','q',5.0,1),('b','r',7.0,1)], f'rows are {_rows}'"},
        {name:'The rank after a tie is skipped', code:"_s = pd.DataFrame({'category':['games','games','games','games','games'],'product':['X','Y','Z','Z','W'],'revenue':[50,40,30,10,10]})\n_r = top_n_products(_s, 3)\n_rows = [(c, p, float(v), int(k)) for c, p, v, k in zip(_r['category'], _r['product'], _r['revenue'], _r['rank'])]\nassert _rows == [('games','X',50.0,1),('games','Y',40.0,2),('games','Z',40.0,2)], f'rows are {_rows}, W should have rank 4'"},
        {name:'n larger than a category', code:"_s = pd.DataFrame({'category':['a','a'],'product':['p','q'],'revenue':[1,2]})\n_r = top_n_products(_s, 5)\n_rows = [(c, p, float(v), int(k)) for c, p, v, k in zip(_r['category'], _r['product'], _r['revenue'], _r['rank'])]\nassert _rows == [('a','q',2.0,1),('a','p',1.0,2)], f'rows are {_rows}'"}],
 sol:`import pandas as pd

def top_n_products(sales, n):
    t = sales.groupby(["category", "product"], as_index=False)["revenue"].sum()
    t["rank"] = t.groupby("category")["revenue"].rank(method="min", ascending=False).astype(int)
    t = t[t["rank"] <= n]
    return t.sort_values(["category", "rank", "product"]).reset_index(drop=True)
`},
{topic:'python', type:'py', id:'py-pandas-rolling-7d', title:'7-day rolling revenue with missing days', diff:'Medium', pandas:true,
 prompt:'`orders` from a food-delivery app has columns `date` (text, `YYYY-MM-DD`) and `revenue`. A date can appear on several rows, rows are in any order, and days with no orders have no rows at all.\n\nWrite `rolling_7d(orders)` that returns one row for every calendar day from the earliest date to the latest, with columns:\n\n- `date`: text, `YYYY-MM-DD`\n- `revenue`: that day\'s total, 0 for a day with no orders\n- `rolling_7d`: the total over that day and the 6 calendar days before it. Days before the earliest date count as 0, so the first rows use shorter windows.\n\nSort by date, with a plain 0..n index.',
 hint:'Total per day, `reindex` onto `pd.date_range(...)` with `fill_value=0`, and only then take a rolling sum over 7 rows with `min_periods=1`.',
 starter:`import pandas as pd

def rolling_7d(orders):
    # your code here
    pass
`,
 tests:[{name:'Gaps between days', code:"_o = pd.DataFrame({'date':['2024-03-01','2024-03-02','2024-03-02','2024-03-05','2024-03-09'],'revenue':[10,5,5,20,1]})\n_r = rolling_7d(_o)\nassert list(_r.columns) == ['date','revenue','rolling_7d'], f'columns are {list(_r.columns)}'\n_d = [str(x)[:10] for x in _r['date']]\nassert _d == ['2024-03-0' + str(i) for i in range(1, 10)], f'date is {_d}'\n_v = [float(x) for x in _r['revenue']]\nassert _v == [10,10,0,0,20,0,0,0,1], f'revenue is {_v}'\n_w = [float(x) for x in _r['rolling_7d']]\nassert _w == [10,20,20,20,40,40,40,30,21], f'rolling_7d is {_w}'\nassert list(_r.index) == list(range(9)), 'reset the index'"},
        {name:'Unsorted rows across a leap day', code:"_o = pd.DataFrame({'date':['2024-02-28','2024-02-27','2024-03-01'],'revenue':[3,1,2]})\n_r = rolling_7d(_o)\n_d = [str(x)[:10] for x in _r['date']]\nassert _d == ['2024-02-27','2024-02-28','2024-02-29','2024-03-01'], f'date is {_d}'\n_v = [float(x) for x in _r['revenue']]\nassert _v == [1,3,0,2], f'revenue is {_v}'\n_w = [float(x) for x in _r['rolling_7d']]\nassert _w == [1,4,4,6], f'rolling_7d is {_w}'"},
        {name:'Dates are text', code:"_o = pd.DataFrame({'date':['2024-06-10','2024-06-11'],'revenue':[4.5,1.0]})\n_r = rolling_7d(_o)\n_d = _r['date'].tolist()\nassert _d == ['2024-06-10','2024-06-11'], f'date is {_d}, expected YYYY-MM-DD text'\n_w = [float(x) for x in _r['rolling_7d']]\nassert _w == [4.5,5.5], f'rolling_7d is {_w}'"}],
 sol:`import pandas as pd

def rolling_7d(orders):
    daily = orders.assign(date=pd.to_datetime(orders["date"])).groupby("date")["revenue"].sum()
    days = pd.date_range(daily.index.min(), daily.index.max(), freq="D")
    daily = daily.reindex(days, fill_value=0)
    return pd.DataFrame({
        "date": days.strftime("%Y-%m-%d"),
        "revenue": daily.to_numpy(),
        "rolling_7d": daily.rolling(7, min_periods=1).sum().to_numpy(),
    })
`},
{topic:'python', type:'py', id:'py-pandas-funnel', title:'Ordered funnel conversion', diff:'Hard', pandas:true,
 prompt:'`events` from an online marketplace has columns `user_id`, `event` and `ts` (whole seconds). `steps` is a list of event names that make a funnel, such as `[\'view\', \'cart\', \'purchase\']`. Write `funnel(events, steps)`.\n\nSteps must happen in order:\n\n- A user reaches the first step at the time of their earliest event for it.\n- A user reaches each later step at the time of their earliest event for that step at or after the time they reached the previous step. Without such an event, they stop there.\n- Events whose name is not in `steps` are ignored.\n\nReturn a DataFrame with one row per step, in the order of `steps`, and columns `step`, `users` (how many users reached it) and `conversion` (`users` divided by the previous step\'s `users`; `1.0` for the first step, and `0.0` when the previous step had no users). Do not round, and use a plain 0..n index.',
 hint:'Keep a Series of each user\'s reach time; for each next step, merge it with that step\'s events, keep the events at or after the reach time and take the minimum per user.',
 starter:`import pandas as pd

def funnel(events, steps):
    # your code here
    pass
`,
 tests:[{name:'Out-of-order events do not count', code:"_e = pd.DataFrame({'user_id':[1,1,1,2,2,3,3,3,4,4,4,4,5],'event':['view','cart','purchase','view','purchase','cart','view','purchase','view','view','cart','purchase','search'],'ts':[1,2,3,5,6,1,2,3,1,10,5,4,0]})\n_r = funnel(_e, ['view','cart','purchase'])\nassert list(_r.columns) == ['step','users','conversion'], f'columns are {list(_r.columns)}'\n_s = _r['step'].tolist()\nassert _s == ['view','cart','purchase'], f'step is {_s}'\n_n = [int(x) for x in _r['users']]\nassert _n == [4,2,1], f'users is {_n}'\n_c = [float(x) for x in _r['conversion']]\nassert all(abs(a - b) < 1e-9 for a, b in zip(_c, [1.0,0.5,0.5])), f'conversion is {_c}'\nassert list(_r.index) == [0,1,2], 'reset the index'"},
        {name:'Same time counts, and a later repeat can qualify', code:"_e = pd.DataFrame({'user_id':[1,1,2,3,3,3,4,4],'event':['view','cart','cart','view','cart','cart','view','cart'],'ts':[7,7,3,10,4,12,5,2]})\n_r = funnel(_e, ['view','cart'])\n_n = [int(x) for x in _r['users']]\nassert _n == [3,2], f'users is {_n}'\n_c = [float(x) for x in _r['conversion']]\nassert abs(_c[0] - 1.0) < 1e-9 and abs(_c[1] - 2/3) < 1e-9, f'conversion is {_c}'"},
        {name:'A step nobody reaches', code:"_e = pd.DataFrame({'user_id':[1,1,2],'event':['view','purchase','view'],'ts':[1,2,3]})\n_r = funnel(_e, ['view','cart','purchase'])\n_n = [int(x) for x in _r['users']]\nassert _n == [2,0,0], f'users is {_n}'\n_c = [float(x) for x in _r['conversion']]\nassert _c == [1.0,0.0,0.0], f'conversion is {_c}'"}],
 sol:`import pandas as pd

def funnel(events, steps):
    first = events[events["event"] == steps[0]]
    reach = first.groupby("user_id")["ts"].min()
    rows = [(steps[0], len(reach), 1.0)]
    for step in steps[1:]:
        prev_n = len(reach)
        e = events.loc[events["event"] == step, ["user_id", "ts"]]
        m = e.merge(reach.rename("prev").reset_index(), on="user_id")
        reach = m[m["ts"] >= m["prev"]].groupby("user_id")["ts"].min()
        rows.append((step, len(reach), len(reach) / prev_n if prev_n else 0.0))
    return pd.DataFrame(rows, columns=["step", "users", "conversion"])
`},
{topic:'python', type:'py', id:'py-pandas-cohort-retention', title:'Monthly cohort retention table', diff:'Hard', pandas:true,
 prompt:'A music streaming app has `users` with columns `user_id` and `signup_date`, and `events` with columns `user_id` and `date`. Both dates are text, `YYYY-MM-DD`, and no event is dated before its user\'s signup date. Write `retention_table(users, events)`.\n\n- A user\'s cohort is their signup month, such as `2024-01`.\n- Offset k is the calendar month k months after the cohort month; offset 0 is the signup month itself, and December 2023 to January 2024 is an offset of 1.\n- The value for a cohort and offset is the number of the cohort\'s users with at least one event in that month, divided by the number of users in the cohort, counting users who have no events.\n\nReturn a DataFrame indexed by cohort label (sorted), with one row for every cohort that has users, and one column per offset from 0 up to the largest offset of any event, named by the integer offset. Fill cells with no activity with 0.0 and do not round. Ignore events from users not in `users`; at least one event remains.',
 hint:'Turn each date into a month number (`year * 12 + month`) so an offset is a subtraction, count distinct users per cohort and offset, then unstack, reindex and divide by cohort sizes.',
 starter:`import pandas as pd

def retention_table(users, events):
    # your code here
    pass
`,
 tests:[{name:'Two cohorts', code:"_u = pd.DataFrame({'user_id':[1,2,3,4,5],'signup_date':['2024-01-05','2024-01-20','2024-01-31','2024-02-10','2024-02-15']})\n_e = pd.DataFrame({'user_id':[1,1,1,2,2,3,4,4,4,5],'date':['2024-01-05','2024-02-03','2024-03-01','2024-01-21','2024-01-25','2024-03-15','2024-02-10','2024-03-02','2024-03-30','2024-04-01']})\n_r = retention_table(_u, _e)\n_i = [str(x) for x in _r.index]\nassert _i == ['2024-01','2024-02'], f'index is {_i}'\n_c = [int(x) for x in _r.columns]\nassert _c == [0,1,2], f'columns are {_c}'\n_v = _r.to_numpy(dtype=float).round(6).tolist()\nassert np.allclose(_r.to_numpy(dtype=float), [[2/3,1/3,2/3],[0.5,0.5,0.5]]), f'values are {_v}'"},
        {name:'Year boundary, an inactive cohort and an unknown user', code:"_u = pd.DataFrame({'user_id':[1,2],'signup_date':['2023-12-30','2024-01-02']})\n_e = pd.DataFrame({'user_id':[1,1,99],'date':['2024-01-01','2024-02-10','2024-01-01']})\n_r = retention_table(_u, _e)\n_i = [str(x) for x in _r.index]\nassert _i == ['2023-12','2024-01'], f'index is {_i}'\n_c = [int(x) for x in _r.columns]\nassert _c == [0,1,2], f'columns are {_c}'\n_v = _r.to_numpy(dtype=float).round(6).tolist()\nassert np.allclose(_r.to_numpy(dtype=float), [[0,1,1],[0,0,0]]), f'values are {_v}'"},
        {name:'A month with no activity still gets a column', code:"_u = pd.DataFrame({'user_id':[1,2,3,4],'signup_date':['2024-05-01','2024-05-09','2024-05-20','2024-05-31']})\n_e = pd.DataFrame({'user_id':[1,1],'date':['2024-05-20','2024-07-01']})\n_r = retention_table(_u, _e)\n_c = [int(x) for x in _r.columns]\nassert _c == [0,1,2], f'columns are {_c}'\n_v = _r.to_numpy(dtype=float).round(6).tolist()\nassert np.allclose(_r.to_numpy(dtype=float), [[0.25,0,0.25]]), f'values are {_v}'"}],
 sol:`import pandas as pd

def retention_table(users, events):
    def month_num(s):
        return s.str[:4].astype(int) * 12 + s.str[5:7].astype(int)
    u = users.assign(cohort=users["signup_date"].str[:7])
    e = events.merge(u, on="user_id", how="inner")
    e["offset"] = month_num(e["date"]) - month_num(e["signup_date"])
    active = e.groupby(["cohort", "offset"])["user_id"].nunique().unstack(fill_value=0)
    size = u.groupby("cohort")["user_id"].nunique()
    active = active.reindex(index=size.index, columns=range(int(e["offset"].max()) + 1), fill_value=0)
    return active.div(size, axis=0).astype(float)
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
 points:['Assuming there is no real difference (the null hypothesis), the p-value is the chance of seeing a result at least as extreme as the one observed.','It is not the probability that the null is true, not the chance the result is a fluke, and not the size of the effect.','Small p means the data would be surprising if nothing were going on; compare it to a threshold chosen before the test (usually 0.05).','Pair it with the effect size and confidence interval to judge whether the change matters for the business.','A concrete analogy helps, such as a coin landing heads 9 times out of 10.'],
 refs:[['American Statistical Association, Statement on Statistical Significance and P-Values: the six principles (2016)','https://www.amstat.org/docs/default-source/amstat-documents/p-valuestatement.pdf'],['Greenland, Senn, Rothman, Carlin, Poole, Goodman & Altman, Statistical tests, P values, confidence intervals, and power: a guide to misinterpretations, European Journal of Epidemiology (2016)','https://pmc.ncbi.nlm.nih.gov/articles/PMC4877414/']]},
{topic:'prob', type:'open', id:'st-simpsons-paradox', title:'Simpson\'s paradox', diff:'Medium',
 prompt:'What is Simpson\'s paradox? Give an example from product analytics and say how you would guard against it.',
 hint:'Think of a mix shift between segments with different base rates.',
 points:['A trend that holds within every subgroup reverses or disappears when the groups are combined, because group sizes differ and a confounder drives the mix.','Example: a new version converts better on both mobile and desktop but worse overall, because most of its traffic is mobile, which converts less.','Guard against it by segmenting on key confounders and checking for mix shifts between periods or groups.','Randomised experiments remove the confounding only if the treatment share stays fixed: changing the split during a ramp-up, or using different splits by country or segment, can recreate the paradox, so analyse those periods or segments separately; in observational data, stratify or reweight.','Decide which level of aggregation actually answers the causal question.'],
 refs:[['Sprenger & Weinberger, Simpson\'s Paradox, Stanford Encyclopedia of Philosophy (2021, revised 2026)','https://plato.stanford.edu/entries/paradox-simpson/'],['Crook, Frasca, Kohavi & Longbotham, Seven Pitfalls to Avoid when Running Controlled Experiments on the Web, section 6: Simpson\'s paradox, KDD (2009)','https://exp-platform.com/seven-pitfalls/']]},
{topic:'prob', type:'num', id:'p-badge-collector', title:'Collect all the badges', diff:'Medium',
 prompt:'Each order on a food-delivery app comes with one of 6 collectible badges. Every badge is equally likely, independently of earlier orders. What is the expected number of orders needed to collect all 6 badges?', ans:14.7, tol:0.1,
 hint:'Split the wait into stages: once you hold k badges, how long until a new one turns up?',
 sol:'With k badges in hand, a new one arrives with probability (6 − k)/6, so that stage takes 6/(6 − k) orders on average (geometric).\n\nE = 6/6 + 6/5 + 6/4 + 6/3 + 6/2 + 6/1 = 6 × (1 + 1/2 + 1/3 + 1/4 + 1/5 + 1/6) = 6 × 2.45 = **14.7 orders**.'},
{topic:'prob', type:'num', id:'p-gamblers-ruin', title:'Reach six tokens before going broke', diff:'Hard',
 prompt:'A player starts with 3 tokens. Each round they win one token with probability 0.4 or lose one with probability 0.6, independently of other rounds. They stop as soon as they have 6 tokens or 0 tokens. What is the probability that they reach 6 tokens? Give a probability between 0 and 1.', ans:8/35, tol:0.002,
 hint:'This is gambler\'s ruin: write P(reach 6 from i) in terms of r = P(lose) / P(win).',
 sol:'For a biased walk with r = q/p = 0.6/0.4 = 1.5, P(reach N before 0 from i) = (1 − rⁱ) / (1 − r^N).\n\n(1 − 1.5³) / (1 − 1.5⁶) = (1 − 3.375) / (1 − 11.390625) = 2.375 / 10.390625 = **8/35 ≈ 0.229**.\n\nA fair game would give 3/6 = 0.5; a small edge against you compounds quickly.'},
{topic:'prob', type:'num', id:'p-dice-reroll', title:'Roll again or stop?', diff:'Medium',
 prompt:'You roll a fair six-sided die and score its face value. After seeing a roll you may stop, or throw it away and roll again, up to three rolls in total. Your score is the last roll you make; you cannot go back to an earlier one. If you play to maximise your expected score, what is the expected score?', ans:14/3, tol:0.03,
 hint:'Work backwards from the last roll: keep a roll only if it beats the expected value of rolling on.',
 sol:'One roll left: E₁ = 3.5.\nTwo rolls left: keep 4, 5 or 6 (they beat 3.5), else reroll. E₂ = (4 + 5 + 6)/6 + (3/6) × 3.5 = 2.5 + 1.75 = 4.25.\nThree rolls left: keep 5 or 6 (they beat 4.25), else reroll. E₃ = (5 + 6)/6 + (4/6) × 4.25 = 11/6 + 17/6 = 28/6.\n\nExpected score = **14/3 ≈ 4.667**.'},
{topic:'prob', type:'num', id:'p-three-friends-rain', title:'Three friends say it is raining', diff:'Medium',
 prompt:'Before checking, you believe there is a 25% chance it is raining in a city. You phone three friends there. Each one independently tells the truth with probability 2/3 and lies with probability 1/3. All three say it is raining. What is the probability that it is actually raining? Give a probability between 0 and 1.', ans:8/11, tol:0.005,
 hint:'Use Bayes: compare the chance of three "yes" answers when it is raining with the chance when it is not.',
 sol:'P(three yeses | rain) = (2/3)³ = 8/27.\nP(three yeses | no rain) = (1/3)³ = 1/27.\n\nP(rain | three yeses) = 0.25 × 8/27 / (0.25 × 8/27 + 0.75 × 1/27) = 2 / (2 + 0.75) = **8/11 ≈ 0.727**.'},
{topic:'prob', type:'num', id:'p-monty-five-doors', title:'Game show with five doors', diff:'Medium',
 prompt:'A game show has 5 doors: a car behind one and goats behind the other 4. You pick a door. The host, who knows where the car is, then opens 2 of the other 4 doors, always choosing doors with goats. You switch to one of the 2 remaining unopened doors (not your original pick), chosen at random. What is the probability that you win the car? Give a probability between 0 and 1.', ans:0.4, tol:0.003,
 hint:'The host never opens the car door, so your first pick still wins with probability 1/5; where does the rest go?',
 sol:'Your first pick hides the car with probability 1/5, and the host\'s goat doors don\'t change that.\nSo the car is behind one of the 2 other unopened doors with probability 4/5.\n\nPicking one of those 2 at random: 4/5 × 1/2 = **2/5 = 0.4**. Staying wins only 0.2, so switching doubles your chance.'},
{topic:'prob', type:'num', id:'p-gift-own-name', title:'Drawing your own name', diff:'Easy',
 prompt:'Twelve colleagues run a gift exchange. Their 12 names are shuffled at random and handed out, one name per person, so some people may get their own name. What is the expected number of people who get their own name?', ans:1, tol:0.01,
 hint:'Use an indicator for each person and linearity of expectation; you don\'t need the full distribution.',
 sol:'Let Iₖ = 1 if person k gets their own name. Any one person gets any one name with probability 1/12, so E[Iₖ] = 1/12.\n\nBy linearity, E[total] = 12 × 1/12 = **1**. The answer is 1 for any group size, even though the Iₖ are not independent.'},
{topic:'prob', type:'num', id:'p-distinct-songs', title:'Distinct songs on shuffle', diff:'Medium',
 prompt:'A music streaming app plays 20 songs, each chosen uniformly at random from a 50-song playlist, independently of the others, so repeats can happen. What is the expected number of distinct songs played?', ans:50*(1-(49/50)**20), tol:0.1,
 hint:'Use one indicator per song in the playlist: was it played at least once?',
 sol:'P(a given song is never played) = (49/50)²⁰ ≈ 0.6676.\nSo each song is played at least once with probability 1 − 0.6676 = 0.3324.\n\nBy linearity, E[distinct] = 50 × 0.3324 ≈ **16.62 songs**.'},
{topic:'prob', type:'num', id:'p-binomial-at-least-three', title:'At least three conversions', diff:'Easy',
 prompt:'Ten visitors land on a sign-up page. Each one signs up with probability 0.2, independently. What is the probability that at least 3 of them sign up? Give a probability between 0 and 1.', ans:1-(0.8**10+10*0.2*0.8**9+45*0.2**2*0.8**8), tol:0.002,
 hint:'Take the complement: subtract P(0), P(1) and P(2) from 1, using the binomial formula.',
 sol:'P(0) = 0.8¹⁰ ≈ 0.1074.\nP(1) = 10 × 0.2 × 0.8⁹ ≈ 0.2684.\nP(2) = 45 × 0.2² × 0.8⁸ ≈ 0.3020.\n\nP(at least 3) = 1 − (0.1074 + 0.2684 + 0.3020) = 1 − 0.6778 ≈ **0.322**.'},
{topic:'prob', type:'num', id:'p-margin-of-error', title:'Margin of error for a survey', diff:'Easy',
 prompt:'You survey 1,000 randomly chosen users of a photo-sharing app and 400 say they would use a new editing feature. Using the normal approximation and z = 1.96, what is the margin of error (the half-width) of the 95% confidence interval for the proportion? Give it as a proportion, for example 0.05 rather than 5.', ans:1.96*Math.sqrt(0.4*0.6/1000), tol:0.0003,
 hint:'The standard error of a proportion is √(p̂(1 − p̂)/n); multiply by z.',
 sol:'p̂ = 400/1000 = 0.4.\nSE = √(0.4 × 0.6 / 1000) = √0.00024 ≈ 0.01549.\n\nMargin = 1.96 × 0.01549 ≈ **0.0304**, so the interval is about 40% ± 3 percentage points.'},
{topic:'prob', type:'num', id:'p-memoryless-wait', title:'Still waiting for a driver', diff:'Medium',
 prompt:'On a ride-hailing app, the time until a driver accepts your request follows an exponential distribution with a mean of 4 minutes. You have already waited 3 minutes with no driver. What is the probability that you wait at least 5 more minutes? Give a probability between 0 and 1.', ans:Math.exp(-5/4), tol:0.002,
 hint:'The exponential distribution is memoryless: the time already waited doesn\'t change what is left.',
 sol:'Rate λ = 1/4 per minute, and P(T > t) = e^(−t/4).\n\nP(T > 3 + 5 | T > 3) = P(T > 8) / P(T > 3) = e^(−8/4) / e^(−3/4) = e^(−5/4).\n\n= **0.2865**. The 3 minutes already spent make no difference.'},
{topic:'prob', type:'num', id:'p-poisson-thinning', title:'Purchases from Poisson visits', diff:'Medium',
 prompt:'A shop on an online marketplace receives visits as a Poisson process with an average of 20 visits per hour. Each visit leads to a purchase with probability 0.1, independently of everything else. What is the probability of at least 3 purchases in a given hour? Give a probability between 0 and 1.', ans:1-5*Math.exp(-2), tol:0.002,
 hint:'Keeping each event of a Poisson process independently with probability p gives another Poisson process.',
 sol:'Thinning: purchases form a Poisson process with rate 20 × 0.1 = 2 per hour.\n\nP(K ≤ 2) = e^(−2) × (1 + 2 + 2²/2) = 5e^(−2) ≈ 0.6767.\n\nP(K ≥ 3) = 1 − 0.6767 ≈ **0.323**.'},
{topic:'prob', type:'num', id:'p-markov-to-paid', title:'Will a free user ever pay?', diff:'Hard',
 prompt:'Users of a cloud storage product move between plans once a month:\n\n- From **Free**: stay on Free with probability 0.5, start a Trial with probability 0.2, churn with probability 0.3.\n- From **Trial**: become Paid with probability 0.4, go back to Free with probability 0.3, churn with probability 0.3.\n- **Paid** and **Churned** are permanent.\n\nA user starts on Free. What is the probability that they eventually become Paid? Give a probability between 0 and 1.', ans:2/11, tol:0.0015,
 hint:'Let f and t be the chances of eventually paying from Free and from Trial, and write one equation for each by conditioning on the next month.',
 sol:'f = 0.5f + 0.2t (churn contributes 0).\nt = 0.4 + 0.3f.\n\nThe first gives f = 0.4t. Substituting: f = 0.4(0.4 + 0.3f) = 0.16 + 0.12f, so 0.88f = 0.16.\n\nf = **2/11 ≈ 0.182**.'},
{topic:'prob', type:'num', id:'p-variance-of-difference', title:'Spread of a difference', diff:'Easy',
 prompt:'X and Y are daily sign-up counts (in hundreds) from two channels. X has standard deviation 3, Y has standard deviation 4, and their correlation is 0.5. What is the standard deviation of X − Y, in hundreds?', ans:Math.sqrt(13), tol:0.02,
 hint:'Var(X − Y) = Var(X) + Var(Y) − 2 Cov(X, Y), and Cov = correlation × SD × SD.',
 sol:'Cov(X, Y) = 0.5 × 3 × 4 = 6.\nVar(X − Y) = 9 + 16 − 2 × 6 = 13.\n\nSD = √13 ≈ **3.61**. Positive correlation makes a difference less variable, which is why paired designs help.'},
{topic:'prob', type:'num', id:'p-activity-streaks', title:'Expected number of streaks', diff:'Hard',
 prompt:'A user is active on any given day with probability 0.7, independently across days. Over a 20-day window, a streak is a maximal run of consecutive active days; a single active day between two inactive days (or at an edge of the window) counts as a streak. What is the expected number of streaks in the window?', ans:0.7+19*0.7*0.3, tol:0.03,
 hint:'Count the days on which a streak starts, and use linearity of expectation.',
 sol:'Each streak has exactly one first day.\nDay 1 starts a streak if it is active: probability 0.7.\nDays 2 to 20 start a streak if active and the day before was inactive: 0.7 × 0.3 = 0.21 each.\n\nE = 0.7 + 19 × 0.21 = 0.7 + 3.99 = **4.69 streaks**.'},
{topic:'prob', type:'num', id:'p-all-servers-fail', title:'Until every server has failed', diff:'Hard',
 prompt:'A cluster has 3 servers. Their lifetimes are independent and exponentially distributed with a mean of 6 hours each, and failed servers are not repaired. What is the expected time until all three have failed, in hours?', ans:11, tol:0.06,
 hint:'The minimum of independent exponentials is exponential; after each failure, memorylessness lets you restart the clock.',
 sol:'With 3 running, the first failure is the minimum of 3 exponentials with rate 1/6 each: rate 3/6, mean 2 hours.\nBy memorylessness the 2 survivors are as good as new: next failure has mean 6/2 = 3 hours.\nThe last one then lasts 6 hours on average.\n\nTotal = 2 + 3 + 6 = **11 hours**.'},
{topic:'prob', type:'open', id:'st-confidence-interval-meaning', title:'What a 95% confidence interval means', diff:'Easy',
 prompt:'An experiment reports a 95% confidence interval of [+0.4%, +2.1%] for the lift in average order value. A stakeholder says: "So there is a 95% chance the true lift is between 0.4% and 2.1%." Is that right? Explain what the interval does and doesn\'t tell you.',
 hint:'Ask what the 95% describes: this one interval, or the method that produced it?',
 points:['The 95% describes the procedure: if the experiment were repeated many times, about 95% of intervals built this way would contain the true lift.','In the frequentist view the true lift is fixed, so this particular interval either contains it or not; "95% chance it is in here" is a Bayesian credible-interval statement, roughly true only under a flat prior.','The interval excludes zero, so the result is significant at the 5% level (two-sided); the interval also shows the range of plausible effect sizes, and the lower bound is useful for the business case.','Width reflects precision and shrinks roughly with 1/√n; a wide interval means the size of the effect is uncertain even if its sign is clear.','It is not the range where 95% of individual users\' values fall (that would be a prediction interval).','It assumes valid sampling and model assumptions; it does not account for bias, peeking or multiple comparisons.'],
 refs:[['Greenland, Senn, Rothman, Carlin, Poole, Goodman & Altman, Statistical tests, P values, confidence intervals, and power: a guide to misinterpretations, European Journal of Epidemiology (2016)','https://pmc.ncbi.nlm.nih.gov/articles/PMC4877414/'],['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 13: Inference with mathematical models (section 13.6, interpreting confidence intervals) (2024)','https://openintro-ims.netlify.app/foundations-mathematical']]},
{topic:'prob', type:'open', id:'st-type-errors-power', title:'Type I errors, Type II errors and power', diff:'Easy',
 prompt:'Explain Type I and Type II errors and statistical power in the context of an A/B test. How do they trade off against each other, and what can you do to increase power?',
 hint:'Name each error as a product decision gone wrong, then list the levers in the sample-size formula.',
 points:['Type I error: a false positive, concluding the change works (and shipping it) when it doesn\'t; its rate is α, set by the significance threshold.','Type II error: a false negative, missing a real effect; its rate is β, and power = 1 − β is the probability of detecting an effect of a given size.','At a fixed sample size, lowering α (being stricter) raises β, so you lose power.','Levers for more power: more users or a longer test, a larger minimum detectable effect, lower variance (CUPED, stratification, a less noisy metric), a balanced split, or a one-sided test when only one direction matters (decided before seeing the data).','Choose α and power from the relative costs of shipping a bad change versus missing a good one; 0.05 and 80% are conventions, not laws.','Underpowered tests make null results uninformative and exaggerate significant effects (winner\'s curse); compute power before the test, as "observed power" calculated afterwards from the measured effect adds nothing to the p-value.'],
 refs:[['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 14: Decision Errors (2024)','https://openintro-ims.netlify.app/foundations-errors'],['Gelman & Carlin, Beyond Power Calculations: Assessing Type S (Sign) and Type M (Magnitude) Errors, Perspectives on Psychological Science (2014)','https://sites.stat.columbia.edu/gelman/research/published/retropower_final.pdf'],['Deng, Xu, Kohavi & Walker, Improving the Sensitivity of Online Controlled Experiments by Utilizing Pre-Experiment Data (CUPED), WSDM (2013)','https://exp-platform.com/cuped/']]},
{topic:'prob', type:'open', id:'st-clt-ab-testing', title:'Central limit theorem in A/B tests', diff:'Medium',
 prompt:'What does the central limit theorem say, and why does it matter when you analyse A/B tests on metrics such as conversion rate or revenue per user? When can it let you down?',
 hint:'Separate the distribution of the data from the distribution of the sample mean, then think about tails and dependence.',
 points:['The mean of many independent, identically distributed observations with finite variance is approximately normal, whatever the shape of the underlying distribution, with standard error σ/√n.','It is the sample mean (or the difference in means) that becomes normal, not the raw data, which can be binary or very skewed.','This justifies z-tests, t-tests and normal confidence intervals for conversion rates and average metrics, and the √n in sample-size calculations.','Heavily skewed or heavy-tailed metrics such as revenue need far larger samples before the approximation is good; with infinite variance it fails.','Dependence breaks the usual standard error (it is usually too small): multiple sessions per user, clustered or network effects; analyse at the randomisation unit, use the delta method for ratio metrics or cluster-robust errors.','For small samples or rare events, use exact tests or the bootstrap, or check the approximation by simulation.'],
 refs:[['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 13: Inference with mathematical models (section 13.1, Central Limit Theorem) (2024)','https://openintro-ims.netlify.app/foundations-mathematical'],['Kohavi, Deng, Longbotham & Xu, Seven Rules of Thumb for Web Site Experimenters, rule 7: Have Enough Users, KDD (2014)','https://exp-platform.com/rules-of-thumb/'],['Deng, Knoblich & Lu, Applying the Delta Method in Metric Analytics: A Practical Guide with Novel Ideas, KDD (2018)','https://arxiv.org/abs/1803.06336']]},
{topic:'prob', type:'open', id:'st-bootstrap', title:'When and how to bootstrap', diff:'Medium',
 prompt:'You need a confidence interval for the median session length on a video streaming service, where there is no simple formula for the standard error. Explain the bootstrap: how you would run it, when it works well and when it doesn\'t.',
 hint:'Think "resample the data you have, as if it were the population", then about which unit to resample.',
 points:['Resample the observed data with replacement, n observations at a time, compute the statistic on each resample, and repeat thousands of times; the spread of those values approximates the sampling distribution.','Get a confidence interval from the percentiles (2.5th and 97.5th) or a refined method such as BCa; the standard deviation of the bootstrap values estimates the standard error.','Most useful when there is no closed-form standard error: medians, quantiles, ratio metrics, differences between complex statistics.','Resample the independent unit (users, not sessions or page views); in an A/B test resample each arm separately; use a block bootstrap for time series.','Weak spots: very small samples, extreme statistics such as the maximum, heavy tails driven by a few huge values, and dependent data resampled naively; it cannot fix a biased sample.','At large scale it is compute-heavy; the Poisson bootstrap or the delta method are practical alternatives.'],
 refs:[['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 12: Confidence intervals with bootstrapping (2024)','https://openintro-ims.netlify.app/foundations-bootstrapping'],['Hesterberg, What Teachers Should Know about the Bootstrap: Resampling in the Undergraduate Statistics Curriculum, sections 2.4 and 3.3 (2014)','https://arxiv.org/abs/1411.5279'],['Najmi, An introduction to the Poisson bootstrap, The Unofficial Google Data Science Blog (2015)','https://www.unofficialgoogledatascience.com/2015/08/an-introduction-to-poisson-bootstrap26.html']]},
{topic:'prob', type:'open', id:'st-heavy-tailed-revenue', title:'Testing on heavy-tailed revenue', diff:'Hard',
 prompt:'You are running an experiment on an online marketplace and the primary metric is revenue per user. Most users spend nothing, and a handful spend over a thousand times the median buyer. What problems does this cause, and how would you analyse the test?',
 hint:'Consider what the outliers do to variance and power, then which fixes keep the question you are asking and which change it.',
 points:['Huge variance gives wide confidence intervals and low power; a few big spenders landing in one arm can decide the result, and the central limit theorem kicks in slowly.','The mean is still the business-relevant quantity, so be careful which fixes change the hypothesis being tested.','Winsorise or cap at a high percentile (such as the 99th or 99.9th), chosen before the test; this trades a little bias for a large cut in variance; report capped and uncapped results.','Reduce variance with CUPED using pre-experiment spend, or stratify on past spending.','Decompose revenue per user into conversion rate × revenue per buyer to see where any effect comes from.','Log transforms or rank-based tests (Mann-Whitney) test a different hypothesis (typical user or distribution shift, not mean revenue); say so explicitly; the bootstrap can give intervals for the mean.','Investigate the extreme values: bots, fraud, refunds or logging errors, and check whether the conclusion survives removing the top spenders.'],
 refs:[['Kohavi, Deng, Longbotham & Xu, Seven Rules of Thumb for Web Site Experimenters, rule 7: Have Enough Users, KDD (2014)','https://exp-platform.com/rules-of-thumb/'],['Deng, Xu, Kohavi & Walker, Improving the Sensitivity of Online Controlled Experiments by Utilizing Pre-Experiment Data (CUPED), WSDM (2013)','https://exp-platform.com/cuped/']]},
{topic:'prob', type:'open', id:'st-mle-vs-map', title:'MLE vs MAP for a new seller', diff:'Hard',
 prompt:'Explain maximum likelihood (MLE) and maximum a posteriori (MAP) estimation. A new seller on an online marketplace has 3 positive reviews out of 3. How would each approach estimate the probability that their next review is positive, and which would you use to rank sellers?',
 hint:'Write the likelihood for 3 successes in 3 trials, then see what a Beta prior does to it.',
 points:['MLE picks the parameter that maximises the likelihood of the data; for 3 out of 3 it gives p = 1, which is overconfident with so little data.','MAP maximises the posterior, likelihood × prior; with a Beta(a, b) prior the MAP is (k + a − 1)/(n + a + b − 2), e.g. Beta(2, 2) gives 4/5 = 0.8, and the posterior mean (k + a)/(n + a + b) gives 5/7 ≈ 0.71.','The prior acts like pseudo-counts that shrink small samples towards a typical value; as data grows MAP converges to MLE.','Frequentists treat the parameter as fixed; Bayesians treat it as random. MAP is still a point estimate; full Bayesian inference keeps the whole posterior (credible intervals, posterior mean).','Regularisation is MAP in disguise: L2 corresponds to a Gaussian prior and L1 to a Laplace prior.','For ranking, use a shrunk estimate (Bayesian average, posterior mean or a lower confidence bound such as Wilson) with the prior fitted to all sellers (empirical Bayes), so new sellers with tiny samples don\'t jump to the top.'],
 refs:[['Johnson, Ott & Dogucu, Bayes Rules! An Introduction to Applied Bayesian Modeling, ch. 3: The Beta-Binomial Bayesian Model (2022)','https://www.bayesrulesbook.com/chapter-3'],['Hastie, Tibshirani & Friedman, The Elements of Statistical Learning, 2nd ed., section 3.4: Shrinkage Methods (2009)','https://hastie.su.domains/ElemStatLearn/']]},
{topic:'prob', type:'open', id:'st-regression-assumptions', title:'Linear regression assumptions', diff:'Medium',
 prompt:'You fit an ordinary least squares regression of weekly minutes watched on user features for a video streaming service. What assumptions does linear regression make, how would you check each one, and what would you do if it fails?',
 hint:'Go through linearity, independence, constant variance and normality of the errors, and pair each with a residual plot or test and a fix.',
 points:['Linearity: the expected outcome is linear in the coefficients; check residuals against fitted values and each feature for curves; fix with transformations (log), polynomial or spline terms, or interactions.','Independent errors: check for clustering (repeated rows per user) or autocorrelation over time (residuals against time, Durbin-Watson); fix with clustered standard errors, mixed models or time-series terms.','Constant variance (homoscedasticity): look for a funnel shape in residuals against fitted values, or run a Breusch-Pagan test; fix with heteroscedasticity-robust standard errors, weighted least squares or a log transform of the outcome.','Normal errors matter mainly for inference in small samples: check a Q-Q plot of residuals; with large n the central limit theorem covers the coefficients, otherwise transform or bootstrap.','Exogeneity: errors must be uncorrelated with the features (no omitted confounders or reverse causation), or coefficients are biased; no diagnostic plot proves it, so reason about the data and consider experiments or instruments.','No perfect multicollinearity, and look out for outliers and high-leverage points (Cook\'s distance) that can drive the fit.','Which assumptions matter depends on the goal: violations mostly hurt standard errors and causal readings of coefficients, less so pure prediction.'],
 refs:[['Penn State STAT 501, Regression Methods, Lesson 4: SLR Model Assumptions (2026)','https://online.stat.psu.edu/stat501/Lesson04.html'],['Penn State STAT 501, Regression Methods, Lesson 7: MLR Estimation, Prediction & Model Assumptions (2026)','https://online.stat.psu.edu/stat501/Lesson07.html'],['Penn State STAT 501, Regression Methods, Lesson 12: Multicollinearity & Other Regression Pitfalls (2026)','https://online.stat.psu.edu/stat501/Lesson12.html']]},
{topic:'prob', type:'open', id:'st-multicollinearity', title:'Multicollinearity', diff:'Medium',
 prompt:'On a food-delivery app you regress weekly spend on number of sessions, number of app opens and minutes in the app. The coefficient on sessions comes out negative, which makes no sense, and the standard errors are huge. Explain what is happening, how you would confirm it, and what you would do.',
 hint:'Ask how much independent variation each feature has once the others are known.',
 points:['Multicollinearity: the features are strongly correlated (sessions, app opens and minutes move together), so the model cannot separate their individual effects.','Coefficients become unstable: large standard errors, wide intervals, signs that flip or look wrong, and big changes when a feature or a few rows are added or dropped.','Predictions and overall fit are largely unaffected within the range of the training data; the problem is interpreting individual coefficients (and extrapolating where the correlation breaks).','Detect it with a correlation matrix, variance inflation factors (VIF = 1/(1 − R²) from regressing each feature on the others; above about 5 to 10 is a warning), a large condition number of the feature matrix, or a significant overall F-test with no individually significant features.','Fixes: drop or merge redundant features (for example one engagement index), use domain knowledge to pick one, combine them with PCA, or use ridge regression to stabilise estimates.','If the goal is the effect of one feature, think causally about what to control for rather than adding every correlated metric; if the goal is prediction, it may be fine to leave it alone.'],
 refs:[['Penn State STAT 501, Regression Methods, Lesson 12: Multicollinearity & Other Regression Pitfalls (sections 12.3-12.4, VIF) (2026)','https://online.stat.psu.edu/stat501/Lesson12.html']]},
{topic:'prob', type:'num', id:'p-tips-mean-vs-median', title:'One big tipper', diff:'Easy',
 prompt:'Ten users tried a new tipping feature on a music streaming app last month. They sent these totals, in dollars: 5, 0, 12, 3, 965, 0, 8, 2, 0, 5. By how many dollars does the mean exceed the median?', ans:96, tol:0.01,
 hint:'Sort the values first; with an even count, the median is the average of the two middle values.',
 sol:'Sum = 1,000, so the mean is 1,000 / 10 = 100.\n\nSorted: 0, 0, 0, 2, 3, 5, 5, 8, 12, 965. The middle two are 3 and 5, so the median is 4.\n\nMean − median = 100 − 4 = **96 dollars**.\n\nOne user sent 96.5% of the money. Without them the mean falls to 35 / 9 ≈ 3.89 and the median to 3: the median barely moves, while the mean is mostly a measure of one person.',
 refs:[['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 5: Exploring numerical data (section 5.6, Robust statistics) (2024)','https://openintro-ims.netlify.app/explore-numerical'],['NIST/SEMATECH e-Handbook of Statistical Methods, section 1.3.5.1: Measures of Location','https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm']]},
{topic:'prob', type:'num', id:'p-sample-sd-by-hand', title:'Sample standard deviation by hand', diff:'Easy',
 prompt:'A support team on a cloud storage product logged the number of tickets on six randomly chosen days: 7, 13, 3, 8, 10, 7. Treating these as a sample from a longer period, what is the **sample** standard deviation (dividing by n − 1)?', ans:Math.sqrt(11.2), tol:0.01,
 hint:'Find the mean, sum the squared deviations from it, divide by n − 1 and take the square root.',
 sol:'Mean = 48 / 6 = 8.\n\nDeviations: −1, 5, −5, 0, 2, −1. Squares: 1, 25, 25, 0, 4, 1, summing to 56.\n\nSample variance = 56 / (6 − 1) = 11.2, so the sample SD = √11.2 ≈ **3.35 tickets**.\n\nDividing by n = 6 instead gives the population SD, √(56/6) ≈ 3.06. Use n − 1 when the data are a sample and the mean was estimated from them: deviations from the sample mean are a little smaller than deviations from the true mean, and n − 1 makes the variance unbiased.',
 refs:[['NIST/SEMATECH e-Handbook of Statistical Methods, section 1.3.5.6: Measures of Scale','https://www.itl.nist.gov/div898/handbook/eda/section3/eda356.htm'],['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 5: Exploring numerical data (section 5.4, Variance and standard deviation) (2024)','https://openintro-ims.netlify.app/explore-numerical']]},
{topic:'prob', type:'num', id:'p-iqr-outlier-fence', title:'IQR fence for slow deliveries', diff:'Medium',
 prompt:'A food-delivery app records the delivery times, in minutes, of 12 orders: 24, 18, 33, 12, 70, 21, 29, 15, 33, 37, 18, 26.\n\nUsing the 1.5 × IQR rule, what is the **upper fence**, above which a delivery is flagged as an outlier? (Quartile conventions differ between tools, but for this data every common convention gives the same quartiles.)', ans:55.5, tol:0.05,
 hint:'Sort the data, find the first and third quartiles, then add 1.5 times their difference to the third quartile.',
 sol:'Sorted: 12, 15, 18, 18, 21, 24, 26, 29, 33, 33, 37, 70.\n\nQ1 lies between the 3rd and 4th values under every common convention, and both are 18, so Q1 = 18. Q3 lies between the 9th and 10th values, both 33, so Q3 = 33.\n\nIQR = 33 − 18 = 15.\nUpper fence = 33 + 1.5 × 15 = **55.5 minutes**. (The lower fence is 18 − 22.5 = −4.5.)\n\nOnly the 70-minute order is flagged. With untied data, tools can disagree: Excel and R default to one interpolation rule, other software to another, so state the convention when quartiles matter. A flag is a prompt to investigate, not a reason to delete the row.',
 refs:[['NIST/SEMATECH e-Handbook of Statistical Methods, section 7.1.6: What are outliers in the data?','https://www.itl.nist.gov/div898/handbook/prc/section1/prc16.htm'],['NIST/SEMATECH e-Handbook of Statistical Methods, section 7.2.6.2: Percentiles','https://www.itl.nist.gov/div898/handbook/prc/section2/prc262.htm']]},
{topic:'prob', type:'num', id:'p-sample-size-for-margin', title:'How many users to survey?', diff:'Medium',
 prompt:'A music streaming app wants to estimate the share of users who would pay for a lossless audio tier, to within ±1.5 percentage points at 95% confidence (z = 1.96). A pilot suggests the share is about 20%. Using the normal approximation, what is the smallest number of randomly sampled users that achieves this margin of error?', ans:2732, tol:35,
 hint:'Set z × √(p(1 − p)/n) equal to the margin, solve for n and round in the safe direction.',
 sol:'Margin E = z √(p(1 − p)/n), so n = z² p(1 − p) / E².\n\nn = 1.96² × 0.2 × 0.8 / 0.015² = 3.8416 × 0.16 / 0.000225 ≈ 2,731.8.\n\nRound **up**, since 2,731 would leave the margin just above 1.5 points: **2,732 users**.\n\nWithout a pilot, use the worst case p = 0.5, which gives 4,269. The margin shrinks like 1/√n: halving it to 0.75 points needs four times as many users, about 10,928.',
 refs:[['Penn State STAT 500, Applied Statistics, Lesson 5: Confidence Intervals (section 5.3.3, Sample Size Computation)','https://online.stat.psu.edu/stat500/Lesson05']]},
{topic:'prob', type:'num', id:'p-lognormal-mean-from-median', title:'Mean spend from a log-normal', diff:'Hard',
 prompt:'Weekly spend per paying user on an online marketplace is well described by a log-normal distribution: the natural log of spend is normally distributed with standard deviation 1.5, and the median weekly spend is $20. What is the mean weekly spend per paying user, in dollars?', ans:20*Math.exp(1.125), tol:0.1,
 hint:'If log X is normal with mean μ and standard deviation σ, the median of X is e^μ; the mean has an extra term in σ².',
 sol:'If ln X ~ Normal(μ, σ²), the median of X is e^μ and the mean is e^(μ + σ²/2).\n\nThe median is 20, so e^μ = 20. Then\nmean = 20 × e^(1.5² / 2) = 20 × e^1.125 ≈ 20 × 3.080 = **$61.60**.\n\nThe mean is three times the median, purely because of the right tail. A simulation of 20 million draws gives the same mean, 61.6. Averaging the logs and transforming back recovers the median ($20), not the mean, which is a common mistake when reporting log-scale results.',
 refs:[['NIST/SEMATECH e-Handbook of Statistical Methods, section 1.3.6.6.9: Lognormal Distribution','https://www.itl.nist.gov/div898/handbook/eda/section3/eda3669.htm']]},
{topic:'prob', type:'open', id:'st-rollout-mean-median', title:'Mean and median as a feature rolls out', diff:'Medium',
 prompt:'A video streaming service rolls out a new "watch party" feature in stages: first to 10 users, then 10,000, then 1 million. A dashboard shows the mean and median daily minutes spent in the feature at each stage. How would you expect the mean and the median to behave as the rollout grows, and how should the team read them?',
 hint:'Think about the shape of time-spent data, what each statistic is sensitive to, and who the first users are.',
 points:['With 10 users both numbers are very noisy; one heavy user can move the mean a lot, while the median (here the average of the 5th and 6th values) is less sensitive.','Time spent is usually right-skewed: many light users and a long tail of heavy ones, sometimes inflated by sessions left running. So the mean sits above the median, and that gap is a property of the distribution: it does not close as n grows.','Both settle as the sample grows (the law of large numbers for the mean, and the sample median converges to the population median), with noise shrinking roughly like 1/√n; but with heavy tails the mean converges slowly and stays sensitive to a handful of extreme users, while the median stabilises much faster.','With a right-skewed metric, a small sample\'s mean is more often below the true mean than above it, because the rare huge values have usually not been seen yet; the mean then tends to jump when one arrives.','The stages are not random samples of the same population: the first users are often employees, enthusiasts or one market, and novelty fades, so the numbers can shift for real reasons, not just less noise. Compare like with like, for example by cohort or market.','Report the median and a few percentiles (such as p90 and p99) alongside the mean, check the extreme values for logging problems such as idle sessions, and consider a capped or trimmed mean; keep the plain mean when the goal is total time (mean × users).'],
 refs:[['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 5: Exploring numerical data (sections 5.3, Histograms and shape, and 5.6, Robust statistics) (2024)','https://openintro-ims.netlify.app/explore-numerical'],['NIST/SEMATECH e-Handbook of Statistical Methods, section 1.3.5.1: Measures of Location','https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm'],['Penn State STAT 100, Statistical Concepts and Reasoning, Lesson 8: The Diversity of Samples','https://online.stat.psu.edu/stat100/Lesson08']]},
{topic:'prob', type:'open', id:'st-lln-vs-clt', title:'Law of large numbers vs central limit theorem', diff:'Medium',
 prompt:'On a ride-hailing app, each trip independently gets a 5-star rating with probability 0.8. A driver has just had four trips in a row without 5 stars, and a colleague says: "By the law of large numbers, a run of 5-star trips is now due to bring the average back to 80%."\n\nExplain the difference between the law of large numbers and the central limit theorem, and what is wrong with the colleague\'s reasoning.',
 hint:'One theorem says where the average ends up, the other describes the spread around it; then ask whether independent trials remember the past.',
 points:['Law of large numbers: for independent, identically distributed observations with a finite mean, the sample average converges to the expected value as n grows. It says where the average ends up, not how it is distributed on the way.','Central limit theorem: with finite variance, the sample mean is approximately normal around the true mean with standard deviation σ/√n for large n. It describes the size and shape of the remaining error, which is what confidence intervals and z-tests rely on.','So the LLN says the error goes to zero and the CLT says how fast (like 1/√n) and with what shape; both need their moment conditions, and with very heavy tails convergence is slow (or fails if the mean or variance is infinite).','The colleague is committing the gambler\'s fallacy: the trips are independent, so the next one is still 5-star with probability 0.8 whatever came before. The LLN does not work by compensation.','Past deviations are diluted, not corrected: the expected shortfall against 80% stays at 4 × 0.8 = 3.2 five-star trips however many trips follow, but it becomes a negligible share of a growing total, and the spread of the count around 0.8n grows like √n even as the proportion settles.','When outcomes are not independent (sampling without replacement, a driver having a bad day), the past can carry information. And drivers picked because of a bad run will usually look better next time; that is regression to the mean from selecting on noise, not compensation.'],
 refs:[['Penn State STAT 100, Statistical Concepts and Reasoning, Lesson 8: The Diversity of Samples (section 8.1.1, The Gambler\'s Fallacy, and 8.2, The Normal Approximation)','https://online.stat.psu.edu/stat100/Lesson08'],['Grinstead & Snell, Introduction to Probability, section 8.1: Law of Large Numbers for Discrete Random Variables (LibreTexts edition)','https://stats.libretexts.org/Bookshelves/Probability_Theory/Introductory_Probability_(Grinstead_and_Snell)/08%3A_Law_of_Large_Numbers/8.01%3A_Discrete_Random_Variables']]},
{topic:'prob', type:'open', id:'st-reading-spend-distribution', title:'Reading a skewed spend distribution', diff:'Medium',
 prompt:'You are asked to summarise weekly spend per active user on a food-delivery app. The histogram has a tall spike at zero and a long right tail. Plotted on a log scale, the non-zero spend shows two separate humps. How would you read and summarise this distribution? When would you use a log scale, winsorising or trimming, and what does each cost you?',
 hint:'Describe the shape before choosing a summary, and ask for each transformation what question its result answers.',
 points:['Treat it as a mixture: report the share of users who spent nothing separately from the spend of those who did (did they order, and how much), since one mean or median over both hides the structure.','Two humps on the log scale suggest distinct segments, for example individuals versus households or offices ordering for groups, or different markets; split by the likely segment before summarising, because a single centre describes neither group well.','Right skew puts the mean above the median, so give the median and several percentiles (such as p25, p75, p90 and p99) alongside the mean, and the share of total spend that comes from the top 1% of users.','A log scale suits positive, right-skewed data spread over orders of magnitude, and makes log-normal-like spend look roughly symmetric. Zeros cannot be logged, so handle them separately (log(1 + x) distorts small values). The mean of logs transforms back to a geometric mean, close to the median, not the arithmetic mean.','For the tail, a straight line on a log-log plot is weak evidence of a power law; fit candidate distributions by maximum likelihood and compare them, since log-normal and power-law tails can look alike yet imply very different stability for the mean.','Check extreme values for errors first (test accounts, duplicated orders, currency or logging bugs) and remove only those; genuine big spenders are real and often matter most for revenue.','Winsorising caps extreme values at a percentile while keeping the rows; trimming drops them. Both cut variance but bias the mean downwards and change the quantity being estimated, so choose the threshold in advance, report raw and adjusted figures, and keep the raw mean when total revenue is the question.'],
 refs:[['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 5: Exploring numerical data (sections 5.3, Histograms and shape, 5.6, Robust statistics, and 5.7, Transforming data) (2024)','https://openintro-ims.netlify.app/explore-numerical'],['NIST/SEMATECH e-Handbook of Statistical Methods, section 1.3.5.1: Measures of Location (trimmed and winsorised means)','https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm'],['Clauset, Shalizi & Newman, Power-law distributions in empirical data, SIAM Review (2009)','https://arxiv.org/abs/0706.1062']]},
{topic:'prob', type:'open', id:'st-ecological-correlation', title:'City-level correlation, user-level claim', diff:'Hard',
 prompt:'Across 40 cities, a food-delivery app finds that cities with a higher share of premium members also have higher average orders per user: the correlation between the two city-level figures is 0.8. A product manager wants to say that turning a user into a premium member raises their orders, and to quote 0.8 as the strength of that link for individual users. What is wrong with this, and how would you analyse it properly?',
 hint:'Ask what unit the correlation was computed on, and what else differs between cities.',
 points:['This is an ecological correlation: it is computed on city averages, so it describes cities, not users. Assuming it holds for individuals is the ecological fallacy.','Correlations between group averages can be far stronger than the individual-level correlation, which can be weak, absent or even opposite in sign. In one US survey example, a state-level correlation of 0.52 between share foreign-born and share with high income sat beside an individual-level correlation of about −0.05.','City-level confounders can drive both figures: denser or richer cities with more restaurants and faster delivery see more premium uptake and more ordering. Confounding and aggregation bias, not a user-level effect, may explain the 0.8.','Analyse user-level data and compare premium and non-premium users within the same city (stratify or use city fixed effects), weighting by users rather than treating a small city like a large one.','Even within cities this is still correlational: heavy orderers self-select into premium because it pays off for them (reverse causation). Look at the same users before and after joining with care, or better, randomise a premium trial or discount to estimate the causal effect.','A correlation coefficient is not an effect size: report the difference in orders per user with a confidence interval, and plot the data, since a few cities can drive r.'],
 refs:[['Freedman, Ecological Inference and the Ecological Fallacy, International Encyclopedia of the Social & Behavioral Sciences (2001)','https://www.stat.berkeley.edu/users/census/549.pdf'],['Freedman, The Ecological Fallacy, UC Berkeley Department of Statistics (2002)','https://www.stat.berkeley.edu/~census/ecofall.txt']]},
// ---------- Experiments ----------
{topic:'ab', type:'open', id:'ab-ship-after-3-days', title:'Ship after 3 days?', diff:'Medium',
 prompt:'Your checkout experiment shows +3% conversion with p = 0.04 after 3 days. The PM wants to ship today. What do you say?',
 hint:'Cover validity first (peeking, duration, sample ratio), then size and guardrails, then a recommendation.',
 points:['Was the sample size and duration fixed in advance? Stopping at the first significant result (peeking) can inflate the false-positive rate well above 5%.','Three days misses weekly seasonality; run at least a full week, ideally two.','Novelty effects can make early lifts fade (and primacy effects can hide gains that appear later), so check the effect day by day.','Check sample ratio mismatch and that assignment and logging work.','Look at the confidence interval and practical significance, not just p; is the lower bound above zero and the gain worth the cost?','Check guardrail metrics (revenue per user, refunds, latency) and key segments such as new vs returning users and platforms.','Recommend continuing to the planned sample size, or use a sequential testing method if early stopping is a real need.'],
 refs:[['Dmitriev, Gupta, Kim & Vaz, A Dirty Dozen: Twelve Common Metric Interpretation Pitfalls in Online Controlled Experiments, KDD (2017)','https://exp-platform.com/Documents/2017-08%20KDDMetricInterpretationPitfalls.pdf'],['Johari, Pekelis & Walsh, Always Valid Inference: Bringing Sequential Analysis to A/B Testing (2015, rev. 2019)','https://arxiv.org/abs/1512.04922'],['Kohavi, Deng, Longbotham & Xu, Seven Rules of Thumb for Web Site Experimenters, KDD (2014)','https://exp-platform.com/rules-of-thumb/']]},
{topic:'ab', type:'open', id:'ab-sample-ratio-mismatch', title:'Sample ratio mismatch', diff:'Medium',
 prompt:'A 50/50 test ends with 50,600 users in control and 49,400 in treatment. Is that a problem? How would you check, and what could cause it?',
 hint:'Run a chi-square goodness-of-fit test against the expected 50,000 / 50,000 split.',
 points:['Chi-square test: χ² = 600²/50,000 + 600²/50,000 = 14.4, p ≈ 0.00015, so this is a real mismatch and not chance.','Results can\'t be trusted until it is explained, because the groups may now differ in who got in.','Causes: bucketing or randomisation bugs, redirects or slower loads dropping users in one arm, uneven bot filtering, logging differences, or a trigger condition that depends on the treatment.','Debug by slicing the ratio by day, platform, browser and country, and comparing assignment logs with exposure logs.','Fix the cause and usually rerun. Results can sometimes be recovered without a rerun, when the cause is in data processing (a bad join or filter) or confined to a segment that can be excluded, but don\'t just reweight the data and carry on.'],
 refs:[['Fabijan et al., Diagnosing Sample Ratio Mismatch in Online Controlled Experiments: A Taxonomy and Rules of Thumb for Practitioners, KDD (2019)','https://exp-platform.com/Documents/2019_KDDFabijanGupchupFuptaOmhoverVermeerDmitriev.pdf'],['Microsoft Experimentation Platform, Diagnosing Sample Ratio Mismatch in A/B Testing (2020)','https://www.microsoft.com/en-us/research/articles/diagnosing-sample-ratio-mismatch-in-a-b-testing/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 21: Sample Ratio Mismatch and Other Trust-Related Guardrail Metrics (2020)','https://experimentguide.com/']]},
{topic:'ab', type:'open', id:'ab-marketplace-interference', title:'Testing in a two-sided marketplace', diff:'Hard',
 prompt:'You want to test a new pricing algorithm in a ride-sharing marketplace. Why might a standard user-level A/B test mislead you, and how would you design the experiment instead?',
 hint:'Think about what treatment and control riders share.',
 points:['Interference: treatment and control riders compete for the same drivers, so units are not independent (SUTVA is violated) and the measured lift can be biased, often overstated.','Randomise at a coarser level: by city or region (cluster or geo tests), or with switchback tests that alternate treatment over time windows within a market.','Trade-off: fewer units means less power; run longer, use variance reduction, and analyse geo tests with difference-in-differences or synthetic controls.','Switchback windows must be long enough for carry-over to fade, and the analysis must handle autocorrelation.','Measure both sides: rider conversion and wait times, driver earnings and utilisation, marketplace balance, plus guardrails.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 22: Leakage and Interference between Variants (2020)','https://experimentguide.com/'],['Holtz, Lobel, Liskovich & Aral, Reducing Interference Bias in Online Marketplace Pricing Experiments (2020)','https://arxiv.org/abs/2004.12489'],['Bojinov, Simchi-Levi & Zhao, Design and Analysis of Switchback Experiments (2020; Management Science 2023)','https://arxiv.org/abs/2009.00148']]},
{topic:'ab', type:'open', id:'ab-multiple-metrics', title:'Many metrics, one test', diff:'Medium',
 prompt:'Your experiment dashboard tracks 20 metrics. Two are significant at p < 0.05. How do you interpret this?',
 hint:'How many false positives would you expect by chance alone?',
 points:['With 20 independent metrics at α = 0.05 and no real effects, you expect about one false positive; the chance of at least one is 1 − 0.95²⁰ ≈ 64%.','Decide on one primary decision metric plus guardrails before the test; treat the rest as exploratory.','Correct for multiple comparisons: Bonferroni (0.05 / 20 = 0.0025) is strict; Benjamini–Hochberg controls the false discovery rate.','Ask whether the significant metrics plausibly connect to the change and agree with each other.','Confirm surprising findings with a follow-up experiment.'],
 refs:[['Benjamini & Hochberg, Controlling the False Discovery Rate: A Practical and Powerful Approach to Multiple Testing, JRSS B (1995)','https://academic.oup.com/jrsssb/article/57/1/289/7035855'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 17: The Statistics behind Online Controlled Experiments, section Multiple Testing (2020)','https://experimentguide.com/']]},
{topic:'ab', type:'open', id:'ab-variance-reduction', title:'Get results faster', diff:'Hard',
 prompt:'Your experiments need six weeks to reach adequate power. How could you get reliable results faster without simply accepting more false positives?',
 hint:'Reduce variance, focus on affected users, or change the design.',
 points:['CUPED or regression adjustment using a pre-experiment covariate, such as the same metric in prior weeks; variance shrinks by a factor of (1 − ρ²).','Use more sensitive metrics: cap or winsorise outliers, use binary versions (purchased or not, rather than revenue) or log transforms, or validated proxy metrics.','Trigger analysis: only analyse users who actually encountered the change.','Stratified randomisation or blocking on key covariates.','Sequential testing designs that allow valid early stopping.','Raise the traffic allocation or test fewer variants at once.'],
 refs:[['Deng, Xu, Kohavi & Walker, Improving the Sensitivity of Online Controlled Experiments by Utilizing Pre-Experiment Data (CUPED), WSDM (2013)','https://exp-platform.com/cuped/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 18: Variance Estimation and Improved Sensitivity, and ch. 20: Triggering for Improved Sensitivity (2020)','https://experimentguide.com/'],['Kohavi, Deng, Longbotham & Xu, Seven Rules of Thumb for Web Site Experimenters, KDD (2014)','https://exp-platform.com/rules-of-thumb/']]},
{topic:'ab', type:'num', id:'ab-continuous-sample-size', title:'Sample size for a revenue metric', diff:'Easy',
 prompt:'On a food-delivery app, order value per user over the test period has a standard deviation of £25. You want to detect a £0.50 change in the mean with a two-sided test at α = 0.05 and 80% power (use z = 1.96 and 0.84). How many users do you need **per group**?', ans:39200, tol:300,
 hint:'Each group mean has variance σ²/n, so the difference in means has variance 2σ²/n.',
 sol:'n per group = 2 (z₁₋α/₂ + z₁₋β)² σ² / δ².\n(1.96 + 0.84)² = 7.84.\nσ² / δ² = 625 / 0.25 = 2,500.\nn = 2 × 7.84 × 2,500 = **39,200 per group**. Unrounded z values (1.95996 and 0.84162) give about 39,250, which is also accepted.'},
{topic:'ab', type:'num', id:'ab-pooled-z', title:'Two-proportion z statistic', diff:'Easy',
 prompt:'A photo-sharing app tests a new onboarding screen. In control, 480 of 8,000 new users post a photo in their first week; in treatment, 544 of 8,000 do. What is the two-proportion z statistic, using the pooled standard error?', ans:2.067, tol:0.02,
 hint:'Under the null both groups share one rate, so estimate it from the combined data and use it for the standard error.',
 sol:'p̂_c = 480 / 8,000 = 0.060 and p̂_t = 544 / 8,000 = 0.068, a difference of 0.008.\nPooled p̂ = (480 + 544) / 16,000 = 0.064.\nSE = √(0.064 × 0.936 × (1/8,000 + 1/8,000)) = √0.0000150 ≈ 0.00387.\nz = 0.008 / 0.00387 ≈ **2.07**, so p ≈ 0.039 two-sided: significant at the 5% level, but only just.'},
{topic:'ab', type:'num', id:'ab-minimum-detectable-effect', title:'Minimum detectable effect', diff:'Medium',
 prompt:'The signup page of a cloud storage product converts 5% of visitors. You can put 20,000 users in each of control and treatment. With a two-sided test at α = 0.05 and 80% power (use z = 1.96 and 0.84), what is the smallest **absolute** lift in conversion rate you can reliably detect?\n\nAssume both groups have the baseline variance, and give the answer as a proportion (0.01 means one percentage point).', ans:2.8*Math.sqrt(2*0.05*0.95/20000), tol:0.00005,
 hint:'Rearrange the sample-size formula to solve for the difference instead of n.',
 sol:'MDE ≈ (z₁₋α/₂ + z₁₋β) × √(2p(1 − p) / n).\np(1 − p) = 0.05 × 0.95 = 0.0475.\n√(2 × 0.0475 / 20,000) = √0.00000475 ≈ 0.00218.\nMDE ≈ 2.8 × 0.00218 ≈ **0.0061**, i.e. 0.61 percentage points, a relative lift of about 12% on a 5% baseline.'},
{topic:'ab', type:'num', id:'ab-cuped-sample-size', title:'Sample size with CUPED', diff:'Medium',
 prompt:'A music streaming app needs 100,000 users per group to power a test on listening minutes per user. Each user\'s listening minutes in the four weeks before the test have a correlation of 0.7 with their minutes during the test. If you apply CUPED with the pre-period minutes as the covariate, about how many users per group do you need for the same power?', ans:51000, tol:300,
 hint:'Work out what fraction of the variance remains after adjusting for the covariate, then remember that sample size scales with variance.',
 sol:'With the optimal coefficient θ = Cov(Y, X) / Var(X), the adjusted metric Y − θ(X − X̄) has variance Var(Y) × (1 − ρ²).\n1 − 0.7² = 1 − 0.49 = 0.51.\nRequired sample size is proportional to variance: n = 100,000 × 0.51 = **51,000 per group**, roughly halving the users or the test duration.'},
{topic:'ab', type:'open', id:'ab-when-not-to-test', title:'When not to run an A/B test', diff:'Easy',
 prompt:'Your product manager wants every change A/B tested. When can\'t you, or shouldn\'t you, run an A/B test? What would you do instead in those cases?',
 hint:'Think about power, ethics, interference and what the test window can measure.',
 points:['Too few units for adequate power, such as a business product with a few hundred customers or a rarely used feature.','Ethical or legal limits: withholding a safety or privacy fix, or showing different prices or terms where that would be unfair or not allowed.','Changes that cannot be isolated to a random subset of users: a rebrand, a TV campaign, a new app launch, or strong network or marketplace interference.','Outcomes that take far longer than any test window to show up, or one-way decisions where a short test would mislead.','Cases where the decision would not change: clear bug fixes, or changes too small to justify the cost of a test.','Alternatives: quasi-experiments (difference-in-differences, synthetic control, regression discontinuity, interrupted time series), geo tests, staged rollouts with monitoring, and user research.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 1: Introduction and Motivation, section Necessary Ingredients for Running Useful Controlled Experiments (2020, free chapter)','https://experimentguide.com/wp-content/uploads/TrustworthyOnlineControlledExperiments_PracticalGuideToABTesting_Chapter1.pdf'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 11: Observational Causal Studies (2020)','https://experimentguide.com/'],['Cunningham, Causal Inference: The Mixtape (difference-in-differences, synthetic control and regression discontinuity chapters)','https://mixtape.scunning.com/']]},
{topic:'ab', type:'open', id:'ab-choose-oec', title:'Pick the success metric', diff:'Easy',
 prompt:'A video streaming service is testing a redesigned home page. How would you choose the primary success metric and the guardrail metrics for this experiment?',
 hint:'The ideal metric reflects long-term value but still moves within a few weeks.',
 points:['The primary metric (overall evaluation criterion) should reflect long-term value, such as retention or subscriptions, yet be sensitive enough to move within the test, so use a short-term metric that predicts it, such as viewing hours or days active per user.','Avoid metrics that are easy to game or that only measure the change itself: home-page clicks can rise while users find less they want to watch.','Define it per randomisation unit (for example per user) and fix it, with the decision rule, before the test starts.','Business guardrails: cancellations, revenue, page load time, crashes and errors.','Trust guardrails: sample ratio mismatch and logging checks that tell you whether the test itself is valid.','Diagnostic metrics, such as clicks by row or search use, explain why the primary metric moved but do not decide the launch.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 1: Introduction and Motivation, section Online Controlled Experiments Terminology (2020, free chapter)','https://experimentguide.com/wp-content/uploads/TrustworthyOnlineControlledExperiments_PracticalGuideToABTesting_Chapter1.pdf'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 6: Organizational Metrics and ch. 7: Metrics for Experimentation and the Overall Evaluation Criterion (2020)','https://experimentguide.com/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 21: Sample Ratio Mismatch and Other Trust-Related Guardrail Metrics (2020)','https://experimentguide.com/']]},
{topic:'ab', type:'open', id:'ab-triggering-dilution', title:'Only some users see the change', diff:'Medium',
 prompt:'A food-delivery app redesigns the checkout step that appears only when a user applies a promo code. About 10% of users in the experiment ever apply one. How would you analyse the test, and how would you turn the result into an estimate of the impact on all users?',
 hint:'The other 90% add noise but no signal; think about who to compare and how to scale back up.',
 points:['Analysing every assigned user dilutes the effect: the 90% who never see the change add variance but no signal, so power drops sharply.','Triggered analysis: compare only users who reached the point where the experience would differ, in both arms; in control, log a counterfactual trigger where treatment would have shown the new step.','The trigger condition must not be affected by the treatment, otherwise the triggered groups are no longer comparable; check the sample ratio within the triggered population.','Scale back: for an additive per-user metric (such as orders per user), the absolute effect across all users ≈ triggered effect × trigger rate (10%), assuming untriggered users are unaffected.','For a relative lift, scale by the triggered users\' share of the metric (for example their share of total revenue), not their share of users.','Still check the overall population for unexpected effects, such as slower page loads hitting everyone.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 20: Triggering for Improved Sensitivity (2020)','https://experimentguide.com/'],['Deng & Hu, Diluted Treatment Effect Estimation for Trigger Analysis in Online Controlled Experiments, WSDM (2015)','https://exp-platform.com/dilution/']]},
{topic:'ab', type:'open', id:'ab-long-term-holdout', title:'Wins that don\'t add up', diff:'Medium',
 prompt:'A music streaming app shipped 30 experiment winners last year, each with a small significant lift in listening time. Added together they promise +15%, but total listening barely moved. What could explain this, and how would you measure the long-term effect of launches?',
 hint:'Think about how winners are selected, how effects change over time, and what a long-running control would show.',
 points:['Winner\'s curse: picking the experiments that came out significant overstates their true effects, so summed lifts are biased upwards; shrink estimates or rerun to replicate.','Novelty effects fade, and short-term metrics may not track long-term value.','Launches can overlap or cannibalise each other, so their effects are not additive.','Some significant results are false positives, especially with many tests or peeking.','Long-term holdout: keep a small share of users (for example 1–5%) on the old experience for months and compare it with everyone else to measure the cumulative effect of all launches.','Holdouts have costs: those users miss improvements, old code paths must be maintained, and the holdout can leak through new devices or logged-out use.','Measure learning effects by comparing users exposed for different lengths of time, and validate short-term proxy metrics against long-term outcomes.'],
 refs:[['Deng, Li, Lu & Ramamurthy, On Post-Selection Inference in A/B Tests (2019; KDD 2021)','https://arxiv.org/abs/1910.03788'],['Hohnhold, O\'Brien & Tang, Focusing on the Long-term: It\'s Good for Users and Business, KDD (2015)','https://research.google/pubs/focus-on-the-long-term-its-better-for-users-and-business/'],['Dmitriev, Frasca, Gupta, Kohavi & Vaz, Pitfalls of Long-Term Online Controlled Experiments, IEEE Big Data (2016)','https://exp-platform.com/pitfalls-of-long-term/']]},
{topic:'ab', type:'open', id:'ab-diff-in-diff', title:'Launched in some cities only', diff:'Medium',
 prompt:'A food-delivery app launched a loyalty programme in three cities on 1 March, with no experiment. Leadership asks what it did to orders per user. How would you estimate the effect?',
 hint:'Combine a before/after comparison with a comparison against cities that did not launch.',
 points:['A before/after comparison mixes in seasonality and trends, and a launch vs non-launch city comparison mixes in city differences, so neither alone is causal.','Difference-in-differences: (change in launch cities) − (change in comparison cities), estimated as a regression with city and time fixed effects plus a launched × after term.','Key assumption, parallel trends: without the launch, the launch cities would have moved like the comparison cities; check pre-launch trends with an event-study plot or placebo dates.','Threats: launch cities chosen because they were already growing, other local changes at the same time (marketing, competitors), spillover into nearby cities, and changes in who the users are.','Choose comparison cities with similar pre-launch trends, or build a synthetic control from a weighted mix of cities.','With only three treated cities, inference is fragile: standard errors clustered by city can be far too small when so few clusters are treated, so prefer permutation (placebo) tests that pretend each comparison city launched, and treat the result with caution.'],
 refs:[['Cunningham, Causal Inference: The Mixtape, ch. 9 Difference-in-Differences Fundamentals (incl. 9.5 event studies, 9.6 inference)','https://mixtape.scunning.com/09-difference_in_differences'],['Cunningham, Causal Inference: The Mixtape, ch. 11 Synthetic Control (placebo inference across donor units)','https://mixtape.scunning.com/11-synthetic_control'],['Huntington-Klein, The Effect, ch. 18 Difference-in-Differences (2021)','https://theeffectbook.net/ch-DifferenceinDifference.html']]},
{topic:'ab', type:'open', id:'ab-regression-discontinuity', title:'Effect of a loyalty tier', diff:'Medium',
 prompt:'A food-delivery app gives Gold status (free delivery for a month) to every user who placed at least 10 orders in the previous month. How would you estimate the effect of Gold on orders, given that you cannot randomise it?',
 hint:'Users with 9 and 10 orders last month are very similar, except for Gold.',
 points:['Comparing Gold with non-Gold users is confounded: Gold users are heavier users who would order more anyway.','Regression discontinuity: compare users just above and just below the 10-order threshold, fitting a trend on each side and measuring the jump at the threshold.','Check for manipulation: users may order deliberately to reach 10, so look for bunching at the threshold (a density test) and check that pre-period traits are smooth across it.','The estimate is local: it is the effect for users near 10 orders, not for very light or very heavy users.','Check robustness to the bandwidth and use local linear fits rather than high-order polynomials.','Orders are whole numbers, so there are only a few distinct values near the threshold and the fit has to extrapolate between them; and if not everyone above it gets Gold, use a fuzzy design with the threshold as an instrument.'],
 refs:[['Cunningham, Causal Inference: The Mixtape, ch. 6 Regression Discontinuity','https://mixtape.scunning.com/06-regression_discontinuity'],['Huntington-Klein, The Effect, ch. 20 Regression Discontinuity (2021)','https://theeffectbook.net/ch-RegressionDiscontinuity.html']]},
{topic:'ab', type:'open', id:'ab-interleaving', title:'Ten rankers, little traffic', diff:'Medium',
 prompt:'A search engine\'s ranking team has ten candidate ranking models but enough traffic for only a few A/B tests a month. How could interleaving help, and what are its limits?',
 hint:'Compare two rankers within one results list for the same user.',
 points:['Interleaving merges results from two rankers into one list shown to the same user, for example with team-draft interleaving, and credits each click to the ranker that contributed the result.','Because each user sees both rankers, between-user variance drops out, so it is much more sensitive and needs far less traffic than an A/B test.','The method must handle position bias fairly, which is why team draft randomises which ranker picks first in each round.','It measures relative preference (which ranker wins more clicks), not the size of business metrics such as revenue, sessions or retention.','It cannot evaluate changes to page layout, the number of results, or long-term effects.','Use it as a first-stage filter to prune candidates, then A/B test the top one or two, and check that interleaving winners agree with A/B results.'],
 refs:[['Hofmann, Li & Radlinski, Online Evaluation for Information Retrieval, Foundations and Trends in IR, §2.6 Within-subject experiments and §3.5 Relative ranking-level metrics (2016)','https://www.microsoft.com/en-us/research/publication/online-evaluation-information-retrieval/'],['Chapelle, Joachims, Radlinski & Yue, Large-scale validation and analysis of interleaved search evaluation, ACM TOIS 30(1) (2012)','https://authors.library.caltech.edu/49362']]},
{topic:'ab', type:'open', id:'ab-ratio-metric-delta', title:'Click-through rate per impression', diff:'Hard',
 prompt:'A photo-sharing app tests a new ad format, randomising by user. An analyst computes click-through rate as total clicks divided by total impressions in each arm, then runs a two-proportion z-test treating each impression as an independent trial. What is wrong, and how should it be analysed?',
 hint:'Compare the unit that was randomised with the unit the test treats as independent.',
 points:['The randomisation unit (user) differs from the analysis unit (impression); impressions from the same user are correlated, so treating them as independent understates the variance and produces too many false positives.','Clicks / impressions is a ratio of two per-user means, so its variance needs the delta method, a bootstrap that resamples users, or standard errors clustered by user.','Delta method: Var(X̄/Ȳ) ≈ [Var(X̄) − 2(μx/μy)Cov(X̄, Ȳ) + (μx/μy)² Var(Ȳ)] / μy², where X and Y are clicks and impressions per user.','The mean of per-user CTRs is a different estimand: it weights every user equally rather than every impression, and is undefined for users with no impressions; pick the one that answers the business question.','The treatment can change the denominator: if the new format changes how many impressions users get, CTR can move without clicks moving, so report clicks and impressions per user as well.'],
 refs:[['Deng, Knoblich & Lu, Applying the Delta Method in Metric Analytics: A Practical Guide with Novel Ideas, KDD (2018), §3','https://arxiv.org/abs/1803.06336']]},
{topic:'ab', type:'open', id:'ab-network-effects', title:'Spillover in a social product', diff:'Hard',
 prompt:'A social network is testing a new set of stickers users can send in reply to friends\' stories. Why might a user-level A/B test give a biased estimate of the launch effect, and how would you design the experiment instead?',
 hint:'Control users receive stickers from treated friends.',
 points:['Interference: control users receive stickers from treated friends, and treated users\' use depends on how many of their friends have the feature, so one user\'s outcome depends on others\' assignment (SUTVA is violated).','For a feature with positive network effects, the naive difference usually understates the full-launch effect, because control is contaminated and treated users have fewer treated friends than after launch; in other cases the bias can go the other way.','Cluster (graph) randomisation: partition the friendship graph into densely connected clusters and randomise whole clusters, so most of a user\'s friends share their arm.','Trade-off: clusters are far fewer than users, so power drops, edges cut between clusters still leak, and the analysis must use cluster-level variance.','Ego-network designs randomise a user together with their friends and measure the effect on that central user; geo or country-level tests are another option for very connected products.','Running a user-level and a cluster-level test side by side and comparing them shows how large the network effect is.'],
 refs:[['Ugander, Karrer, Backstrom & Kleinberg, Graph cluster randomization: network exposure to multiple universes, KDD (2013)','https://arxiv.org/abs/1305.6979'],['Saveski et al., Detecting Network Effects: Randomizing Over Randomized Experiments, KDD (2017)','https://faculty.washington.edu/msaveski/assets/publications/2017_detecting_network_effects/paper.pdf'],['Saint-Jacques, Varshney, Simpson & Xu, Using Ego-Clusters to Measure Network Effects at LinkedIn (2019)','https://arxiv.org/abs/1903.08755']]},
{topic:'ab', type:'open', id:'ab-propensity-scores', title:'Does auto-backup reduce churn?', diff:'Hard',
 prompt:'A cloud storage product finds that users who turned on automatic photo backup churn half as often as those who didn\'t. Users chose whether to turn it on. How would you estimate the causal effect of backup on churn from this data, and what are the limits of your approach?',
 hint:'Ask who chooses to turn it on, then think about how to compare like with like.',
 points:['The raw comparison is confounded: engaged users are more likely both to turn on backup and to stay, so selection bias inflates the effect.','Propensity score: model the probability of turning on backup from covariates measured before the choice (usage, storage, tenure, device), for example with logistic regression; never use variables the choice itself could affect.','Match users with similar scores, or weight by inverse propensity, and say which estimand you report: the effect on those who turned it on (ATT) or on everyone (ATE).','Check overlap (trim users with scores near 0 or 1) and covariate balance after matching or weighting, for example with standardised mean differences.','Main limit: it adjusts only for observed confounders; unobserved ones such as intent to keep using the product still bias the estimate, so run a sensitivity analysis.','Doubly robust estimators combine an outcome model with the propensity model; better still, randomise a prompt to turn on backup and run an experiment.'],
 refs:[['Huntington-Klein, The Effect, ch. 14 Matching (propensity scores, common support, balance, doubly robust) (2021)','https://theeffectbook.net/ch-Matching.html'],['Cunningham, Causal Inference: The Mixtape, ch. 5 Unconfoundedness (ATE vs ATT, common support, propensity score methods)','https://mixtape.scunning.com/05-causal_cross_sectional_designs']]},
{topic:'ab', type:'open', id:'ab-encouragement-iv', title:'You can\'t force users to use it', diff:'Hard',
 prompt:'A music streaming app wants the effect of creating a shared playlist on 90-day retention, but it cannot make users create one. It randomly shows a prompt to half of new users: 20% of prompted users create a shared playlist against 5% of the others, and 90-day retention is 1 percentage point higher in the prompted group. What is the effect of creating a shared playlist, and what must hold for that estimate to be valid?',
 hint:'The prompt is randomised but playlist creation is not; scale the prompt\'s effect by how much it changed creation.',
 points:['The intention-to-treat effect, +1 point, is the causal effect of the prompt and is valid by randomisation.','Instrumental-variables (Wald) estimate: ITT ÷ difference in uptake = 1 / (0.20 − 0.05) ≈ 6.7 percentage points of retention from creating a shared playlist.','It is a local average treatment effect for compliers, users who create one only if prompted, not for users who would always or never create one.','Assumptions: the prompt is randomised; it really changes uptake (a strong first stage); it affects retention only through playlist creation (exclusion restriction), which a prompt that simply reminds users of the app could break; and nobody is put off creating one by the prompt (monotonicity).','The IV estimate is much noisier than the ITT, since dividing by 0.15 makes its standard error roughly 1 / 0.15 ≈ 6.7 times that of the ITT; use two-stage least squares for the interval.','Comparing creators with non-creators, within or across arms, is not causal because creators self-select.'],
 refs:[['Cunningham, Causal Inference: The Mixtape, ch. 7 Instrumental Variables (Wald estimator, LATE, monotonicity)','https://mixtape.scunning.com/07-instrumental_variables'],['Huntington-Klein, The Effect, ch. 19 Instrumental Variables (imperfect compliance, ITT, LATE) (2021)','https://theeffectbook.net/ch-InstrumentalVariables.html']]},
{topic:'ab', type:'open', id:'ab-ads-budget-split', title:'Ads tests and shared budgets', diff:'Hard',
 prompt:'A search engine\'s ads team tests a new ad-ranking model by randomising users 50/50. Treatment shows ad revenue per search up 4%. Why might launching it to everyone not deliver +4%, and how would you design the experiment better?',
 hint:'Treatment and control draw on the same advertisers and the same budgets.',
 points:['Shared budgets: advertisers\' daily budgets are spent across both arms, so if treatment spends faster it uses up budget that control would have spent; part of the lift is taken from control and disappears at full launch.','Budget-capped campaigns that run out early stop serving in both arms, which distorts the comparison further.','Budget-split design: split each advertiser\'s budget between the arms in proportion to traffic, so each arm runs as its own independent marketplace.','Advertisers and automated bidding respond to changed prices and returns over weeks, which a short user-level test does not capture; randomising by advertiser instead brings competition between arms in shared auctions.','Track advertiser-side metrics (cost per click, conversions, return on ad spend) and user-side guardrails (ad load, ad quality, engagement), not just revenue.','Comparing results at different traffic allocations, such as 5% and 50%, helps detect interference.'],
 refs:[['Basse, Soufiani & Lambert, Randomization and the Pernicious Effects of Limited Budgets on Auction Experiments, AISTATS (2016)','https://proceedings.mlr.press/v51/basse16b.html'],['Liu, Mao & Kang, Trustworthy Online Marketplace Experimentation with Budget-split Design (2020; KDD 2021)','https://arxiv.org/abs/2012.08724'],['Han, Li, Mao & Wu, Detecting Interference in A/B Testing with Increasing Allocation (2022)','https://arxiv.org/abs/2211.03262']]},
{topic:'ab', type:'open', id:'ab-aa-test', title:'Why run an A/A test?', diff:'Easy',
 prompt:'Your team has just built a new experimentation platform for a music streaming app. Before anyone trusts its results, a colleague suggests running A/A tests. What is an A/A test, what can it catch, and what would you do if one "fails"?',
 hint:'Both groups get exactly the same experience, so you know what the right answer is.',
 points:['An A/A test splits users into groups that get the identical experience and analyses them exactly like an A/B test, so the true effect is zero and any difference is chance or a bug.','It checks the false positive rate: across many A/A tests (or many re-randomisations of logged data), p-values should be uniform between 0 and 1, so about 5% come out significant at α = 0.05. One significant A/A test on its own is expected 1 time in 20 and is not alarming.','It checks the variance estimates: far more than 5% significant usually means the variance is underestimated, for example when the analysis unit (page view) is finer than the randomisation unit (user), a ratio metric is analysed without the delta method, or heavy outliers distort a metric. The same data give variance estimates for power calculations.','It checks the plumbing: the split matches the design (no sample ratio mismatch), users are bucketed consistently, and logged metrics agree with the system of record.','It can reveal bias between groups, such as carry-over from a previous experiment that used the same buckets; re-randomising (a new hash seed) removes it.','When an A/A test fails, don\'t rerun it until it passes: check whether failures across many A/A runs exceed the expected rate, then debug assignment, logging, bot filtering, the variance formula and outliers (capping a metric often fixes it); fix the cause and rerun.','Run A/A tests continually, or simulate them offline by re-randomising historical data, because metrics and pipelines change over time.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 19: The A/A Test (2020)','https://experimentguide.com/'],['Mitchell, Drake, Litz & Vaz, p-Values for Your p-Values: Validating Metric Trustworthiness by Simulated A/A Tests, Microsoft Experimentation Platform (2020)','https://www.microsoft.com/en-us/research/articles/p-values-for-your-p-values-validating-metric-trustworthiness-by-simulated-a-a-tests/']]},
{topic:'ab', type:'num', id:'ab-aa-false-positive-count', title:'Too many significant A/A tests', diff:'Medium',
 prompt:'To validate a new metric, a photo-sharing app runs 1,000 independent A/A tests on it. 72 of them come out significant at α = 0.05 (two-sided). If the platform and the metric\'s variance estimate were correct, the number of significant results would follow a Binomial(1,000, 0.05) distribution.\n\nUsing the normal approximation without a continuity correction, what is the z statistic for the observed count against that expectation?', ans:22/Math.sqrt(47.5), tol:0.02,
 hint:'Work out the mean and standard deviation of the binomial count, then standardise 72.',
 sol:'Expected count: 1,000 × 0.05 = 50.\nStandard deviation: √(1,000 × 0.05 × 0.95) = √47.5 ≈ 6.892.\nz = (72 − 50) / 6.892 ≈ **3.19**.\nCheck with proportions: p̂ = 0.072, SE = √(0.05 × 0.95 / 1,000) ≈ 0.006892, z = 0.022 / 0.006892 ≈ 3.19. The two-sided p-value is about 0.0014 (the exact binomial P(X ≥ 72) is about 0.0015).\nA 7.2% false positive rate is real evidence that something is wrong: most often the variance is underestimated, for example because the metric\'s analysis unit is finer than the randomisation unit, or because of outliers.',
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 19: The A/A Test (2020)','https://experimentguide.com/'],['Mitchell, Drake, Litz & Vaz, p-Values for Your p-Values: Validating Metric Trustworthiness by Simulated A/A Tests, Microsoft Experimentation Platform (2020)','https://www.microsoft.com/en-us/research/articles/p-values-for-your-p-values-validating-metric-trustworthiness-by-simulated-a-a-tests/']]},
{topic:'ab', type:'open', id:'ab-randomisation-unit', title:'Choose the randomisation unit', diff:'Medium',
 prompt:'A video streaming service plans three experiments:\n- (a) a server change that makes the browse page load 50 ms faster\n- (b) a redesigned video player with new controls\n- (c) a new recommendation model meant to increase the number of days a month people watch\n\nMany people watch on several devices, and some browse without logging in. For each experiment, which randomisation unit would you choose (page view, session, device or cookie, user account, or a larger cluster), and how does that choice affect the analysis?',
 hint:'Ask whether users would notice switching between variants, and at what level the metric you care about is defined.',
 points:['Consistency of experience: if users can notice the change, as with a redesigned player, randomise at least by user so nobody flips between variants, which confuses users and blurs the comparison. Changes users cannot notice, such as small speed-ups, can be randomised at finer units such as page views.','Finer units give more units and usually more power, but only if they are roughly independent; a user\'s page views or sessions share the same person, and carry-over (the user learns or reacts across visits) breaks that.','The randomisation unit should usually be at least as coarse as the metrics you decide on: user-level metrics such as days watched, retention or sessions per user cannot be measured cleanly if each user is in both arms, so (c) needs user-level randomisation, as does anything with long-term effects.','When the analysis unit is finer than the randomisation unit (for example click-through per page view with users randomised), observations within a user are correlated, so the naive variance is too small; treat the metric as a ratio of per-user totals and use the delta method, a bootstrap over users, or standard errors clustered by user.','Identity matters: a logged-in account ID keeps people consistent across devices, while cookies and device IDs are cleared, reset or differ by device, so one person can land in both arms and dilute the effect; logged-out traffic may force cookie- or device-level randomisation.','When units affect each other (shared household profiles, social sharing, marketplaces), randomise larger clusters such as households or regions; there are then far fewer units, so power drops and the variance must be computed at the cluster level.','Reasonable choices: (a) page view or user, depending on whether user-level effects matter; (b) user account; (c) user account.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 14: Choosing a Randomization Unit (2020)','https://experimentguide.com/'],['Deng, Knoblich & Lu, Applying the Delta Method in Metric Analytics: A Practical Guide with Novel Ideas, KDD (2018), §3 Decoding cluster randomization','https://arxiv.org/abs/1803.06336'],['Deng, Lu & Litz, Trustworthy Analysis of Online A/B Tests: Pitfalls, Challenges and Solutions, WSDM (2017)','https://www.microsoft.com/en-us/research/publication/trustworthy-analysis-of-online-a-b-tests-pitfalls-challenges-and-solutions/']]},
{topic:'ab', type:'num', id:'ab-cluster-design-effect', title:'Effective sample size with zone randomisation', diff:'Hard',
 prompt:'A food-delivery app tests a new courier-dispatch algorithm. Couriers are shared within a delivery zone, so it randomises whole zones: 200 zones, 100 per arm, each with 500 active customers. The metric is orders per customer over the test, and its intra-cluster correlation within a zone is 0.02.\n\nWhat is the **effective number of customers per arm**, i.e. how many independently randomised customers would give the same precision? Assume all zones are the same size.',
 ans:50000/(1+499*0.02), tol:50,
 hint:'Clustering inflates the variance of a mean by the design effect 1 + (m − 1)ρ, where m is the cluster size.',
 sol:'Design effect = 1 + (m − 1)ρ = 1 + 499 × 0.02 = 10.98.\nCustomers per arm = 100 × 500 = 50,000.\nEffective sample size = 50,000 / 10.98 ≈ **4,554 per arm** (rounding the design effect to 11 gives about 4,545, which is also accepted).\nCheck from first principles: a zone mean has variance σ²[ρ + (1 − ρ)/m] = σ²(0.02 + 0.98/500) = 0.02196σ²; the arm mean of 100 zones has variance 0.0002196σ², the same as 1 / 0.0002196 ≈ 4,554 independent customers.\nSo a test that treated customers as independent would understate the standard error by a factor of √10.98 ≈ 3.3. Even a small correlation matters when clusters are large; adding zones raises power far more than adding customers per zone.',
 refs:[['Zipf & Valliant, Design Effects and Effective Sample Size, PracTools R package vignette (cluster design effect 1 + ρ(n̄ − 1))','https://cran.r-project.org/web/packages/PracTools/vignettes/Design-effects.html'],['Deng, Knoblich & Lu, Applying the Delta Method in Metric Analytics: A Practical Guide with Novel Ideas, KDD (2018), §3 Decoding cluster randomization','https://arxiv.org/abs/1803.06336']]},
{topic:'ab', type:'open', id:'ab-ramp-stages', title:'Ramping a launch', diff:'Medium',
 prompt:'A food-delivery app has a redesigned checkout ready. The plan is to ramp it 1% → 5% → 50% → 100% of users. What is each stage for, how long would you stay at each, what would make you hold or roll back, and should you keep a holdout after launch?',
 hint:'Separate the stages that limit risk from the stage that measures the effect.',
 points:['Ramping trades off speed, quality of measurement and risk. The early stages (1%, 5%) are for limiting risk: catching bugs, crashes, latency, broken logging, sample ratio mismatch or a severe drop in key metrics while few users are exposed.','Move through the early stages quickly once the risk looks small (often hours to a day or two); don\'t wait for statistical significance at 1% or 5%, since more traffic gives far more power than more days at a small share.','The 50/50 stage is the maximum power ramp when treatment and control share all the traffic (variance scales with 1/(q(1 − q)) for treatment share q), so it is the stage for measuring the effect and deciding on launch.','Stay at the measurement stage long enough: at least a full week to cover day-of-week patterns and light as well as heavy users, and longer if there are novelty or learning effects.','Hold or roll back on guardrail breaches (errors, latency, failed payments, complaints), sample ratio mismatch or unexpected metric moves; have alerts and a kill switch, and treat changes with a large trigger rate as riskier.','Don\'t naively pool data across stages: the treatment share changed over time, which can create Simpson\'s paradox, so analyse the measurement stage on its own or weight by period. Extra stages after 50% (such as 75%) are mainly for operational concerns like server load and can be short.','A long-term holdout (for example 5% kept on the old checkout for a month or more) is worth it only with a clear learning goal, such as suspected novelty or learning effects, a feature users take time to discover, or a large effect that will go into forecasts; it is not a default last step and has costs.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 15: Ramping Experiment Exposure: Trading Off Speed, Quality, and Risk (2020)','https://experimentguide.com/'],['Xu, Duan & Huang, SQR: Balancing Speed, Quality and Risk in Online Experiments (2018)','https://arxiv.org/abs/1801.08532']]},
{topic:'ab', type:'open', id:'ab-experiment-ethics', title:'Does this experiment need review?', diff:'Easy',
 prompt:'A social network\'s team wants to test whether showing users fewer posts from their closest friends changes how often they post. A colleague says it is just an A/B test, so no review is needed. How would you decide whether an experiment raises ethical concerns, and what safeguards would you put in place?',
 hint:'Start from the principles used for research on people, then ask how much harm the test could do compared with using the product normally.',
 points:['The Belmont Report\'s three principles are the usual starting point: respect for persons (treat people as autonomous and protect those with less autonomy, such as minors), beneficence (do not harm; maximise benefits and minimise harms) and justice (share the burdens and benefits of research fairly).','Assess risk: does the test expose users to more harm than they would ordinarily meet in daily life or normal use of the product (minimal risk)? Most interface tweaks are minimal risk; deliberately manipulating emotions, social connection, mental health, money, safety or privacy may not be, and this test touches social connection.','Informed consent: users rarely give explicit consent to each online test, and terms of service are not real informed consent. Withholding details can be acceptable for minimal-risk tests where disclosure would spoil the result, but the Belmont Report justifies incomplete disclosure only when it is truly necessary, no undisclosed risk is more than minimal, and there is a plan to debrief where appropriate.','An experiment is easiest to justify when there is genuine uncertainty about which variant is better; a test designed to make some users\' experience worse needs a clear benefit, limited exposure and a short duration.','Have a light check for every test and escalate to an ethics or review board for anything above minimal risk, involving vulnerable groups, sensitive data, deception or new kinds of data collection; document the decision.','Watch for dark patterns: designs that win by coercing, steering or deceiving users (hidden costs, hard-to-cancel subscriptions, false urgency) can raise short-term metrics while harming users and may breach consumer-protection law, so they are not wins; use guardrails such as complaints, cancellations and refunds.','For this test: limit the share of users and the duration, exclude minors and other vulnerable users, add guardrails and stopping rules for wellbeing signals such as reports, blocks and drops in activity, and get it reviewed before launch.'],
 refs:[['National Commission for the Protection of Human Subjects, The Belmont Report (1979), on the US Department of Health and Human Services site','https://www.hhs.gov/ohrp/regulations-and-policy/belmont-report/read-the-belmont-report/index.html'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 9: Ethics in Controlled Experiments (2020)','https://experimentguide.com/'],['Mathur et al., Dark Patterns at Scale: Findings from a Crawl of 11K Shopping Websites, CSCW (2019)','https://arxiv.org/abs/1907.07032']]},
{topic:'ab', type:'open', id:'ab-interrupted-time-series', title:'A change you could not randomise', diff:'Medium',
 prompt:'A cloud storage product cut its free storage limit from 15 GB to 5 GB for every user on 1 June. It could not be randomised. You have two years of daily data on paid upgrades. How would you estimate the effect of the change on upgrades, and what could make your estimate wrong?',
 hint:'Use the long history before the change to predict what would have happened without it.',
 points:['Interrupted time series: use the long pre-change series to model the trend and seasonality, project it past 1 June as the counterfactual, and compare it with what happened; a segmented regression Y = β₀ + β₁t + β₂·after + β₃(t − t₀)·after estimates the change in level (β₂) and in slope (β₃).','Decide in advance what shape of effect you expect (an immediate jump, a gradual change, a lag), because choosing the model after seeing the data makes spurious effects more likely; the design needs a clear change date, plenty of data on both sides and an outcome that responds fairly quickly.','Key assumption: without the change, the pre-change pattern would have continued, and nothing else that affects upgrades changed at the same time.','Seasonality and autocorrelation: weekly cycles, holidays and yearly patterns must be modelled (seasonal terms, or comparing with the same weeks last year), and daily residuals are correlated, so ordinary regression standard errors are too small; use autocorrelation-robust errors or ARIMA-type models.','Threats: concurrent events (a marketing campaign, a price change, a competitor\'s move, an app release, an outage), changes in logging or in who signs up, and anticipation, such as users upgrading early after the change was announced, which can also pull upgrades forward and fade later.','Strengthen it with a comparison series the change should not affect, such as a region or plan where the limit did not change (a controlled interrupted time series, close to difference-in-differences), placebo tests at fake change dates, and checking that the effect is largest for users the limit actually binds, such as those storing more than 5 GB.'],
 refs:[['Bernal, Cummins & Gasparrini, Interrupted time series regression for the evaluation of public health interventions: a tutorial, International Journal of Epidemiology (2017; corrigendum 2020)','https://pmc.ncbi.nlm.nih.gov/articles/PMC5407170/'],['Huntington-Klein, The Effect, ch. 17 Event Studies (2021)','https://theeffectbook.net/ch-EventStudies.html']]},
{topic:'ab', type:'open', id:'ab-uplift-modelling', title:'Target the persuadable, not the likely', diff:'Hard',
 prompt:'A music streaming app sends a discount offer to subscribers it predicts will cancel. Its model ranks subscribers by their predicted probability of cancelling, and the team targets the top 10%. Why might this be the wrong way to choose who gets the offer, and how would you build and evaluate a model that targets by the effect of the offer instead?',
 hint:'The question is not who will cancel, but whose decision the offer changes.',
 points:['A churn (response) model predicts the outcome, not the change the offer causes: many high-risk subscribers will cancel whatever you do, and some targeted ones would have stayed anyway, so the discount is wasted on both.','Four groups: persuadables (stay only if they get the offer), sure things (stay either way), lost causes (leave either way) and sleeping dogs, or do-not-disturbs (more likely to leave if contacted, for example because the message reminds them to cancel). Target the persuadables and avoid the sleeping dogs.','Uplift modelling estimates P(stay | x, offer) − P(stay | x, no offer) for each subscriber, which needs data from a randomised experiment with a control group that got no offer; it needs a lot of data, because the uplift is usually small compared with the baseline rate.','Approaches: the two-model approach (fit treated and control separately and subtract), which is simple but often noisy because each model concentrates on the main effect; a transformed or class-transformation outcome; and models that target uplift directly, such as uplift trees or causal forests.','Evaluation: you never observe both outcomes for one person, so there is no per-person accuracy. On held-out randomised data, rank subscribers by predicted uplift and plot an uplift or Qini curve: incremental outcomes (treated minus control, scaled to the same group size) against the share targeted, compared with the line for random targeting; the Qini coefficient summarises the area between them.','Pick the targeting depth that maximises incremental profit (subscribers retained × their value − cost of the discounts, including those given to sure things), then confirm with a new randomised test of the uplift policy against the current one.'],
 refs:[['Radcliffe & Surry, Real-World Uplift Modelling with Significance-Based Uplift Trees, Stochastic Solutions white paper (2011)','https://stochasticsolutions.com/pdf/sig-based-up-trees.pdf'],['Gutierrez & Gérardy, Causal Inference and Uplift Modelling: A Review of the Literature, PMLR 67 (2017)','https://proceedings.mlr.press/v67/gutierrez17a.html']]},
// ---------- Product sense ----------
{topic:'product', type:'open', id:'pr-dau-drop', title:'Daily active users fell 10%', diff:'Medium',
 prompt:'Daily active users dropped 10% week over week. Walk through how you would investigate.',
 hint:'Structure it: is it real, is it external, is it us, and where is it concentrated?',
 points:['Clarify the definition of DAU, the timing, and whether the drop was sudden or gradual.','Rule out data issues first: tracking or logging changes, pipeline delays, bot filtering.','External factors: seasonality, holidays, the same week last year, competitor launches, outages, app store changes.','Internal changes: releases, experiments, marketing spend, notification changes.','Segment by platform, app version, country, new vs returning users, acquisition channel and tenure to find where the drop concentrates.','Break DAU into new, retained and resurrected users, and look at the funnel from app open to active.','Form hypotheses, confirm them with data, size the impact and recommend a fix plus monitoring.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 3 Twyman\'s Law and Experimentation Trustworthiness (2020)','https://experimentguide.com/'],['Sequoia Capital Data Science, Measuring Product Health (growth accounting: new, retained, resurrected and churned users)','https://articles.sequoiacap.com/measuring-product-health']]},
{topic:'product', type:'open', id:'pr-disappearing-posts', title:'Metrics for a new feature', diff:'Medium',
 prompt:'A social app is launching photo updates that disappear after 24 hours. How would you define success, and which metrics would you track?',
 hint:'Start from the goal of the feature, then choose one headline metric, supporting metrics and guardrails.',
 points:['Start from the goal: more casual sharing between close friends, engagement and retention.','A headline metric, such as the share of daily users who post or view an update each day.','Adoption: share of users who post at least once, daily creators, time to first post.','Engagement: posts per creator, views per post, replies and reactions.','Retention: repeat posting rate and the effect on overall app retention.','Guardrails and cannibalisation: impact on main feed posts, messaging, time spent elsewhere, reports and blocks.','Measure with an A/B test that accounts for network effects, for example clustering by friend groups.'],
 refs:[['Rodden, Hutchinson & Fu, Measuring the User Experience on a Large Scale: User-Centered Metrics for Web Applications (the HEART framework), CHI (2010)','https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 6 Organizational Metrics (goal, driver and guardrail metrics) and ch. 22 Leakage and Interference between Variants (2020)','https://experimentguide.com/'],['Ugander, Karrer, Backstrom & Kleinberg, Graph Cluster Randomization: Network Exposure to Multiple Universes, KDD (2013)','https://arxiv.org/abs/1305.6979']]},
{topic:'product', type:'open', id:'pr-delivery-subscription', title:'Launch a subscription?', diff:'Hard',
 prompt:'A food-delivery app is considering a monthly subscription that includes free delivery. How would you decide whether to launch it?',
 hint:'The core trade-off is lost delivery fees against extra orders. Watch out for who self-selects into subscribing.',
 points:['Goals: order frequency, retention and share of wallet, weighed against margin.','Key trade-off: lost delivery-fee revenue against incremental orders; heavy users who already order a lot will subscribe first (cannibalisation and selection bias).','Model the break-even number of extra orders per subscriber; comparing subscribers with similar non-subscribers is only a rough guide, because self-selection usually makes it overstate the gain.','Test design: randomise who is offered the plan and analyse intent-to-treat; consider geo tests for effects on couriers and restaurants.','Metrics: subscription conversion, orders per user, contribution margin per user, churn, courier utilisation, restaurant outcomes.','Long-term view: churn after any free trial, and price-sensitivity tests.'],
 refs:[['Huntington-Klein, The Effect, ch. 19 Instrumental Variables, section 19.1.2 (intent-to-treat with imperfect compliance) (2021)','https://theeffectbook.net/ch-InstrumentalVariables.html'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 22 Leakage and Interference between Variants and ch. 23 Measuring Long-Term Treatment Effects (2020)','https://experimentguide.com/']]},
{topic:'product', type:'open', id:'pr-north-star', title:'Pick a north-star metric', diff:'Easy',
 prompt:'What north-star metric would you choose for a music streaming app, and why? What could go wrong with it?',
 hint:'A good north star reflects value to users, predicts long-term revenue and is something teams can move.',
 points:['It should reflect value delivered to listeners, track long-term retention and revenue, and be measurable and movable by teams.','Example: weekly listening time per active user, or the number of users who listen on 3 or more days a week.','Pitfalls: time-based metrics can be gamed by autoplay; raw counts can reward low-quality engagement.','Pair it with guardrails: retention, satisfaction signals such as skips and saves, subscription conversion, artist outcomes.','Break it down into input metrics that individual teams own, such as discovery, playlist saves and onboarding.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 6 Organizational Metrics (metrics taxonomy, guardrail metrics, gameability) and ch. 7 Metrics for Experimentation and the OEC (2020)','https://experimentguide.com/'],['Rodden, Hutchinson & Fu, Measuring the User Experience on a Large Scale: User-Centered Metrics for Web Applications (the HEART framework), CHI (2010)','https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/']]},
{topic:'product', type:'open', id:'pr-engagement-vs-revenue', title:'Engagement up, revenue down', diff:'Hard',
 prompt:'A change to feed ranking increased engagement by 4% but reduced ad revenue by 2%. Should the company launch it?',
 hint:'Check the results are trustworthy, understand why it happened, then weigh short-term against long-term value.',
 points:['Confirm both effects are statistically significant and stable over time, and how each metric is defined.','Understand the mechanism: fewer ad impressions, lower ad click rate, or a shift in which users engage.','Short term vs long term: does more engagement improve retention and recover revenue later? Use a long-running holdout to find out.','Put both effects in a common currency, such as the long-term revenue value of engagement.','Check segments: is the revenue drop concentrated somewhere fixable, for example by tuning ad load?','Recommend a decision: launch with ad-load adjustments, or iterate, and agree the trade-off with stakeholders.'],
 refs:[['Hohnhold, O\'Brien & Tang, Focus on the Long-Term: It\'s Better for Users and Business, KDD (2015)','https://research.google/pubs/focus-on-the-long-term-its-better-for-users-and-business/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 7 Metrics for Experimentation and the OEC and ch. 23 Measuring Long-Term Treatment Effects (2020)','https://experimentguide.com/']]},
{topic:'product', type:'open', id:'pr-group-video-calls', title:'Success metrics for group video calls', diff:'Easy',
 prompt:'A messaging app already supports one-to-one video calls and is launching group video calls for up to 8 people. How would you measure whether the launch is a success?',
 hint:'Start from what the feature is for, choose one headline metric, then add funnel, quality and guardrail metrics and say how you would measure the effect.',
 points:['Start from the goal: let groups who already chat together talk live, so success means more connected, retained users rather than raw call minutes.','A headline metric tied to that goal, such as weekly users who take part in a group call with at least 3 people, or the share of active group chats that hold a call each week.','Adoption funnel: users who see the entry point, start a call, and invitees who join; join rate per invite, participants per call and time to first call.','Call quality, which makes or breaks calling: setup success rate, drop rate, join latency, frozen video and audio problems by device and network, very short calls as a failure signal, and post-call ratings.','Repeat use: the share of groups that call again within two weeks, and the effect on overall messaging retention.','Guardrails and cannibalisation: one-to-one calls and group-chat messages (net communication may stay flat), crashes, battery and data complaints, and unwanted calls measured by declines, blocks and reports.','Measurement: a call involves several people, so a user-level A/B test leaks across groups; randomise by group or social cluster, or roll out by country against a holdout.'],
 refs:[['Rodden, Hutchinson & Fu, Measuring the User Experience on a Large Scale: User-Centered Metrics for Web Applications (the HEART framework), CHI (2010)','https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 22 Leakage and Interference between Variants (2020)','https://experimentguide.com/'],['Ugander, Karrer, Backstrom & Kleinberg, Graph Cluster Randomization: Network Exposure to Multiple Universes, KDD (2013)','https://arxiv.org/abs/1305.6979']]},
{topic:'product', type:'open', id:'pr-search-ctr-drop', title:'Search click-through fell after a ranking change', diff:'Medium',
 prompt:'A search engine shipped a new ranking model. The share of searches with at least one click fell from 62% to 58% the following week, but the team that built the model says search quality improved. How would you work out who is right?',
 hint:'Check the comparison is fair, then ask whether fewer clicks could mean users found what they needed faster, and use metrics that measure success directly.',
 points:['Check the number first: the metric\'s definition, logging changes, bot traffic, and whether the launch also changed the page, for example by adding answer boxes.','Compare treatment with control over the same period, from the launch experiment or a holdout, rather than week over week, which mixes in seasonality and shifts in the kinds of queries people run.','Consider good abandonment: if the new model puts the answer in snippets or answer boxes, users succeed without clicking, so lower click-through can mean higher quality.','Use metrics that capture success directly: query reformulation rate, long clicks (dwell above about 30 seconds) versus quick returns to the results page, time to first useful click, and the position of clicks.','Watch the denominator: if the model reduces reformulations, there are fewer searches per task, which moves a per-search rate mechanically; measure success per session or task.','Segment by query type (navigational, informational, head versus tail), locale and device, since a new model is often better on some classes and worse on others.','Add direct comparisons of the rankings: human relevance ratings side by side and interleaving experiments, plus long-term signals such as how often users return to search.'],
 refs:[['Li, Huffman & Tokuda, Good Abandonment in Mobile and PC Internet Search, SIGIR (2009)','https://research.google/pubs/good-abandonment-in-mobile-and-pc-internet-search/'],['Kim, Hassan Awadallah, White & Zitouni, Modeling Dwell Time to Predict Click-level Satisfaction, WSDM (2014)','https://www.microsoft.com/en-us/research/?p=166347'],['Chapelle, Joachims, Radlinski & Yue, Large-Scale Validation and Analysis of Interleaved Search Evaluation, ACM TOIS (2012)','https://www.microsoft.com/en-us/research/publication/large-scale-validation-and-analysis-of-interleaved-search-evaluation/']]},
{topic:'product', type:'open', id:'pr-quarterly-target', title:'Set next quarter\'s target', diff:'Medium',
 prompt:'Weekly active users for a photo-sharing app are 80 million and have grown about 2% a quarter for the past year. Leadership asks you to set next quarter\'s target. How would you do it?',
 hint:'Separate what happens if nobody ships anything new from what planned work adds, then choose a point in the range of outcomes on purpose.',
 points:['Clarify the purpose: a commitment the team must hit or a stretch goal, what it feeds (planning, incentives), and agree the exact metric definition.','Build a baseline forecast with no new work: trend plus seasonality from the same quarter last year, broken into new, retained and resurrected users, with known one-offs removed; 2% growth gives about 81.6 million.','Add planned launches bottom-up, sized from their experiment results but discounted: measured lifts tend to shrink after launch (winner\'s curse, novelty), launches overlap rather than add up, and some will ship late.','Express the result as a range with uncertainty, then place the target deliberately, for example one with roughly a 50% chance of being hit for a stretch goal and a higher chance for a commitment.','Sanity-check against history (the best quarter on record), market saturation and competition, and make sure teams have levers that can move the metric.','Pair the target with guardrails, such as new-user retention and engagement per user, so it is not met with low-quality growth like extra notifications.','Turn it into a weekly path that allows for seasonality, track progress against it, and agree up front when the target would be revisited.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 23 Measuring Long-Term Treatment Effects (novelty effects; why short-term lifts differ from long-term) (2020)','https://experimentguide.com/']]},
{topic:'product', type:'open', id:'pr-marketplace-health', title:'Is the marketplace healthy?', diff:'Hard',
 prompt:'You are the data scientist for a food-delivery app operating in 50 cities. How would you measure whether the marketplace is healthy, and how would you tell whether a given city is short of couriers or short of orders?',
 hint:'Cover each side of the marketplace, then the metrics that show whether supply and demand meet, and look at them by hour and area.',
 points:['Frame it as three sides (customers, restaurants and couriers) that must each get enough value, with a top-level metric such as completed orders or gross order value, paired with delivery quality.','Demand side: conversion from app open to order, order frequency, customer retention, and sensitivity to fees and delivery times.','Supply side: courier online hours, earnings per hour including tips compared with alternatives, utilisation (share of online time spent on deliveries) and courier churn; for restaurants, order volume, preparation time and cancellations.','Balance metrics that show whether the market clears: time to assign a courier, quoted and actual delivery times, orders cancelled or unfilled for lack of a courier, how often surge or busy pricing is on, and courier idle time.','Diagnosis: too few couriers shows as slow assignment, high utilisation, frequent surge, long quoted times driving customers away in the funnel and cancellations; too few orders shows as low utilisation, falling earnings per hour and couriers leaving.','Look by hour and zone, because imbalance is local and temporal: a city can be short of couriers at the dinner peak and oversupplied mid-afternoon, and city averages hide this; compare cities at similar maturity.','Interventions such as courier incentives or pricing affect everyone in the market, so test them with switchback or geo experiments rather than user-level A/B tests.'],
 refs:[['Bojinov, Simchi-Levi & Zhao, Design and Analysis of Switchback Experiments (2020)','https://arxiv.org/abs/2009.00148'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 22 Leakage and Interference between Variants (2020)','https://experimentguide.com/']]},
{topic:'product', type:'open', id:'pr-notification-fatigue', title:'More notifications, more opt-outs', diff:'Medium',
 prompt:'A social app tested sending up to 3 extra push notifications a day about friends\' activity. Over a two-week A/B test, daily active users rose 1.5% in treatment, but the share of users who turned off notifications rose from 2% to 3%. Should it launch?',
 hint:'Ask whether the lift will last, and what turning off notifications costs over the long run.',
 points:['Check the result is real and look at the effect day by day: notification lifts often fade as users get used to them, so a two-week average can overstate the lasting effect.','Opt-outs are a lasting loss: a user who turns off push rarely turns it back on and can no longer be reached by any notification, including the most valuable ones, so the cost builds over time; also check uninstalls.','Measure incrementality, not opens: many sessions started from a notification would have happened anyway, so compare total sessions and retention between arms, and check whether those sessions are meaningful or quick bounces.','Run a long-term holdout over months to measure the sustained effect on active users and retention, and put a value on a reachable user so the opt-out cost can be weighed against the lift.','Segment the effect: lightly engaged or dormant users may gain a lot while heavy users gain little and opt out more, which argues for personalised limits.','Look for a better design: rank candidate notifications by predicted value minus a fatigue cost, send fewer but better ones, cap per user, or use in-app surfaces instead.','Recommend a decision such as launching only to segments with a net benefit, with opt-out rate and long-term holdout results as guardrails.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 23 Measuring Long-Term Treatment Effects (2020)','https://experimentguide.com/'],['Meta Engineering, Improving Instagram notification management with machine learning and causal inference (2022)','https://engineering.fb.com/2022/10/31/ml-applications/instagram-notification-management-machine-learning/']]},
{topic:'product', type:'open', id:'pr-recs-row-value', title:'What is the recommendations row worth?', diff:'Hard',
 prompt:'A video streaming service added a "Recommended for you" row to its home page. Within a month, 30% of all viewing starts come from that row, and the product team calls it a big win. How would you measure the row\'s real value?',
 hint:'Separate what the row captures from what it adds, and separate the value of the slot from the value of the recommendations.',
 points:['A 30% share of starts is attribution, not incrementality: many of those plays would have happened anyway through search, continue watching or other rows.','Measure incrementality with an A/B test or holdout that removes or replaces the row, and compare total viewing hours, sessions and retention, not metrics of the row itself.','Quantify cannibalisation by comparing starts from every other surface between arms; the net effect is the change in total viewing, not the row\'s own count.','Check the quality of the plays it drives: completion rate, hours per start and quick abandons, since a prominent row can generate many low-value starts.','For a subscription service the business outcome is retention, so watch cancellations, and keep a long-running holdout because churn effects take months to appear.','Measure discovery value: viewing of titles new to the user, the share of the catalogue that gets watched, and less reliance on a few popular titles, which is value beyond reshuffling plays.','Separate the slot from the algorithm: test the personalised row against a simple popularity row in the same position, since the top-of-page slot earns traffic whatever it shows.'],
 refs:[['Jannach & Jugovac, Measuring the Business Value of Recommender Systems, ACM TMIS (2019)','https://arxiv.org/abs/1908.08328']]},
{topic:'product', type:'open', id:'pr-fake-account-prevalence', title:'How many accounts are fake?', diff:'Hard',
 prompt:'A social network wants to report what share of its active accounts are fake. Automated classifiers flag some accounts and user reports catch others, but only a small team can review accounts by hand. How would you estimate prevalence and track it over time?',
 hint:'Think about why flagged and reported accounts give a biased estimate, and how to spend a small labelling budget on a sample that is not biased.',
 points:['Define the target: what counts as fake (bots, duplicates, impersonation), and the denominator, for example monthly active accounts, or the share of views or messages that come from fake accounts as a measure of impact.','Flags and reports measure enforcement, not prevalence: they only see what the classifiers or users already catch, and adversaries adapt to avoid them, so they cannot be the estimate.','Label a random sample of active accounts with trained reviewers; prevalence is rare, so size the sample for the precision you need (at about 2% prevalence, a 95% interval of ±0.5 points needs roughly 3,000 accounts).','Use the labelling budget efficiently with stratified sampling on the classifier score: oversample high-score strata, then weight each stratum back by its inverse sampling rate so the estimate stays unbiased, usually with lower variance than a simple random sample of the same size.','Control label quality: clear guidelines, double review of a subset, inter-rater agreement and adjudication of disagreements, since label noise biases the estimate.','Use the labelled sample to measure and calibrate the classifier\'s precision and recall, so the classifier can give a cheap daily trend that is re-anchored by periodic random samples.','Report prevalence with confidence intervals, alongside separate enforcement metrics such as the share of removals caught proactively, and watch for drift as attackers change tactics.'],
 refs:[['Meta Transparency Center, Prevalence (methodology)','https://transparency.meta.com/policies/improving/prevalence-metric/']]},
{topic:'product', type:'open', id:'pr-price-increase', title:'Raise the subscription price?', diff:'Hard',
 prompt:'A video streaming service wants to raise its standard plan from $12 to $14 a month. It has 20 million subscribers on the plan, with 3% monthly churn. How would you assess whether to do it?',
 hint:'Work out the break-even points first, then think about how you would estimate the real response and who reacts most.',
 points:['Break-even on current revenue: each retained subscriber pays 16.7% more ($2 on $12), so revenue holds as long as fewer than 1/7, about 14.3%, of subscribers leave ($240M a month needs at least about 17.1 million subscribers at $14).','Break-even on lifetime value: with value ≈ price / monthly churn, today\'s $12 / 0.03 = $400; at $14 the higher price pays off only if churn stays below 3.5% a month, so a lasting churn rise matters more than the one-off spike.','List the responses to estimate: a churn spike at announcement, persistently higher churn, downgrades to cheaper or ad-supported plans, lower conversion of new sign-ups and trials, and fewer returning subscribers.','Evidence: past price changes in other markets analysed with difference-in-differences against similar markets, plus surveys or conjoint studies, used with caution because stated willingness to pay is optimistic.','Testing: charging existing customers different prices raises fairness and trust problems, so prefer geo tests in comparable markets or tests on new sign-ups, and run them for several billing cycles to see churn properly.','Segment the risk: low-engagement and short-tenure subscribers and price-sensitive markets are most likely to leave; mitigations include notice periods, temporary grandfathering and a cheaper plan as a down-sell.','Recommend with ranges, not a point estimate, consider competitors\' prices and what the extra revenue funds, and set up monitoring of churn by cohort after the change.'],
 refs:[['Huntington-Klein, The Effect, ch. 18 Difference-in-Differences (2021)','https://theeffectbook.net/ch-DifferenceinDifference.html']]},
{topic:'product', type:'open', id:'pr-photo-storage-estimate', title:'Estimate daily photo storage', diff:'Easy',
 prompt:'Estimate how much new storage a photo-sharing app with 500 million daily active users needs each day for uploaded photos. Talk through your assumptions.',
 hint:'Write the answer as a product of a few factors, state each assumption with a reason, multiply, then sanity-check.',
 points:['Clarify scope: photos only (not video), new storage per day, and whether stored copies and resized versions count.','Set up a formula: daily users × share who upload on a given day × photos per uploader × stored size per photo × number of copies.','Make assumptions explicit and reasoned: for example 20% of daily users upload on a given day (100 million people) at about 2 photos each, giving 200 million photos a day.','Size per photo: about 2 MB for a compressed full-size image, plus roughly 25% more for thumbnails and feed-sized versions, so about 2.5 MB, or about 500 TB a day.','Add replication for durability, for example 3 copies, giving about 1.5 PB a day, or roughly half an exabyte a year before growth.','Sanity-check and show sensitivity: name the assumptions that matter most (upload rate, photo size), give a range rather than one number, and mention peak versus average load, growth, deletions and cheaper storage tiers for old photos.'],
 refs:[['Beaver et al., Finding a Needle in Haystack: Facebook\'s Photo Storage, OSDI (2010)','https://www.usenix.org/legacy/event/osdi10/tech/full_papers/Beaver.pdf'],['Muralidhar et al., f4: Facebook\'s Warm BLOB Storage System, OSDI (2014)','https://www.usenix.org/conference/osdi14/technical-sessions/presentation/muralidhar']]},
{topic:'product', type:'open', id:'pr-aha-moment', title:'Is following 10 accounts the aha moment?', diff:'Medium',
 prompt:'At a social network, users who follow at least 10 accounts in their first week are 3 times as likely to be active a month later as those who do not. A product manager wants to push every new user to follow 10 accounts during onboarding. What do you think?',
 hint:'Ask whether following causes retention or just marks the users who were going to stay, and how you would find out.',
 points:['This is correlation, not causation: motivated users both follow more and stay longer, so the threshold may simply mark intent.','Check confounders: acquisition channel, whether the user already has friends on the network, platform and country; see whether the gap holds within these segments, while remembering that adjusting still does not prove causation.','Question the threshold: plot retention against the number of follows to see where gains flatten, weigh how many users reach it against how much it predicts, and be wary of a threshold chosen by searching many cut-offs.','The value probably comes from a relevant feed, not the follow count itself; forcing follows of random accounts may hit the number without creating value (Goodhart\'s law).','Test causally: A/B test onboarding changes that raise follows, such as better suggestions, and judge them on month-one retention; the effect on retention divided by the effect on follows estimates the value of an extra follow (an instrumental-variable view), but only if the change affects retention solely through the number of follows, and only for the users whose follows it changed.','Guardrails: onboarding drop-off from extra friction, unfollows soon after, feed engagement and spam-like following.'],
 refs:[['Huntington-Klein, The Effect, ch. 19 Instrumental Variables (2021)','https://theeffectbook.net/ch-InstrumentalVariables.html']]},
{topic:'product', type:'open', id:'pr-ad-load', title:'Show more ads in the feed?', diff:'Medium',
 prompt:'A social app\'s feed shows one ad for every 10 posts. The ads team proposes one in every 7. How would you evaluate the change?',
 hint:'Weigh short-term revenue against long-term user cost, and think about how the ad auction and advertisers respond.',
 points:['Revenue does not rise in proportion to the extra ad slots (about 43% more per post viewed): more supply in the auction can lower prices, the extra slots fill with weaker ads, and click rates per ad may fall.','User cost: fewer sessions, less time and shallower scrolling, which also means fewer total impressions; these effects build slowly as users learn, so a short test understates them.','Run a user-level A/B test for user effects plus a long-running holdout over months to measure the lasting effect on engagement, retention and revenue.','Advertiser side: treatment and control share the same budgets and auctions, and budget-limited advertisers will not spend more in total, so a user-level test overstates the revenue gain; check advertiser return on spend and consider budget-split designs.','Put both effects in one currency: estimate the long-term revenue value of a unit of engagement and compare it with the revenue gain.','Segment: sensitivity to ads can differ by user group, for example new or light users may react more; consider ad load personalised by tolerance, and a minimum ad quality bar for the extra slots.','Recommend a decision with guardrails such as retention, time spent and ad-related hides or reports.'],
 refs:[['Hohnhold, O\'Brien & Tang, Focusing on the Long-term: It\'s Good for Users and Business, KDD (2015)','https://research.google/pubs/focus-on-the-long-term-its-better-for-users-and-business/'],['Goli, Huang, Reiley & Riabov, Measuring Consumer Sensitivity to Audio Advertising: A Long-Run Field Experiment on Pandora Internet Radio (2024)','https://arxiv.org/abs/2412.05516'],['LinkedIn Engineering, Budget-split testing: a trustworthy and powerful approach to marketplace A/B testing (2021)','https://www.linkedin.com/blog/engineering/infrastructure/budget-split-testing']]},
{topic:'product', type:'open', id:'pr-creator-health', title:'Creator ecosystem health', diff:'Medium',
 prompt:'A short-video app depends on creators to keep the feed fresh. How would you measure the health of its creator ecosystem, and what warning signs would you look for?',
 hint:'Cover how many creators there are, whether they stay, how attention is spread among them and what they get back.',
 points:['Explain why it matters: viewers stay for fresh, varied content, so creator health is a leading indicator of viewer health.','Supply: weekly active creators, uploads per creator, and the funnel from viewer to first upload to repeat creator.','Creator retention by cohort: the share of first-time creators who post again within two weeks, and what predicts it, such as the views and comments their first videos get.','Concentration: the share of views going to the top 1% of creators, and the share of new creators who reach a minimum audience; heavy concentration makes supply fragile and discourages newcomers.','Rewards: views, follower growth, comments and earnings per creator, especially for the middle tier, and churn among high-value creators.','The link to viewers: the share of viewing that goes to recent videos, the variety of creators each viewer watches and viewer satisfaction.','Warning signs include falling new-creator retention, rising concentration, fewer uploads from mid-tier creators and creators moving elsewhere; ranking changes should be tested for effects on both creators and viewers.'],
 refs:[['Burke, Marlow & Lento, Feed Me: Motivating Newcomer Contribution in Social Network Sites, CHI (2009)','https://research.facebook.com/publications/feed-me-motivating-newcomer-contribution-in-social-network-sites/'],['Nandy, Venugopalan, Lo & Chatterjee, A/B Testing for Recommender Systems in a Two-sided Marketplace, NeurIPS (2021)','https://arxiv.org/abs/2106.00762']]},
{topic:'product', type:'open', id:'pr-subscription-churn', title:'Subscription churn went up', diff:'Medium',
 prompt:'Monthly churn on a cloud storage product\'s paid plan rose from 4% to 5% over the last quarter. How would you investigate?',
 hint:'Split churn into its kinds and its mix of subscribers before looking for a product cause.',
 points:['Confirm the definition and the data: how churn is calculated (for example cancellations divided by subscribers at the start of the month), and any change to billing systems or how cancellations are logged.','Split voluntary from involuntary churn: failed payments from expired cards, a payment processor problem or a change to retry logic can explain a large share.','Check for mix shift: new subscribers churn more than long-tenured ones, so a big acquisition push or a promotional cohort coming off its discount can raise churn with no product change; compare churn within tenure cohorts and account for when annual plans renew.','Segment by plan, country, billing channel (web or app store), acquisition channel and usage level.','Look at behaviour before cancelling: storage used, devices syncing and recent activity, support tickets about sync problems, and cancellation survey reasons.','Check internal and external changes: price or quota changes, product releases, outages, and competitors offering more free storage.','Size how much of the 1-point rise each driver explains, then recommend fixes such as better payment retries or win-back offers, and monitor churn by cohort.'],
 refs:[['Fader & Hardie, How to Project Customer Retention, Journal of Interactive Marketing (2007)','https://faculty.wharton.upenn.edu/wp-content/uploads/2012/04/Fader_hardie_jim_07.pdf']]},
{topic:'product', type:'open', id:'pr-active-user-definition', title:'Two definitions of an active user', diff:'Easy',
 prompt:'At a social network, one team counts a daily active user as anyone who opens the app. Another counts only users who view at least 5 posts or send a message. How would you choose between them?',
 hint:'Agree what a good definition needs to do, then test both against those criteria with historical data.',
 points:['Set the criteria: it should reflect real value to the user, predict retention and revenue, be hard to game, be simple to explain and stay comparable over time and across platforms.','Opening the app counts accidental opens and notification taps that bounce straight away, and it can be inflated by sending more notifications.','The stricter definition is closer to value, but its threshold is arbitrary, it misses legitimate light use such as reading messages without sending one, and product changes like larger posts can move it mechanically.','Test both on historical data: how many users differ, which better predicts retention 28 days later, how stable each is, and how each responded to past launches.','A common outcome is to keep a broad definition for reporting consistency and track a stricter "engaged user" metric for product decisions.','Whichever is chosen, document it, backfill its history so trends stay comparable, and review it as the product changes.'],
 refs:[['Rodden, Hutchinson & Fu, Measuring the User Experience on a Large Scale: User-Centered Metrics for Web Applications (HEART), CHI (2010)','https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 6 Organizational Metrics (2020)','https://experimentguide.com/']]},
{topic:'product', type:'open', id:'pr-chart-choice', title:'Pick the right chart', diff:'Easy',
 prompt:'You are preparing charts for a quarterly review at an online marketplace. Which chart would you use for each of these, and what would you avoid?\n\n- Daily sign-ups over the past two years, which have a strong weekly cycle and a December peak.\n- The distribution of order values, which has a long right tail.\n- The share of revenue from three customer segments.\n- Checkout conversion rate in 40 countries.\n- The checkout funnel: visit, add to basket, start checkout, enter payment, order placed.',
 hint:'Match each question to the relationship it asks about (change over time, distribution, part-to-whole, ranking, sequence), then think about which visual encodings people read accurately.',
 points:['Trend with seasonality: a line chart over time; daily data with a weekly cycle is noisy, so show a 7-day moving average or weekly totals, and separate growth from seasonality by comparing with the same period last year or decomposing the series into trend, seasonal and remainder parts.','Distribution: a histogram or density plot, often on a log scale for a long right tail, or box or violin plots when comparing groups; quote the median and percentiles as well as the mean, which the tail pulls upwards.','Part-to-whole with three segments: a pie, a single stacked bar or side-by-side bars can all work for a few parts; pies suit simple fractions and very few slices, and side-by-side bars make the parts easier to compare with each other.','Many categories: a bar chart or dot plot sorted by value rather than alphabetically, with horizontal bars so country names stay readable; small countries have noisy rates, so show sample sizes or confidence intervals.','Funnel: bars for the number of users at each step in order, labelled with step-to-step and overall conversion, ideally beside a comparison period or segment, with every step defined on the same users and time window.','Avoid bars whose axis does not start at zero (bar length must be proportional to the value, so a truncated axis exaggerates differences), dual y-axes (both scales are arbitrary, so crossings and relative slopes are artefacts; use two aligned panels or index both series to 100), and pies with many slices or 3D effects.','Underlying principle: people judge position along a common scale most accurately and angles and areas less accurately (Cleveland and McGill\'s experiments), so prefer dots, bars and lines; give each chart one message, a title that states it, and axis titles with units.'],
 refs:[['Wilke, Fundamentals of Data Visualization, ch. 5 Directory of visualizations (2019)','https://clauswilke.com/dataviz/directory-of-visualizations.html'],['Wilke, Fundamentals of Data Visualization, ch. 17 The principle of proportional ink (2019)','https://clauswilke.com/dataviz/proportional-ink.html'],['Financial Times Visual Journalism Team, Visual Vocabulary','https://github.com/Financial-Times/chart-doctor/tree/main/visual-vocabulary']]},
{topic:'product', type:'num', id:'pr-lie-factor', title:'How much does a truncated axis exaggerate?', diff:'Easy',
 prompt:'A dashboard shows weekly active users as bars: 92 million in March and 96 million in April. The y-axis starts at 90 million.\n\nTufte\'s **lie factor** is the size of an effect shown in the graphic divided by the size of the effect in the data, where the size of an effect is (second value − first value) / first value. What is the lie factor of this chart?', ans:46, tol:0.5,
 hint:'Measure the drawn bars from the axis baseline, not from zero.',
 sol:'Drawn bars start at 90 million, so their heights are 2 and 6. Effect in the graphic = (6 − 2) / 2 = 2, a 200% increase.\nEffect in the data = (96 − 92) / 92 = 4 / 92 ≈ 0.0435, a 4.3% increase.\nLie factor = 2 / (4 / 92) = **46**: the April bar looks three times as tall as March for a 4% rise.\nFix it by starting the bars at zero, or, if the change is the message, show it directly (a dot plot or line with a labelled +4.3%), since dots and lines encode values by position rather than length.',
 refs:[['Wilke, Fundamentals of Data Visualization, ch. 17 The principle of proportional ink (2019)','https://clauswilke.com/dataviz/proportional-ink.html'],['Correll, Bertini & Franconeri, Truncating the Y-Axis: Threat or Menace?, CHI (2020)','https://arxiv.org/abs/1907.02035']]},
{topic:'product', type:'open', id:'pr-dashboard-critique', title:'Critique a weekly dashboard', diff:'Medium',
 prompt:'The weekly business review at a food-delivery app uses a dashboard with:\n\n- 28 tiles, each showing one metric\'s value for this week and nothing else.\n- A bar chart of orders by city whose y-axis starts at 40,000.\n- A tile reading "Average delivery time: 31 minutes".\n- A line chart with revenue on the left axis and active customers on the right axis.\n- Tiles called "Engaged customers" and "Conversion" with no explanation of how they are calculated.\n- Red and green to mark metrics that are down or up.\n\nWhat is wrong with it, and how would you redesign it?',
 hint:'Ask what decision the dashboard supports, then check each element for missing context, distortion or ambiguity.',
 points:['Start from the audience and the decisions: lead with a few headline metrics tied to the goals (a top-level metric, its main drivers and guardrails) and move the rest to drill-down pages; with 28 equal tiles nothing stands out.','Every number needs context: last week, the same week last year (for seasonality), the target or forecast, and a short trend line with a normal range, so readers can tell a real change from noise.','The truncated bar chart exaggerates differences between cities: start bars at zero or use dots, sort cities by value, and consider normalised measures such as growth rate or orders per active customer, since raw counts are dominated by the biggest cities.','A single average delivery time hides the distribution: a skewed tail of very late orders drives complaints, so show the median and 90th percentile or the share of orders later than promised, by city and hour.','The dual-axis chart invites false conclusions, since each axis range is arbitrary and the apparent co-movement and crossings depend on the scales chosen; use two aligned panels or index both series to 100.','Define every metric in a linked glossary: numerator, denominator, time window and exclusions (for example cancelled orders and test accounts), plus its owner and data freshness, so the meeting discusses the business rather than the numbers.','Use colour sparingly and accessibly: red and green are hard to tell apart for many colour-blind readers (about 8% of men), so add arrows or signed labels, colour only changes outside the normal range, and annotate known events such as holidays or outages.'],
 refs:[['Weissgerber, Milic, Winham & Garovic, Beyond Bar and Line Graphs: Time for a New Data Presentation Paradigm, PLOS Biology (2015)','https://journals.plos.org/plosbiology/article?id=10.1371/journal.pbio.1002128'],['Wilke, Fundamentals of Data Visualization, ch. 17 The principle of proportional ink (2019)','https://clauswilke.com/dataviz/proportional-ink.html'],['Wilke, Fundamentals of Data Visualization, ch. 19 Common pitfalls of color use (2019)','https://clauswilke.com/dataviz/color-pitfalls.html']]},
{topic:'product', type:'open', id:'pr-executive-summary', title:'Write the executive summary', diff:'Medium',
 prompt:'You analysed a four-week A/B test at a food-delivery app that replaced a flat delivery fee with a distance-based one. Results:\n\n- Contribution margin per customer: +2.1% (95% interval +0.9% to +3.3%).\n- Orders per customer: −0.8% (95% interval −1.6% to 0.0%).\n- Customers more than 5 km from the restaurant ordered 3% less; they are 15% of customers.\n- Complaints about fees rose slightly.\n\nThe VP of operations has two minutes before deciding whether to roll it out. Write a short executive summary, then explain what you included and why.',
 hint:'Put the recommendation first, then just enough evidence, confidence and risk for the reader to act on it.',
 points:['Lead with the answer: the recommendation in the first sentence (for example, roll out, with a fix or cap for long-distance orders), not a chronological account of the method.','Give the so what in the reader\'s terms: translate the margin lift into money per year and say how it serves the goal the VP owns.','Support it with two or three numbers only: margin up about 2%, orders down slightly, and the long-distance segment down 3%, with everything else in an appendix.','State confidence plainly: a randomised test, so the margin gain is very likely real; the order drop is small and only borderline; say this in words rather than p-values.','Name the main risks and caveats: four weeks may miss slower effects on order frequency and churn, and a segment found after the test should be confirmed before acting on it alone.','Close with the decision and next steps: what you need decided and by when, plus a holdout or monitoring plan with guardrails such as orders per customer, long-distance retention and complaints.','Keep it short and plain: a few sentences, no jargon, at most one simple chart, and a structure the reader can skim.'],
 refs:[['Wilke, Fundamentals of Data Visualization, ch. 29 Telling a story and making a point (2019)','https://clauswilke.com/dataviz/telling-a-story.html']]},
{topic:'product', type:'open', id:'pr-unwelcome-result', title:'The launch the boss expected to win', diff:'Hard',
 prompt:'The head of growth at a music streaming app championed a redesigned onboarding flow and told the company it would lift 30-day retention. Your A/B test on 150,000 new users (75,000 per arm) shows 30-day retention of 41.2% in treatment against 41.0% in control (95% interval for the difference −0.3 to +0.7 points). Onboarding completion rose by 5 points. The head of growth asks you to "find the segments where it worked" before the results go to leadership. How do you handle this, and how do you present it?',
 hint:'Separate checking your work from searching for a win, and think about who should hear the result first and how to frame it.',
 points:['Check your own work first: sample ratio mismatch, assignment and logging, the metric definition, and whether all users had a full 30 days; scrutinise any surprising result, but do not re-analyse only because the result is unwelcome.','Tell the stakeholder privately before any group meeting so they are not surprised in public, and ask what they expected and why; that can surface a real gap in the analysis.','State the result precisely: no detectable effect on 30-day retention, with the interval ruling out lifts above about 0.7 points, compared with the lift that was promised; not "it failed".','Explain what did move: completion rose but did not carry through to retention, which is a useful finding about the mechanism and suggests where to look next.','Handle the segment request honestly: searching many segments after the fact will find some that look significant by chance, so treat any as hypotheses, adjust for multiple comparisons and confirm them in a new test that specifies the segment in advance.','Frame it as normal: most ideas tested in online experiments do not improve the metric they target, so a clear null result is useful learning, and the discussion should be about the idea, not the person.','Offer options with a recommendation, such as keeping the flow if it is cheap to maintain and guardrails are flat, iterating on why completion did not help, or rolling back; do not change the metric, window or exclusions after seeing the data, and document the analysis.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 1 Introduction and Motivation (most ideas fail; the HiPPO) (2020)','https://experimentguide.com/wp-content/uploads/TrustworthyOnlineControlledExperiments_PracticalGuideToABTesting_Chapter1.pdf'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 3 Twyman\'s Law and Experimentation Trustworthiness (2020)','https://experimentguide.com/']]},
{topic:'product', type:'num', id:'pr-size-reorder-button', title:'Size a one-tap reorder button', diff:'Medium',
 prompt:'A food-delivery app is sizing a one-tap button that repeats a past order. Assume:\n\n- 8 million customers order in a typical month, placing 3 orders each on average.\n- 25% of them will use the button in a month.\n- Each customer who uses it places 1.5 orders a month through it.\n- 80% of orders placed through the button would have been placed anyway through the normal flow.\n- The contribution margin is $3 per order.\n\nWhat is the incremental contribution margin per year, in millions of dollars?', ans:21.6, tol:0.1,
 hint:'Multiply through the funnel, and count only the orders the button creates rather than all the orders that pass through it.',
 sol:'Button users: 8M × 25% = 2M a month.\nOrders through the button: 2M × 1.5 = 3M a month.\nIncremental orders: 3M × (1 − 0.8) = 0.6M a month.\nMargin: 0.6M × $3 = $1.8M a month, × 12 = **$21.6M a year**.\nCounting every button order would claim $108M, five times too much. Sanity check: 0.6M extra orders is 2.5% of the 24M monthly orders, a large lift for one button, so the 20% incrementality assumption is the one to test first, for example with an A/B test comparing total orders per customer.'},
{topic:'product', type:'open', id:'pr-size-offline-downloads', title:'What are free-tier downloads worth?', diff:'Hard',
 prompt:'A music streaming app lets only paying subscribers download songs for offline listening. The product team proposes letting free, ad-supported users download a limited number of songs too. Leadership wants to know what this is worth before committing a team. How would you size the opportunity?',
 hint:'Build the value up from users, adoption and behaviour, then subtract what the feature takes away, and say which assumption matters most.',
 points:['Clarify the goal and unit of value: incremental yearly contribution, or listening hours and retention converted to money, over a stated time horizon.','Build a driver tree with each assumption written down: free monthly users × share who would download × extra listening hours per adopter × ads per hour × revenue per ad, plus any retention gain among free users; note that offline ads must be cached and their delivery confirmed later.','Count only incremental listening: some offline plays replace listening that would have happened online anyway, so the gain is net new hours, not all offline hours.','Subtract cannibalisation of the paid tier: downloads are a key reason to subscribe, so estimate lost upgrades (free-to-paid conversions × share driven by downloads × subscriber lifetime value); because a subscriber is worth far more than a free user, this term can outweigh the ad gain.','Anchor assumptions in data: paid users\' download behaviour as an upper bound, logs of failed plays when offline, cancellation and upgrade surveys, connectivity by market, and results from similar launches.','Sanity-check and show uncertainty: compare a top-down view (share of total listening or revenue) with the bottom-up figure, give low, base and high cases, and show which assumption swings the answer most.','Recommend how to reduce the uncertainty before full investment: a limited test, for example capped downloads in a few markets, that measures both listening and upgrade rates, with a decision rule agreed in advance.'],
 refs:[]},
{topic:'product', type:'open', id:'pr-prioritise-opportunities', title:'Four sized opportunities, one quarter', diff:'Medium',
 prompt:'Your team has 20 engineer-weeks next quarter. You have sized four opportunities:\n\n- A, a new recommendation model: $20M a year if it works, 30% chance it works, 20 engineer-weeks.\n- B, a checkout fix: $4M a year, 80% chance, 4 engineer-weeks.\n- C, a loyalty feature: $10M a year, 50% chance, 10 engineer-weeks.\n- D, a pricing-page tweak: $1M a year, 90% chance, 1 engineer-week.\n\nHow would you prioritise them?',
 hint:'Weigh each value by its chance of success and by the effort it needs, then ask what the numbers leave out.',
 points:['Compare expected value, not headline size: A $6M, C $5M, B $3.2M, D $0.9M a year.','Divide by effort to get value per engineer-week: D $0.9M, B $0.8M, C $0.5M, A $0.3M; within 20 weeks, D, B and C together take 15 weeks for about $9.1M expected, against $6M for A alone. This is the logic of impact × confidence ÷ effort scores such as RICE.','Question the inputs: the sizes and probabilities are estimates of differing quality, the largest numbers are often the least certain and effort is often underestimated, so check whether the ranking survives plausible changes.','Look beyond the score: dependencies between projects, strategic fit, time to value (small wins start paying sooner), risk to guardrail metrics and ongoing maintenance cost.','Value of information: use part of the spare capacity to cheaply test the big uncertain bet, for example an offline evaluation or small prototype for A, so its probability is better known before committing 20 weeks.','Balance the portfolio: a score that favours small, certain projects can starve larger bets, so many teams reserve some capacity for them.','After launch, compare realised impact with the estimates to calibrate future sizing and probability estimates.'],
 refs:[['McBride, RICE: Simple prioritization for product managers, Intercom blog (2018)','https://www.intercom.com/blog/rice-simple-prioritization-for-product-managers/']]},
{topic:'product', type:'num', id:'pr-annual-target', title:'Next December\'s target', diff:'Medium',
 prompt:'A food-delivery app is setting a target for monthly ordering customers in December, its peak month. This year January had 9.0 million and December 10.8 million; last December had 9.6 million. Assume the year-over-year growth rate continues if nothing new launches.\n\nTwo launches are planned:\n\n- Launch A raised monthly ordering customers by 4% in an experiment on all customers.\n- Launch B raised them by 2% in an experiment on new customers only, who will be 25% of next December\'s monthly ordering customers.\n\nIn the past, launched features kept about half of the lift measured in their experiments. Treating the launch effects as additive percentages of the baseline, what is your central estimate for next December, in millions?', ans:12.42, tol:0.02,
 hint:'Use the same month a year apart to handle seasonality, then dilute and discount each launch before adding it.',
 sol:'Baseline: year-over-year growth is 10.8 / 9.6 = 1.125, so next December without launches is 10.8 × 1.125 = 12.15M. (January to December, +20%, mixes growth with seasonality and would wrongly give 12.96M.)\nLaunch A: 4% of everyone, halved = 2.0%.\nLaunch B: 2% of the 25% who are new = 0.5% overall, halved = 0.25%.\nCentral estimate: 12.15 × (1 + 0.020 + 0.0025) = 12.15 × 1.0225 ≈ **12.42M**.\nMeasured lifts are discounted because experiments selected for launch tend to overstate their effects (the winner\'s curse) and novelty fades. The target itself is then placed deliberately around this central estimate: above it for a stretch goal, below it for a commitment, with guardrails such as orders per customer and new-customer retention.',
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 1 Introduction and Motivation (summing shipped treatment effects; some appear positive by chance) (2020)','https://experimentguide.com/wp-content/uploads/TrustworthyOnlineControlledExperiments_PracticalGuideToABTesting_Chapter1.pdf'],['Deng, Li, Lu & Ramamurthy, On Post-Selection Inference in A/B Tests (2019)','https://arxiv.org/abs/1910.03788']]},
// ---------- Machine learning ----------
{topic:'ml', type:'open', id:'ml-bias-variance', title:'Bias-variance trade-off', diff:'Easy',
 prompt:'Explain the bias-variance trade-off. How do you tell which one is hurting your model, and what do you do about each?',
 hint:'Define both, then use training versus validation error to diagnose.',
 points:['Bias is error from overly simple assumptions (underfitting); variance is sensitivity to the particular training data (overfitting). For squared-error loss, expected error = bias² + variance + irreducible noise.','Diagnose with learning curves: high training and validation error means bias; low training error with a big gap to validation error means variance.','Fix bias: richer features, a more flexible model, less regularisation, longer training.','Fix variance: more data, regularisation, a simpler model, bagging or ensembles, early stopping, feature selection.','Use cross-validation to choose model complexity.'],
 refs:[['Hastie, Tibshirani & Friedman, The Elements of Statistical Learning, 2nd ed., sec. 7.3 The Bias-Variance Decomposition (2009)','https://hastie.su.domains/ElemStatLearn/'],['James, Witten, Hastie & Tibshirani, An Introduction to Statistical Learning, sec. 2.2.2 The Bias-Variance Trade-Off (2021)','https://www.statlearning.com/'],['scikit-learn User Guide, Validation curves: plotting scores to evaluate models','https://scikit-learn.org/stable/modules/learning_curve.html']]},
{topic:'ml', type:'open', id:'ml-fraud-imbalance', title:'Fraud with 0.1% positives', diff:'Medium',
 prompt:'You are building a fraud model where only 0.1% of transactions are fraud. How do you train and evaluate it?',
 hint:'Start with why accuracy fails, then cover training, thresholds and validation.',
 points:['Accuracy is useless: predicting "not fraud" every time scores 99.9%. Use precision, recall, PR-AUC, or recall at a fixed precision.','Handle imbalance with class weights in the loss, or by undersampling the majority or oversampling the minority (only inside the training folds).','Choose the decision threshold from business costs: missed fraud versus wrongly declined customers.','Split by time, not at random, to avoid leakage and to mimic production; fraud patterns drift.','Useful features: transaction velocity, device, merchant, user history. Account for delayed labels.','Monitor in production, retrain regularly, and route uncertain cases to human review.'],
 refs:[['Saito & Rehmsmeier, The Precision-Recall Plot Is More Informative than the ROC Plot When Evaluating Binary Classifiers on Imbalanced Datasets, PLOS ONE (2015)','https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0118432'],['Le Borgne, Siblini, Lebichot & Bontempi, Reproducible Machine Learning for Credit Card Fraud Detection: Practical Handbook, ch. 5 Validation strategies (2022)','https://fraud-detection-handbook.github.io/fraud-detection-handbook/Chapter_5_ModelValidationAndSelection/ValidationStrategies.html'],['scikit-learn User Guide, Tuning the decision threshold for class prediction','https://scikit-learn.org/stable/modules/classification_threshold.html']]},
{topic:'ml', type:'open', id:'ml-l1-vs-l2', title:'L1 vs L2 regularisation', diff:'Easy',
 prompt:'What is the difference between L1 and L2 regularisation, and when would you use each?',
 hint:'Compare the penalties, then what each does to the weights.',
 points:['Both add a penalty to the loss to reduce overfitting: L1 adds λΣ|w|, L2 adds λΣw².','L1 pushes some weights exactly to zero, giving sparse models and built-in feature selection; L2 shrinks all weights smoothly.','Geometric intuition: the L1 constraint region is a diamond whose corners lie on the axes.','L2 handles correlated features better by spreading weight; L1 tends to pick one of them. Elastic net combines both.','Bayesian view: L2 corresponds to a Gaussian prior, L1 to a Laplace prior. Scale features before regularising.'],
 refs:[['James, Witten, Hastie & Tibshirani, An Introduction to Statistical Learning, sec. 6.2 Shrinkage Methods (2021)','https://www.statlearning.com/'],['Hastie, Tibshirani & Friedman, The Elements of Statistical Learning, 2nd ed., sec. 3.4 Shrinkage Methods (2009)','https://hastie.su.domains/ElemStatLearn/'],['Zou & Hastie, Regularization and Variable Selection via the Elastic Net, JRSS Series B (2005)','https://academic.oup.com/jrsssb/article/67/2/301/7109482']]},
{topic:'ml', type:'open', id:'ml-precision-or-recall', title:'Precision or recall?', diff:'Easy',
 prompt:'For a spam filter and for a cancer screening test, would you favour precision or recall? Explain the trade-off.',
 hint:'Ask which mistake is more expensive in each case.',
 points:['Precision = TP / (TP + FP); recall = TP / (TP + FN). Moving the decision threshold trades one for the other.','Spam filter: favour precision, because sending a real email to spam (a false positive) is costly.','Cancer screening: favour recall, because missing a cancer (a false negative) is far worse, and follow-up tests weed out false positives.','Set the threshold from the costs of each error; use F1 or Fβ when you need one number, and PR curves to compare models.'],
 refs:[['Google, Machine Learning Crash Course, Classification: Accuracy, recall, precision, and related metrics','https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall'],['scikit-learn User Guide, Tuning the decision threshold for class prediction','https://scikit-learn.org/stable/modules/classification_threshold.html']]},
{topic:'ml', type:'open', id:'ml-forest-vs-boosting', title:'Random forest vs gradient boosting', diff:'Medium',
 prompt:'Compare random forests and gradient boosting. When would you choose each?',
 hint:'Bagging versus boosting: how the trees are built and what kind of error each reduces.',
 points:['Both are tree ensembles. A random forest uses bagging: deep trees trained independently on bootstrap samples, considering a random subset of features at each split, then averaged, which reduces variance.','Gradient boosting trains shallow trees one after another, each fitting the errors (gradients) of the ensemble so far, which mainly reduces bias.','Boosting is often more accurate on tabular data when well tuned, though on many problems the two perform similarly. It is more sensitive to hyperparameters (learning rate, depth, number of trees) and can overfit as trees are added, so choose the number of trees by early stopping or cross-validation.','Random forests are robust with little tuning, train in parallel, and give out-of-bag error estimates.','Common implementations: XGBoost, LightGBM, CatBoost.'],
 refs:[['James, Witten, Hastie & Tibshirani, An Introduction to Statistical Learning, sec. 8.2 Bagging, Random Forests, Boosting, and Bayesian Additive Regression Trees (2021)','https://www.statlearning.com/'],['Hastie, Tibshirani & Friedman, The Elements of Statistical Learning, 2nd ed., ch. 10 Boosting and Additive Trees and ch. 15 Random Forests (2009)','https://hastie.su.domains/ElemStatLearn/']]},
{topic:'ml', type:'open', id:'ml-data-leakage', title:'Great offline, poor in production', diff:'Medium',
 prompt:'Your churn model has an AUC of 0.98 offline but performs poorly in production. What might have happened?',
 hint:'An AUC that high usually means the model saw something it shouldn\'t have.',
 points:['Target leakage: features that encode the outcome or are only known after it, such as an account-closed date or a cancellation survey.','Temporal leakage: a random split instead of a time-based split, or features computed with future data.','Preprocessing leakage: scaling, imputation, target encoding or oversampling fitted on all the data before splitting.','The same users appearing in both training and test sets.','Training-serving skew: features computed differently in production, or not available at prediction time; data drift since training.','Fix with time-based validation, an audit of when each feature is available, pipelines fitted only on training folds, and monitoring.'],
 refs:[['scikit-learn User Guide, Common pitfalls and recommended practices: Data leakage','https://scikit-learn.org/stable/common_pitfalls.html'],['Kapoor & Narayanan, Leakage and the Reproducibility Crisis in ML-based Science, Patterns (2023)','https://arxiv.org/abs/2207.07048'],['Zinkevich, Rules of Machine Learning: Best Practices for ML Engineering, rules 29-37 on training-serving skew','https://developers.google.com/machine-learning/guides/rules-of-ml']]},
{topic:'ml', type:'open', id:'ml-embeddings', title:'What an embedding is and how it is used', diff:'Easy',
 prompt:'What is an embedding? Explain how the search team at an online marketplace could learn item embeddings and use them for search and recommendations.',
 hint:'Define the idea, then cover how embeddings are learnt, what they are used for and the practical catches.',
 points:['An embedding is a dense, low-dimensional learnt vector for an entity (word, item, user, query) placed so that similar entities are close, measured by dot product or cosine similarity. It replaces a sparse one-hot encoding of a high-cardinality ID.','They are learnt as a by-product of a training task: word2vec-style models on co-occurrence (items viewed in the same session treated like words in a sentence), matrix factorisation of user-item interactions, or two-tower models trained with a contrastive loss on query-item or user-item pairs (engaged items as positives, in-batch or sampled negatives). Pretrained text and image encoders are another source.','Retrieval: embed the query or user and find the nearest item vectors with approximate nearest neighbour search (e.g. HNSW graphs or product quantisation), which returns candidates from millions of items within milliseconds.','Semantic matching: queries and items share one space, so "sofa" can match "couch" with no word overlap. Often combined with lexical retrieval such as BM25 in a hybrid system.','Other uses: "similar items" modules, features for a downstream ranking model, clustering and near-duplicate detection.','Practical issues: vectors from different training runs are not comparable, so re-index everything together; new items with no interactions need content-based encoders; evaluate with recall@k offline and an online test; embeddings can absorb popularity bias from the training data.'],
 refs:[['Google, Machine Learning Crash Course: Embeddings','https://developers.google.com/machine-learning/crash-course/embeddings'],['Mikolov, Chen, Corrado & Dean, Efficient Estimation of Word Representations in Vector Space (2013)','https://arxiv.org/abs/1301.3781'],['Huang et al., Embedding-based Retrieval in Facebook Search (KDD 2020)','https://arxiv.org/abs/2006.11632']]},
{topic:'ml', type:'open', id:'ml-missing-data', title:'Handling missing values', diff:'Easy',
 prompt:'You are training a churn model for a cloud storage product. 30% of users have no value for `company_size` and 2% have no value for `days_since_last_login`. How would you handle the missing data?',
 hint:'Find out why values are missing before choosing between dropping, imputing and letting the model handle them.',
 points:['First ask why the values are missing: completely at random, at random given other features, or not at random. Missingness is often informative; a missing company size may simply mean a personal account. Compare churn rates for rows with and without the value.','Check the pattern: which features and segments, whether it changed over time (a pipeline bug?), and whether the value will also be missing at prediction time.','Dropping rows is only safe when few rows are affected and missingness is random; otherwise it biases the sample and wastes data. Drop a feature only if it is mostly missing and carries no signal.','Simple imputation: median or mode for numeric values, an explicit "unknown" category for categorical ones, plus a binary missing-indicator feature so the model can use the fact that the value was missing.','Model-based imputation (k-nearest neighbours, iterative imputation such as MICE) when missingness depends on other observed features. Many gradient boosting libraries (XGBoost, LightGBM) handle missing values natively by learning which branch they go down.','Fit imputers on the training data only, inside the modelling pipeline, to avoid leakage, and apply exactly the same transformation at serving time. Compare strategies on validation performance.'],
 refs:[['van Buuren, Flexible Imputation of Missing Data, 2nd ed., sec. 1.2 Concepts of MCAR, MAR and MNAR (2018)','https://stefvanbuuren.name/fimd/sec-MCAR.html'],['scikit-learn User Guide, Imputation of missing values','https://scikit-learn.org/stable/modules/impute.html'],['XGBoost documentation, Frequently Asked Questions (handling missing values)','https://xgboost.readthedocs.io/en/stable/faq.html']]},
{topic:'ml', type:'open', id:'ml-ranking-metrics', title:'NDCG, MAP or MRR?', diff:'Easy',
 prompt:'The search team at an online marketplace asks which offline metric to use for its ranking model: MRR, MAP or NDCG. Explain each and when you would pick it.',
 hint:'Define each metric, then match it to the kind of relevance labels and to what the user is trying to do.',
 points:['MRR (mean reciprocal rank): the average over queries of 1/rank of the first relevant result. It suits tasks with one right answer, such as navigational search or looking up a known item, and ignores everything after the first hit.','MAP (mean average precision): for each query, average the precision@k at the rank k of each relevant result (usually dividing by the total number of relevant items), then average over queries. It uses binary relevance and rewards ranking all relevant items high, so it suits tasks where users want many relevant results.','NDCG@k: graded relevance gains discounted by log2(rank + 1), divided by the DCG of the ideal ordering so it lies between 0 and 1 and is comparable across queries. It suits graded labels (purchase > add to cart > click) and pages where the top few slots matter most.','All three are position-aware, unlike precision@k and recall@k, which ignore the order within the top k.','Choose k to match what users actually see, and choose the metric from the label type (binary or graded) and the user task; report more than one.','Caveats: the metric is only as good as the relevance labels (human judgements vs clicks, which carry position bias), queries with no relevant results must be handled consistently, and the offline metric should be checked against online outcomes from past launches.'],
 refs:[['Manning, Raghavan & Schütze, Introduction to Information Retrieval, sec. 8.4 Evaluation of ranked retrieval results (2008)','https://nlp.stanford.edu/IR-book/html/htmledition/evaluation-of-ranked-retrieval-results-1.html'],['Joachims, Swaminathan & Schnabel, Unbiased Learning-to-Rank with Biased Feedback (WSDM 2017)','https://arxiv.org/abs/1608.04468']]},
{topic:'ml', type:'num', id:'ml-ndcg-calc', title:'Compute NDCG@5', diff:'Medium',
 prompt:'A search engine for an online marketplace shows five results for a query. Human raters scored their relevance from 0 to 3. In the order shown, the scores are 2, 3, 0, 1, 2. These are the only judged results for this query.\n\nCompute NDCG@5, using DCG = Σ rel_i / log2(i + 1), where i is the position starting at 1.', ans:(2 + 3/Math.log2(3) + 1/Math.log2(5) + 2/Math.log2(6)) / (3 + 2/Math.log2(3) + 1 + 1/Math.log2(5)), tol:0.005,
 hint:'Compute DCG for the order shown, then for the same scores sorted from best to worst, and divide.',
 sol:'Discounts log2(i + 1) for positions 1 to 5: 1, 1.585, 2, 2.322, 2.585.\n\nDCG (shown order 2, 3, 0, 1, 2) = 2/1 + 3/1.585 + 0/2 + 1/2.322 + 2/2.585 = 2 + 1.893 + 0 + 0.431 + 0.774 = 5.097.\n\nIdeal order 3, 2, 2, 1, 0: IDCG = 3/1 + 2/1.585 + 2/2 + 1/2.322 + 0 = 3 + 1.262 + 1 + 0.431 = 5.693.\n\nNDCG@5 = 5.097 / 5.693 = **0.895**.\n\nAnother common form uses gain 2^rel − 1 instead of rel, which weights highly relevant results more; always state which one you use.'},
{topic:'ml', type:'open', id:'ml-cold-start', title:'Cold start for users and items', diff:'Easy',
 prompt:'A music streaming app recommends songs with collaborative filtering. What would you recommend to a brand-new user, and how would you make sure newly released songs get recommended?',
 hint:'Explain why collaborative filtering fails here, then treat new users and new items separately, and finish with exploration and evaluation.',
 points:['Collaborative filtering learns from the interaction history, so new users and new items have no interactions and no learnt embedding to score them with.','New users: start with popular or trending songs for their country, language, device and sign-up channel; ask for favourite genres or artists during onboarding; and react quickly to the first few plays and skips with session-based or real-time updates.','New items: use content features (audio features, genre, artist, release metadata, text or audio embeddings) to place the song near similar songs, for example with a model trained to predict collaborative embeddings from content; draw on the artist\'s existing audience.','Use a hybrid model in which content and context features sit alongside ID embeddings, so the model can score items with no history and the ID signal takes over as data accumulates.','Explore: reserve a small share of impressions for new songs (epsilon-greedy, Thompson sampling or a freshness boost) to collect feedback; without it the feedback loop never shows them.','Evaluate cold-start segments separately (new users\' early retention, new songs\' plays and time to first listens) and track catalogue coverage, not just the overall metric.'],
 refs:[['Google, Recommendation Systems course: Collaborative filtering advantages & disadvantages','https://developers.google.com/machine-learning/recommendation/collaborative/summary'],['van den Oord, Dieleman & Schrauwen, Deep content-based music recommendation (NeurIPS 2013)','https://papers.nips.cc/paper/2013/hash/b3ba8f1bee1238a2f37603d90b58898d-Abstract.html'],['Li, Chu, Langford & Schapire, A Contextual-Bandit Approach to Personalized News Article Recommendation (WWW 2010)','https://arxiv.org/abs/1003.0146']]},
{topic:'ml', type:'open', id:'ml-calibration', title:'Calibration and when it matters', diff:'Medium',
 prompt:'What does it mean for a classifier to be well calibrated? The ads team at a search engine uses a click-prediction model in its auction. Explain why calibration matters there, and how you would check and fix it.',
 hint:'Separate calibration from ranking quality, then explain when the probability itself is used, and how to measure and repair it.',
 points:['A model is calibrated when, among cases given a predicted probability p, a fraction p are actually positive. This is separate from discrimination: AUC is unchanged by any strictly increasing transformation of the scores, so a model can rank well and still be badly calibrated.','It matters when the probability itself is used, not just the order. In an ads auction, ads are ranked by bid × predicted click rate and prices depend on it, so miscalibration changes who wins and what advertisers pay. It also matters for expected-value decisions, thresholds set from costs, and combining outputs from several models.','Common causes: negative downsampling or class weights (if negatives were kept at rate w, correct with q = p / (p + (1 − p) / w)), models whose scores are not trained as probabilities (SVM margins, naive Bayes, random forests, boosting with exponential loss) and overconfident neural networks, overfitting, and distribution shift after training.','Check with a reliability diagram (bin the predictions and compare the mean prediction with the observed rate in each bin), log loss or Brier score, expected calibration error, and the ratio of total predicted clicks to actual clicks, overall and by segment such as advertiser, ad position and device.','Fix with Platt scaling (a logistic regression on the score), isotonic regression (more flexible but needs more data) or temperature scaling for neural networks, fitted on held-out data rather than the training set.','Monitor calibration after every retrain and over time, because drift breaks it even when ranking quality holds.'],
 refs:[['scikit-learn User Guide, Probability calibration','https://scikit-learn.org/stable/modules/calibration.html'],['He et al., Practical Lessons from Predicting Clicks on Ads at Facebook, ADKDD (2014)','https://ai.meta.com/research/publications/practical-lessons-from-predicting-clicks-on-ads-at-facebook/'],['McMahan et al., Ad Click Prediction: a View from the Trenches, KDD (2013)','https://research.google/pubs/ad-click-prediction-a-view-from-the-trenches/']]},
{topic:'ml', type:'open', id:'ml-feature-importance', title:'Explaining a model: permutation importance vs SHAP', diff:'Medium',
 prompt:'Product managers ask which factors drive the predictions of your gradient-boosted churn model for a subscription video streaming service. Compare the model\'s built-in feature importance, permutation importance and SHAP values, and explain the pitfalls of each.',
 hint:'Describe how each is computed, what each answers, and what goes wrong with correlated features and causal readings.',
 points:['Built-in (gain or split-count) importance comes free from the trees, but it is computed on the training data, the gain and split-count versions can disagree, and impurity-based measures tend to favour continuous and high-cardinality features.','Permutation importance: the drop in a validation metric when one feature\'s values are shuffled. It is model-agnostic and measured on held-out data, but it is noisy (repeat the shuffles). With correlated features the model can fall back on the correlated partner, so both can look less important than they are, while the unrealistic rows that shuffling creates force the model to extrapolate, which can also inflate scores.','SHAP values come from Shapley values in game theory: each prediction is split additively into feature contributions that sum to the prediction minus the average prediction. They give local explanations, a global ranking by mean |SHAP|, and dependence plots that show direction; TreeSHAP computes them exactly and quickly for tree models.','SHAP pitfalls: with correlated features, credit is shared or shifted depending on the background data and on whether the interventional or conditional version is used; values are often on the log-odds scale; and they explain the model, not the world.','Importance is not causation: a feature can predict churn because it is a symptom (fewer logins before cancelling). Deciding what to change in the product needs experiments or causal analysis.','Good practice: group correlated features and measure or permute them together, check that the rankings are stable across retrains or bootstrap samples, and present the direction of effects, not just a ranked list.'],
 refs:[['scikit-learn User Guide, Permutation feature importance','https://scikit-learn.org/stable/modules/permutation_importance.html'],['Lundberg & Lee, A Unified Approach to Interpreting Model Predictions, NeurIPS (2017)','https://arxiv.org/abs/1705.07874'],['Molnar, Interpretable Machine Learning, chapters on permutation feature importance and SHAP','https://christophm.github.io/interpretable-ml-book/feature-importance.html']]},
{topic:'ml', type:'open', id:'ml-skewed-target-loss', title:'Loss for a skewed target like revenue', diff:'Medium',
 prompt:'You need to predict each customer\'s spend over the next 90 days for an online marketplace. Most customers spend nothing and a few spend thousands. Which loss function and model set-up would you choose, and why?',
 hint:'Start from the shape of the target and how the prediction will be used, then compare transforms, two-part models and distribution-based losses.',
 points:['The target is zero-inflated with a heavy right tail. Plain squared error is dominated by a few big spenders and gives unstable fits. Ask how the prediction is used: ranking customers for a campaign only needs a good order, while forecasting total revenue needs an unbiased mean.','Training on log(1 + y) with squared error tames the tail, but it estimates something closer to a geometric mean; transforming back with exp(pred) − 1 underestimates the mean (retransformation bias), so totals come out too low unless corrected, for example with a smearing estimate.','Two-part (hurdle) model: expected spend = P(spend > 0) × E[spend | spend > 0], with a classifier for the first part and a regression for the second, for example with a gamma or log-normal model on the positive amounts.','Distribution-based losses: Tweedie deviance with power between 1 and 2 (compound Poisson-gamma) handles exact zeros and a skewed positive part with a log link, and gradient boosting libraries support it; Poisson deviance (which accepts non-integer values) is an alternative. These target the mean. Gamma deviance needs strictly positive targets, so it suits only the positive part of a two-part model.','Absolute error targets the median, which is 0 here when most customers spend nothing, so it is useless for revenue; Huber loss reduces the pull of outliers; quantile loss is for upper or lower bounds.','Evaluate in line with the use: bias of total predicted vs actual spend overall and by segment, calibration by decile of prediction, deviance or MAE, and lift or Gini if the goal is targeting.'],
 refs:[['scikit-learn User Guide, Generalized Linear Models (Tweedie, Poisson and Gamma deviances)','https://scikit-learn.org/stable/modules/linear_model.html#generalized-linear-models'],['scikit-learn example, Tweedie regression on insurance claims (frequency × severity vs compound Poisson-gamma)','https://scikit-learn.org/stable/auto_examples/linear_model/plot_tweedie_regression_insurance_claims.html'],['LightGBM documentation, Parameters: objective (tweedie, poisson, gamma, huber, quantile)','https://lightgbm.readthedocs.io/en/latest/Parameters.html']]},
{topic:'ml', type:'open', id:'ml-clustering-eval', title:'Is this customer segmentation any good?', diff:'Medium',
 prompt:'The marketing team at a music streaming app wants you to segment subscribers with k-means on their usage data. How would you choose the number of clusters, and how would you judge whether the segmentation is any good?',
 hint:'Cover data preparation, internal metrics, stability, and whether the segments are interpretable and useful to the business.',
 points:['Prepare the data: pick features that match the business goal, scale them (k-means uses Euclidean distance, so large-scale features dominate), log-transform skewed usage counts, reduce redundant correlated features (e.g. with PCA), and deal with outliers, which pull centroids.','Internal metrics to guide k: within-cluster sum of squares with the elbow method, the silhouette score (from −1 to 1, comparing cohesion with separation), Davies-Bouldin or Calinski-Harabasz. They guide the choice rather than settle it, and they favour compact, roughly spherical clusters.','Stability: rerun with different seeds (k-means++ initialisation), on bootstrap samples and on different time periods, and compare assignments with the adjusted Rand index. Segments that move around are unlikely to reflect real structure.','Interpretability: profile each cluster (size, centroid, distinguishing features), give it a name, and avoid tiny or near-duplicate clusters.','External validation: check that the segments differ on outcomes not used to build them, such as churn, lifetime value or response to past campaigns.','Usefulness: each segment should call for a different action. Ultimately test it, e.g. an A/B test of segment-targeted campaigns against a single campaign. If k-means assumptions fail, consider Gaussian mixtures, HDBSCAN, hierarchical clustering or k-prototypes for categorical data.'],
 refs:[['scikit-learn User Guide, Clustering: K-means and Clustering performance evaluation','https://scikit-learn.org/stable/modules/clustering.html#clustering-performance-evaluation'],['von Luxburg, Clustering Stability: An Overview, Foundations and Trends in Machine Learning (2010)','https://arxiv.org/abs/1007.1075'],['James, Witten, Hastie & Tibshirani, An Introduction to Statistical Learning, sec. 12.4 Clustering Methods (2021)','https://www.statlearning.com/']]},
{topic:'ml', type:'open', id:'ml-drift-monitoring', title:'Monitoring a model in production', diff:'Medium',
 prompt:'Six months ago you deployed a model at an online marketplace that predicts whether an order will be returned. Returns are only known up to 30 days after delivery. How would you monitor the model, and how would you detect and respond to drift?',
 hint:'Separate data quality, input drift, prediction drift and performance, and deal with the delayed labels.',
 points:['Name the failure types: data (covariate) drift where P(X) changes, concept drift where P(y | X) changes, label shift where the base rate changes, and pipeline bugs, which are a frequent cause of sudden breaks.','Data quality checks on every feature: schema, null rate, range, category cardinality, volume and freshness, plus parity between the features computed online and those used in training.','Distribution drift: compare live feature and prediction-score distributions with a training-time reference using population stability index (PSI), Kolmogorov-Smirnov tests or Jensen-Shannon divergence. With large volumes tests flag trivial shifts, so alert on effect size, sustained shifts and important features.','Performance once labels arrive: AUC, log loss and calibration by segment, with the 30-day label delay in mind. Until then, watch proxies such as the score distribution and the predicted return rate against the historical rate.','Slice by segment (new categories, regions, sellers) and track the business metric the model drives, because averages hide local breakage.','Respond: find the root cause (bug or real shift), retrain on recent data on a schedule or when triggered, validate the new model against the current one on recent data (shadow mode or champion-challenger) before promoting, and keep a fallback. Version data, features and models so results can be reproduced.'],
 refs:[['Breck, Cai, Nielsen, Salib & Sculley, The ML Test Score: A Rubric for ML Production Readiness and Technical Debt Reduction (2017)','https://research.google/pubs/pub46555/'],['Rabanser, Günnemann & Lipton, Failing Loudly: An Empirical Study of Methods for Detecting Dataset Shift (NeurIPS 2019)','https://arxiv.org/abs/1810.11953'],['Zinkevich, Rules of Machine Learning, rules 8-10 and 29-37 (Google)','https://developers.google.com/machine-learning/guides/rules-of-ml']]},
{topic:'ml', type:'open', id:'ml-eta-features', title:'Features for delivery-time prediction', diff:'Medium',
 prompt:'A food-delivery app shows customers an estimated delivery time when they place an order. How would you build the model: what features would you use, and how would you train and evaluate it?',
 hint:'Break delivery time into its stages, build features for each from what is known at order time, then pick a loss that reflects the cost of being late.',
 points:['Decompose the target: food preparation, courier assignment and travel to the restaurant, waiting at pickup, travel to the customer and the hand-over. Model the stages separately or build features for each into one model.','Restaurant and order features: number and type of items, the restaurant\'s historical preparation time at this hour and day (rolling means and percentiles), and its current queue of open orders.','Real-time marketplace features: available couriers nearby, orders in progress, the courier-to-order ratio and recent delays in the area, all computed as of order time.','Route and context features: road distance and travel time from a routing engine (not straight-line distance), time of day, day of week, holidays, weather and traffic, plus drop-off history at that address or building.','Avoid leakage: only use information available when the estimate is shown (not the courier assigned later or the actual pickup time), build aggregates with point-in-time-correct joins, and split by time.','Loss and evaluation: being late usually hurts more than being early, so consider quantile loss or showing a range; report MAE, the share of orders within a few minutes of the estimate, mean signed error (bias) and the late rate, by distance, city and peak hours.','Test online, because the estimate changes behaviour: too short raises lateness and complaints, too long loses orders. Measure conversion, lateness and satisfaction in an A/B test.'],
 refs:[['Uber Engineering, DeepETA: How Uber Predicts Arrival Times Using Deep Learning (2022)','https://www.uber.com/en-US/blog/deepeta-how-uber-predicts-arrival-times/'],['Zhang et al. (DoorDash), Next-Generation ETA Prediction: Uncertainty-Aware Probabilistic Multi-Task Modeling for On-Demand Delivery (2026)','https://arxiv.org/abs/2612.13759']]},
{topic:'ml', type:'open', id:'ml-metric-anomalies', title:'Alerting on unusual metric movements', diff:'Medium',
 prompt:'A social network tracks thousands of hourly metrics, such as sign-ups and posts by country and platform. Only a handful of past incidents have been labelled. Design a system that alerts the team when a metric behaves abnormally.',
 hint:'Model what each series should look like, decide when a deviation is worth an alert, and use the few labels to tune and evaluate.',
 points:['Define what is worth an alert and the cost of misses against false alarms; alert fatigue is a common way these systems fail. With few labels, the approach is mostly unsupervised.','Model the expected value, including trend, daily and weekly seasonality and holidays: for example the same hour last week, seasonal decomposition (STL) or exponential smoothing. Flag points outside a prediction interval. A plain z-score on raw values fails on seasonal data.','Use robust statistics (median and MAD instead of mean and standard deviation) and exclude past incidents from the baseline so that old anomalies do not widen the thresholds.','Control false alarms across thousands of series: require persistence over several points, a minimum absolute change and volume, thresholds tuned per series, and ranking by impact. Alert at aggregate levels and then drill down to find the slice responsible.','Check the data first: late or missing data and logging changes cause many alerts, so monitor freshness and completeness separately from real behaviour changes.','Use the labels for tuning and evaluation: measure precision and recall on past incidents and on synthetic anomalies injected into history, and collect feedback from alert triage to build more labels. Multivariate methods (isolation forest, autoencoders) can catch joint anomalies.'],
 refs:[['Hochenbaum, Vallis & Kejariwal, Automatic Anomaly Detection in the Cloud Via Statistical Learning (2017)','https://arxiv.org/abs/1704.07706'],['Hyndman & Athanasopoulos, Forecasting: Principles and Practice (3rd ed.), sec. 3.6 STL decomposition','https://otexts.com/fpp3/decomposition.html#sec-stl']]},
{topic:'ml', type:'open', id:'ml-offline-online-gap', title:'Offline metric up, A/B test flat', diff:'Hard',
 prompt:'Your new ranking model for the restaurant list in a food-delivery app raises offline AUC from 0.80 to 0.82, but the A/B test shows no change in orders per user. What could explain this, and what would you do next?',
 hint:'Check the experiment, then the gap between the offline metric and the online goal, then the data and serving pipeline.',
 points:['Check the experiment first: power for the size of effect expected, sample ratio mismatch, whether treatment users were actually served the new model, dilution (how many sessions reach the changed surface) and duration.','Metric mismatch: AUC over all impressions compares pairs across users and positions, while users only see the top few results. A gain in global AUC may come from ordering items low in the list or across users, which does not change what anyone sees. Per-session metrics such as NDCG@k on orders fit better.','Logged data reflects the old model: it only contains items the old model showed, with position bias, so offline gains may not transfer. Off-policy evaluation or interleaving gives a better read.','Training-serving skew: features computed differently online, stale features, or timeouts that fall back to defaults. Log online features and scores and compare them with offline replays for the same requests.','Real but small effects: measure how often the top results actually change. Downstream rules or re-ranking may override the model, and the model may shift orders between restaurants without adding orders overall.','The offline gain may be noise or leakage: check its confidence interval and evaluate on a later time window.','Next steps: look at intermediate metrics (click-through on top slots, conversion per session) and segments, use interleaving for sensitivity, and align the offline metric with the online goal by tracking how offline and online results agreed on past launches.'],
 refs:[['Zinkevich, Rules of Machine Learning, rules 29-39 (Google)','https://developers.google.com/machine-learning/guides/rules-of-ml'],['Chapelle, Joachims, Radlinski & Yue, Large-Scale Validation and Analysis of Interleaved Search Evaluation (ACM TOIS 2012)','https://www.microsoft.com/en-us/research/publication/large-scale-validation-and-analysis-of-interleaved-search-evaluation/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 21 Sample Ratio Mismatch (2020)','https://experimentguide.com/']]},
{topic:'ml', type:'open', id:'ml-position-bias', title:'Position bias and feedback loops', diff:'Hard',
 prompt:'A social network trains its feed-ranking model on logged impressions: posts a user clicked are positives and posts shown but not clicked are negatives. What biases does this training data have, and how would you correct for them?',
 hint:'Name the biases, explain how they feed back into the next model, then cover estimating and correcting them and evaluating without them.',
 points:['Position bias: posts shown higher get more clicks whatever their relevance, because users look at top positions more. A naive model learns what the old ranker put at the top, not what users value.','Selection bias and the feedback loop: only posts the previous model chose to show get labels, so each new model is trained on its predecessor\'s choices and tends to reinforce them, which can make popular content richer and shrink diversity.','Not clicked is not the same as not relevant: the user may never have seen the post. Use viewport impressions (actually on screen) as negatives rather than everything that was loaded.','Estimate position bias with small randomised experiments, such as randomly swapping the posts at two positions on a slice of traffic, or with click models based on the examination hypothesis: P(click) = P(examined | position) × P(relevant).','Correct it with inverse propensity weighting (weight each click by 1 / P(examined at its position)), or by including position as a training feature (or a separate shallow tower) and fixing it to a constant at serving time.','Break the loop with exploration traffic (epsilon-greedy or Thompson sampling) and log serving propensities, so off-policy estimators such as inverse propensity scoring or doubly robust can evaluate new policies.','Offline metrics computed on the same biased logs inherit the bias; evaluate on randomised traffic or with online A/B tests and interleaving.'],
 refs:[['Joachims, Swaminathan & Schnabel, Unbiased Learning-to-Rank with Biased Feedback (WSDM 2017)','https://arxiv.org/abs/1608.04468'],['Wang, Golbandi, Bendersky, Metzler & Najork, Position Bias Estimation for Unbiased Learning to Rank in Personal Search (WSDM 2018)','https://research.google/pubs/pub46485/'],['Zinkevich, Rules of Machine Learning, rule 36: avoid feedback loops with positional features (Google)','https://developers.google.com/machine-learning/guides/rules-of-ml']]},
{topic:'ml', type:'open', id:'ml-video-recs', title:'Design a video recommender', diff:'Hard',
 prompt:'Design the system that recommends videos on the home page of a video streaming service with millions of videos and tens of millions of users. Walk through the architecture, the model, the features and how you would measure success.',
 hint:'Agree the objective, then go through candidate generation, ranking and re-ranking, the training data, and offline and online evaluation.',
 points:['Clarify the objective: not raw clicks, which reward clickbait, but satisfied watching and long-term retention. Define the labels (e.g. watched a meaningful share of the video, watch time) and negative signals (quick abandons, dislikes), plus constraints such as latency.','Multi-stage architecture: candidate generation pulls hundreds to thousands of videos from millions with cheap methods from several sources (two-tower embeddings with approximate nearest neighbour search, co-watch, subscriptions, trending); a heavier ranking model scores them; re-ranking adds diversity, freshness and business rules.','Ranking model: a gradient-boosted or deep model, often multi-task, predicting click, expected watch time and satisfaction signals, combined into one score with weights tuned to the business goal.','Features: user (watch history embeddings, recent activity, language, device, time of day), video (topic, length, age, popularity, creator, content embeddings), user-video crosses (history with this creator, similarity to recent watches) and context.','Training data: logged impressions carry position bias and a feedback loop, so log propensities, keep some exploration traffic, and split by time. Handle cold start with content features and exploration for new videos and users.','Offline evaluation: recall@k for candidate generation; NDCG, AUC and log loss for ranking on a later time window, remembering that logged data favours the current system.','Online: A/B test on watch time per user, return visits and retention, with guardrails on diversity, creator coverage, latency and user satisfaction surveys or complaints.'],
 refs:[['Covington, Adams & Sargin, Deep Neural Networks for YouTube Recommendations (RecSys 2016)','https://research.google/pubs/deep-neural-networks-for-youtube-recommendations/'],['Zhao et al., Recommending What Video to Watch Next: A Multitask Ranking System (RecSys 2019)','https://research.google/pubs/recommending-what-video-to-watch-next-a-multitask-ranking-system/'],['Google, Recommendation Systems course: Recommendation systems overview','https://developers.google.com/machine-learning/recommendation/overview/types']]},
{topic:'ml', type:'open', id:'ml-demand-forecast', title:'Demand forecast for warehouses', diff:'Hard',
 prompt:'An online retailer wants to forecast daily demand for each product at each of its 50 warehouses for the next four weeks, to plan inventory. How would you design the forecasting system?',
 hint:'Start from the inventory decision, then cover baselines, the model and features, sparse series, backtesting and running it in production.',
 points:['Start from the decision: replenishment, so the horizon matches supplier lead time and the grain is product × warehouse × day. Stockouts and overstock cost different amounts, so forecast quantiles (e.g. the 90th percentile) and not just the mean. Sales are censored by stockouts, so treat stockout days as missing or model unconstrained demand.','Baselines every model must beat: seasonal naive (same day last week), moving averages and exponential smoothing.','Model: a global model across all series, such as gradient boosting with lag features or a deep forecasting model, which shares information across sparse and new products; per-series methods (ETS, ARIMA) can suit stable high-volume items. Reconcile forecasts across the product and region hierarchy.','Features: lags and rolling statistics that respect the horizon (lags at least as long as the horizon, or a recursive or direct multi-step strategy), calendar effects (day of week, holidays, paydays), price and planned promotions (known in advance), product attributes, regional effects and weather.','Intermittent demand: many product-warehouse pairs sell nothing most days. Use Croston-type methods, Poisson or Tweedie losses, or forecast at a higher level and split by historical shares. Forecast new products from similar ones.','Validate with rolling-origin backtests over several cut-off dates, never random splits. Use WAPE or weighted MAE (MAPE breaks on zeros), bias and pinball loss for quantiles, by segment and horizon.','In production: retrain regularly, monitor accuracy and bias, let planners override for known events, and judge success on business outcomes such as stockout rate, fill rate and inventory holding cost.'],
 refs:[['Hyndman & Athanasopoulos, Forecasting: Principles and Practice (3rd ed.), ch. 5 The forecaster\'s toolbox: sec. 5.8 accuracy, 5.10 time series cross-validation','https://otexts.com/fpp3/toolbox.html'],['Hyndman & Athanasopoulos, Forecasting: Principles and Practice (3rd ed.), sec. 13.2 Time series of counts (Croston\'s method)','https://otexts.com/fpp3/practical.html#sec-counts'],['Salinas, Flunkert & Gasthaus, DeepAR: Probabilistic Forecasting with Autoregressive Recurrent Networks (2017)','https://arxiv.org/abs/1704.04110']]},
{topic:'ml', type:'open', id:'ml-genai-offline-eval', title:'Evaluating AI-written review summaries before launch', diff:'Medium',
 prompt:'An online marketplace wants to show an AI-generated summary of customer reviews at the top of each product page. Before any user sees it, the team asks you to evaluate the summaries offline. How would you build the evaluation set, run human rating, and decide which automatic metrics to trust?',
 hint:'Define what a good summary is first, then cover the test set, human raters and how consistent they are, and what cheap automatic metrics can and cannot tell you.',
 points:['Define quality before measuring it: turn it into a rubric with separate criteria, such as faithfulness to the reviews (no invented or wrongly attributed claims), coverage of the main points, a fair balance of positive and negative opinion, readability, and safety (no abusive text or personal data). Give each criterion anchored examples and mark the critical ones, such as an invented claim, as pass/fail.','Build the evaluation set from real products sampled to cover the spread of production traffic: categories, few versus thousands of reviews, languages, mixed or polarised sentiment, plus hard and adversarial cases (spam reviews, profanity, instructions hidden in review text). Keep it held out from prompt tuning, and grow it with failures found later as a regression set.','Human rating: trained raters with written guidelines, blind to which system produced the summary, and at least two raters on a sample of items. Pairwise comparison against a baseline is a common alternative to absolute scores.','Measure inter-rater agreement with a chance-corrected statistic such as Cohen\'s kappa (two raters), Fleiss\' kappa or Krippendorff\'s alpha (more raters). Low agreement usually means the rubric is ambiguous, so revise the guidelines before trusting any score; human agreement is also the ceiling an automatic judge can be compared with.','Reference-based overlap metrics such as ROUGE and BLEU are cheap but limited: many different summaries are equally good, writing references is costly, and they barely notice a single invented fact. In dialogue generation they were found to correlate very weakly with human judgements. Use them, together with code-based checks on length, format and banned content, as regression alarms rather than as the measure of quality.','An LLM judge scoring against the same rubric can scale the evaluation, but only after its scores have been checked against human labels on a sample.','Report per-criterion scores with confidence intervals and per-slice results, compare with a baseline, and agree launch thresholds in advance (for example a maximum rate of unfaithful summaries). Outputs vary from run to run, so generate more than one summary per input when estimating rates.'],
 refs:[['OpenAI, Evaluation best practices (API documentation)','https://developers.openai.com/api/docs/guides/evaluation-best-practices'],['Liu, Lowe, Serban, Noseworthy, Charlin & Pineau, How NOT To Evaluate Your Dialogue System, EMNLP (2016)','https://aclanthology.org/D16-1230/'],['scikit-learn API reference, sklearn.metrics.cohen_kappa_score','https://scikit-learn.org/stable/modules/generated/sklearn.metrics.cohen_kappa_score.html']]},
{topic:'ml', type:'open', id:'ml-llm-judge-validation', title:'Can we trust an LLM judge?', diff:'Hard',
 prompt:'Your team wants to replace most human rating of a customer support chatbot\'s answers with a large language model that grades them (an "LLM judge"). What biases do such judges have, how would you design the judge to limit them, and how would you show that its scores can be trusted?',
 hint:'Name the known biases, then treat the judge as a model of its own: design it, and measure its agreement with human labels before relying on it.',
 points:['Position bias: in pairwise comparisons, judges often favour the answer in a particular position, so the verdict can flip when the order is swapped. Mitigate by judging both orders and calling a tie when they disagree, or by randomising the order across many comparisons.','Verbosity bias: judges tend to prefer longer answers even when the extra length adds nothing, so a model that gets wordier can look better. Check by padding answers without adding information, and control for length, for example by adjusting win rates for the length difference.','Self-preference: some judges rate outputs from their own model family more highly, though the size of the effect varies between studies and models. Where possible, use a judge from a different model family from the one that generated the answers.','Limited reasoning: judges can approve wrong answers on factual or numerical questions. Give the judge a reference answer or the relevant policy text, and ask for its reasoning before the score.','Design the judge like a rater: one specific criterion per call with a clear rubric, binary pass/fail labels or pairwise comparisons, which are often easier to make consistent than a loose 1-10 scale, and few-shot examples. Treat the judge prompt as a model, with separate examples for tuning it and for testing it.','Validate against human labels: have trained raters label a stratified sample of a few hundred items with the same rubric, then measure the judge\'s agreement (accuracy, Cohen\'s kappa, and precision and recall on the failures you care about), by slice. Compare it with human-to-human agreement, which is the realistic ceiling: strong judges have been reported to reach roughly the agreement rate humans reach with each other.','Keep it trustworthy: re-validate when the judge model, its prompt or the system being judged changes, and keep a small stream of human labels. Methods such as prediction-powered inference combine many judge labels with a small human-labelled set to correct the judge\'s systematic errors and give valid confidence intervals.'],
 refs:[['Zheng et al., Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena, sec. 3.3-3.4 limitations and mitigations, NeurIPS Datasets and Benchmarks (2023)','https://arxiv.org/abs/2306.05685'],['Dubois, Galambosi, Liang & Hashimoto, Length-Controlled AlpacaEval: A Simple Way to Debias Automatic Evaluators (2024)','https://arxiv.org/abs/2404.04475'],['Saad-Falcon, Khattab, Potts & Zaharia, ARES: An Automated Evaluation Framework for Retrieval-Augmented Generation Systems, NAACL (2024)','https://arxiv.org/abs/2311.09476']]},
{topic:'ml', type:'open', id:'ml-genai-ab-test', title:'A/B testing an AI support assistant', diff:'Hard',
 prompt:'A food-delivery app has built an AI assistant that answers customer support chats before a human agent is involved. Offline evaluation looks good, and the team wants to A/B test it. How would you design the test, which success and guardrail metrics would you choose, and what makes testing a generative feature harder than a normal A/B test?',
 hint:'Think about who is randomised and who is analysed, what "success" really means for a support contact, what must not get worse, and how outputs that vary and novelty affect the read.',
 points:['Design: randomise by user rather than by conversation, so each user gets a consistent experience and repeat contacts can be measured, and analyse the users who opened support in either arm (log the would-be trigger in control) so that users who never contact support do not dilute the effect. A dark or shadow launch first can measure latency, cost and safety filters without showing answers to users; then ramp up exposure gradually.','Primary metric: resolution, meaning the issue was solved with no hand-off to a human and no repeat contact about the same issue within a set window. Deflection (chats that never reach an agent) alone misleads, because users who give up also count as deflected; pair it with repeat contacts, escalations and downstream outcomes such as refunds, cancelled orders and retention.','Satisfaction: post-chat surveys and thumbs ratings are useful but have low response rates and selection bias, so treat them as secondary and check that response rates are similar in both arms.','Guardrails: latency (time to first token and to a full answer, at high percentiles), cost per conversation (tokens), error and timeout rates, the rate of harmful or policy-violating outputs (content-filter triggers plus sampled human review), wrong commitments such as promised refunds, human-agent workload, and the business metrics the app already protects, such as orders.','Outputs vary from run to run, which adds variance but does not bias the comparison: randomisation estimates the effect of deploying the whole system, sampling randomness included. Freeze the model version, prompt and retrieval index for the test, since changing them mid-test changes the treatment, log prompts and responses, and use variance reduction or a larger sample.','Novelty and learning effects: curiosity can inflate early use, or early distrust can depress it, and users learn over time what the assistant can handle. Run the test for several weeks, plot the effect by time since first exposure and for new versus existing users, and consider a longer-term holdback after launch.','Link offline and online: score the logged test conversations with the offline rubric or judge and check whether offline scores track online outcomes such as resolution, and whether variants that win offline also win online. If they do not, the offline set may not match production traffic or the rubric may measure the wrong thing; rebuild it from production conversations. This link is correlational at the conversation level, so treat it as validation rather than proof.'],
 refs:[['Machmouchi & Gupta, How to Evaluate LLMs: A Complete Metric Framework, Microsoft Research Experimentation Platform (2023)','https://www.microsoft.com/en-us/research/group/experimentation-platform-exp/articles/how-to-evaluate-llms-a-complete-metric-framework/'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 20: Triggering for Improved Sensitivity and ch. 23: Measuring Long-Term Treatment Effects (2020)','https://experimentguide.com/']]},
{topic:'ml', type:'open', id:'ml-rag-eval', title:'Is it the retriever or the generator?', diff:'Medium',
 prompt:'A cloud storage product has a help assistant that retrieves passages from its help-centre articles and has a language model write an answer from them (retrieval-augmented generation). Support staff report that some answers are wrong. How would you evaluate the system to find out where the errors come from?',
 hint:'Evaluate retrieval and generation separately as well as end to end, and use the two together to locate each failure.',
 points:['Errors can come from three places: retrieval (the passage that answers the question was not retrieved), generation (it was retrieved but the answer is wrong or unsupported) or the knowledge base itself (the answer is missing or out of date). Evaluate each component as well as the end-to-end answer.','Build a labelled set of real user questions, each with the passages that answer it and a reference answer, drawing on resolved support tickets and expert annotation, and include questions the help centre cannot answer.','Retrieval quality: recall@k, the share of questions for which a relevant passage is among the k passages given to the model, matters most because the model only sees those; add rank-aware metrics such as MRR or NDCG and context relevance (how much of the retrieved text is actually needed).','Generation quality: faithfulness or groundedness, whether every claim in the answer is supported by the retrieved passages (for example the share of statements supported); answer relevance, whether it addresses the question; and correctness against the reference answer. Faithful is not the same as correct: an answer faithful to an outdated article is still wrong, and a correct answer the passages do not support relies on the model\'s own knowledge, which is risky.','Locate failures by crossing the two: relevant passage missed and answer wrong points to retrieval (chunking, the embedding model, hybrid lexical and vector search, query rewriting, k); passage retrieved but answer wrong points to generation (prompt, model, too much or badly ordered context). Also check that when nothing relevant is retrieved the assistant declines or hands off instead of guessing.','Faithfulness and relevance are usually scored claim by claim with an LLM judge or an entailment model, which should be checked against a few hundred human labels before its numbers are trusted.','Rerun the evaluation whenever articles, chunking, the embedding model or k change. Raising k usually raises recall but adds irrelevant text, latency and cost, so tune it on the evaluation set rather than by intuition.'],
 refs:[['Es, James, Espinosa-Anke & Schockaert, Ragas: Automated Evaluation of Retrieval Augmented Generation (2023)','https://arxiv.org/abs/2309.15217'],['Saad-Falcon, Khattab, Potts & Zaharia, ARES: An Automated Evaluation Framework for Retrieval-Augmented Generation Systems, NAACL (2024)','https://arxiv.org/abs/2311.09476'],['Yu et al., Evaluation of Retrieval-Augmented Generation: A Survey (2024)','https://arxiv.org/abs/2405.07437']]},
// ---------- Case studies ----------
{topic:'case', type:'sql', id:'case-delivery-1', title:'Gross revenue per order by city and week', diff:'Easy',
 prompt:'Part 1 of 5. A food-delivery app\'s finance team says revenue per order fell in the week of 13 May 2024. You start by pulling the gross numbers.\n\nTable `fd_orders(order_id, customer_id, city, placed_at, subtotal, delivery_fee, status)` has one row per order; `placed_at` is YYYY-MM-DD HH:MM:SS and `status` is completed or cancelled.\n\nFor completed orders placed in the two weeks from Monday 6 May to Sunday 19 May 2024, return one row per city and week with the number of orders and the gross revenue per order, where gross revenue is `subtotal + delivery_fee`.\n\nColumns: `city`, `week_start` (the Monday that starts the week, as YYYY-MM-DD: 2024-05-06 or 2024-05-13), `completed_orders`, `gross_per_order` rounded to 2 decimals. Sort by city, then week_start.',
 hint:'`placed_at` includes a time of day, so compare it with the week boundaries as half-open ranges: on or after one Monday, before the next.', ord:true,
 note:'`placed_at BETWEEN \'2024-05-06\' AND \'2024-05-12\'` drops every order placed on Sunday 12 May, because \'2024-05-12 20:40:00\' sorts after \'2024-05-12\'. Use `>=` the start and `<` the next start on timestamps. In SQLite, `date(placed_at, \'weekday 0\', \'-6 days\')` gives the Monday of each order\'s week.',
 sol:`SELECT city, date(placed_at, 'weekday 0', '-6 days') AS week_start,
       COUNT(*) AS completed_orders,
       ROUND(SUM(subtotal + delivery_fee) / COUNT(*), 2) AS gross_per_order
FROM fd_orders
WHERE status = 'completed' AND placed_at >= '2024-05-06' AND placed_at < '2024-05-20'
GROUP BY city, week_start
ORDER BY city, week_start;`},
{topic:'case', type:'sql', id:'case-delivery-2', title:'Net revenue once refunds are in', diff:'Hard',
 prompt:'Part 2 of 5. A food-delivery app\'s finance team says revenue per order fell in the week of 13 May 2024. In part 1 you pulled gross revenue (`subtotal + delivery_fee`) per completed order by city and week from `fd_orders(order_id, customer_id, city, placed_at, subtotal, delivery_fee, status)`, where `placed_at` is YYYY-MM-DD HH:MM:SS and `status` is completed or cancelled.\n\nNow finance tells you that refunds are stored in a separate table, `fd_refunds(refund_id, order_id, refunded_at, amount)`. An order can have several partial refunds, refunds are often issued days after the order, and some refunds belong to cancelled orders. Finance wants **net** revenue per completed order: gross revenue minus all refunds on that order, with each refund counted in the week its order was placed, whenever it was issued.\n\nFor completed orders placed from Monday 6 May to Sunday 19 May 2024, return `city`, `week_start` (the Monday that starts the order\'s week, as YYYY-MM-DD), `completed_orders` and `net_per_order` rounded to 2 decimals. Orders with no refunds count with a refund of 0. Sort by city, then week_start.',
 hint:'Total the refunds per order before you join them to the orders, so an order with two refunds is still one order.', ord:true,
 note:'Joining `fd_refunds` straight onto `fd_orders` repeats an order once per refund, which double-counts its gross revenue and its place in the order count: Bristol\'s first week then shows 4 orders instead of 3. Grouping refunds by the week they were issued moves Bristol\'s refunds into the wrong week or out of the range, and taking refunds without going through completed orders subtracts refunds on cancelled orders.',
 sol:`WITH r AS (SELECT order_id, SUM(amount) AS refunded FROM fd_refunds GROUP BY order_id)
SELECT o.city, date(o.placed_at, 'weekday 0', '-6 days') AS week_start,
       COUNT(*) AS completed_orders,
       ROUND(SUM(o.subtotal + o.delivery_fee - COALESCE(r.refunded, 0)) / COUNT(*), 2) AS net_per_order
FROM fd_orders o
LEFT JOIN r ON r.order_id = o.order_id
WHERE o.status = 'completed' AND o.placed_at >= '2024-05-06' AND o.placed_at < '2024-05-20'
GROUP BY o.city, week_start
ORDER BY o.city, week_start;`},
{topic:'case', type:'open', id:'case-delivery-3', title:'Why did net revenue per order fall in one city?', diff:'Medium',
 prompt:'Part 3 of 5. A food-delivery app\'s finance team flagged a fall in revenue per order in the week of 13 May. Parts 1 and 2 found that in Bristol, net revenue per completed order fell from £24.00 to £20.40 week over week: gross revenue per order fell from £28.00 to £26.60, and refunds per order rose from £4.00 to £6.20. Leeds and Glasgow did not fall.\n\nBefore anyone acts, how would you investigate the Bristol drop? What would you check, in what order, and what would convince you it is real?',
 hint:'Split the drop into its parts, rule out data and timing artefacts, then find where the refunds are concentrated.',
 points:['Decompose the £3.60 fall: £1.40 comes from lower gross revenue per order and £2.20 from higher refunds per order. Refunds per order = share of orders refunded × average refund per refunded order, so check which of the two moved.','Refund timing: refunds arrive days after the order, so the latest week is still incomplete and its net figure will probably fall further as refunds come in. Compare weeks at the same lag, for example counting only refunds issued within 7 days of the order.','Rule out data problems: a change in how refunds are logged, duplicated refund rows, a pipeline or join change, or orders assigned to the wrong city.','Check that the change is bigger than normal week-to-week variation: compare with several weeks of history and the same period last year, and remember that per-order averages over few orders are noisy.','Segment the refunds by reason (late, missing items, wrong order, quality), restaurant, delivery zone, time of day, platform and new versus returning customers, to see whether one reason, a few restaurants or a few customers drive it.','Look for causes: internal changes in Bristol (a refund or customer-service policy, an app release that makes claiming easier, a courier shortage making deliveries late), external events (weather, a big local event, a restaurant incident), and refund abuse by a few accounts.','Check the gross side separately (smaller baskets, promotions, delivery fee changes, or a shift in the mix of restaurants or customers), then size the weekly cost and report it with the most likely cause.'],
 refs:[['Riley, Practical advice for analysis of large, complex data sets, The Unofficial Google Data Science Blog (2016)','https://www.unofficialgoogledatascience.com/2016/10/practical-advice-for-analysis-of-large.html']]},
{topic:'case', type:'num', id:'case-delivery-4', title:'What did the refund policy cost?', diff:'Medium',
 prompt:'Part 4 of 5. A food-delivery app saw net revenue per completed order fall in Bristol in the week of 13 May, driven mostly by refunds (parts 1 to 3). Now the product manager tells you the cause: Bristol switched on automatic refunds for late deliveries on Monday 13 May. No other city changed its policy.\n\nWith refunds now complete for both weeks, the full data show net revenue per completed order of:\n- Bristol: £24.10 in the week of 6 May and £21.70 in the week of 13 May\n- Leeds and Glasgow combined: £23.80 and £23.30\n\nBristol had 12,000 completed orders in the week of 13 May. Using the other two cities to estimate the change Bristol would have seen anyway, estimate what the policy cost in net revenue in Bristol that week, in pounds. Give a positive number.', ans:22800, tol:300,
 hint:'Subtract the comparison cities\' change from Bristol\'s change, then scale up to Bristol\'s orders.',
 sol:'This is a difference-in-differences estimate.\n\nBristol\'s change: 21.70 − 24.10 = −£2.40 per order.\nComparison cities\' change: 23.30 − 23.80 = −£0.50 per order.\nEffect of the policy: −2.40 − (−0.50) = −£1.90 per order.\n\nCost that week: 1.90 × 12,000 = **£22,800**.\n\nA plain before/after comparison would give 2.40 × 12,000 = £28,800, blaming the policy for the £0.50 dip that the other cities saw too. The estimate assumes parallel trends: without the policy, Bristol would have moved like Leeds and Glasgow. Check that against earlier weeks before relying on it.',
 refs:[['Huntington-Klein, The Effect, ch. 18 Difference-in-Differences (2021)','https://theeffectbook.net/ch-DifferenceinDifference.html']]},
{topic:'case', type:'open', id:'case-delivery-5', title:'Roll out automatic refunds everywhere?', diff:'Hard',
 prompt:'Part 5 of 5. A food-delivery app switched on automatic refunds for late deliveries in Bristol on 13 May. Part 4 estimated that the policy costs about £1.90 per completed order, roughly £22,800 a week. The product manager argues that it pays for itself, because customers who get an automatic refund order again more often, and wants to roll it out to every city.\n\nHow would you decide? Design the test you would run, including the unit of randomisation, the decision metric, the guardrails and how long it would run.',
 hint:'The cost shows up at once, but the claimed benefit shows up only in later orders.',
 points:['The cost is immediate but the claimed benefit (more repeat orders, better retention) arrives over the following weeks, so the decision metric should be net revenue or contribution per customer over a fixed window of several weeks, including refunds and later orders, not net revenue per order.','Run a randomised test rather than relying on the Bristol before/after comparison: randomise customers in the launch cities to get automatic refunds or not, so both groups face the same restaurants, couriers and weather.','Check for interference: if the policy changes how restaurants or couriers behave (for example because they bear part of the cost), customer-level randomisation leaks, and a city-level test analysed with difference-in-differences or synthetic controls may be needed, at the cost of much less power.','Guardrails: refund abuse (customers who claim often), refund rate and cost per order, delivery times, customer-support contacts, and costs for restaurants and couriers.','Size and duration: repeat-order effects are small and noisy, so compute the sample size for the smallest effect that would cover the refund cost, reduce variance with pre-period orders as a covariate (CUPED), and run for whole weeks, long enough for repeat orders to show.','Long-term effects can differ from what a few weeks show, so consider keeping a small holdout after launch and tracking retention for longer.','Fix the decision rule in advance: launch if the incremental margin from extra orders clearly exceeds the refund cost; otherwise test cheaper variants, such as refunding only very late orders or giving credit towards the next order instead of cash.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 7: Metrics for Experimentation and the Overall Evaluation Criterion, and ch. 23: Measuring Long-Term Treatment Effects (2020)','https://experimentguide.com/'],['Hohnhold, O\'Brien & Tang, Focusing on the Long-term: It\'s Good for Users and Business, KDD (2015)','https://research.google/pubs/focus-on-the-long-term-its-better-for-users-and-business/']]},
{topic:'case', type:'open', id:'case-collab-1', title:'Metrics for collaborative posts', diff:'Medium',
 prompt:'Part 1 of 5. A photo-sharing app plans to test collaborative posts: a user can invite another user to co-author a post, and the post then appears on both profiles. Users will be randomised 50/50 into control and treatment, and only treatment users can create collaborative posts.\n\nWhat would you choose as the primary metric, and which secondary and guardrail metrics would you track?',
 hint:'Ask what the feature should change for the whole app, not just how often it is used, and who besides the creator is affected.',
 points:['Start from the goal: more people sharing more often, and stronger connections between accounts. Counting collaborative posts alone measures use of the feature, not its value, because they may simply replace solo posts.','Primary metric: total posting of any type per randomised user, such as the share of users who post at least once within 7 days of assignment, or posts per user, so that cannibalisation of solo posts is netted out.','Compute it over all assigned users, including those who never post, over a fixed window after each user\'s assignment, so the two groups are compared on the same footing.','Diagnostic metrics: invitations sent, acceptance rate and the share of posters who use the feature; they explain a result but do not decide the launch.','Audience side: views, likes and comments per post and reach for both co-authors, plus viewers\' time spent and feed engagement, since more posts compete for the same attention.','Guardrails: unwanted invitations (declines, blocks, reports, spam), notification opt-outs, solo posting, and app performance.','Invitations can reach control users, so plan from the start to record who in each group was exposed to the feature.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 6: Organizational Metrics and ch. 7: Metrics for Experimentation and the Overall Evaluation Criterion (2020)','https://experimentguide.com/'],['Rodden, Hutchinson & Fu, Measuring the User Experience on a Large Scale: User-Centered Metrics for Web Applications (the HEART framework), CHI (2010)','https://research.google/pubs/measuring-the-user-experience-on-a-large-scale-user-centered-metrics-for-web-applications/']]},
{topic:'case', type:'sql', id:'case-collab-2', title:'Posting rate in the first week', diff:'Medium',
 prompt:'Part 2 of 5. A photo-sharing app is testing collaborative posts (co-authored posts that appear on both users\' profiles); only treatment users can create them. Part 1 chose the primary metric: the share of assigned users who post anything within 7 days of assignment, with posts per assigned user as a secondary metric.\n\nTables:\n- `cp_assignments(user_id, variant, assigned_on)`: one row per user in the test; `variant` is control or treatment; `assigned_on` is YYYY-MM-DD.\n- `cp_posts(post_id, user_id, posted_at, post_type)`: one row per post, logged under the user who created it; `posted_at` is YYYY-MM-DD HH:MM:SS; `post_type` is solo or collab. It also holds posts by users outside the test.\n\nA post counts if it was made from the start of the user\'s assignment date up to, but not including, the start of the day 7 days later. For a user assigned on 3 June, that is from 3 June 00:00 to before 10 June 00:00.\n\nColumns: `variant`, `assigned_users`, `posters` (users with at least one counted post), `posting_pct` (100 × posters / assigned_users, rounded to 1 decimal) and `posts_per_user` (counted posts / assigned_users, rounded to 2 decimals). Sort by variant.',
 hint:'Start from the assignments and left join each user\'s posts within their window, so users who never post stay in the denominator.', ord:true,
 note:'Starting from `cp_posts` drops users with no posts and inflates the rate. Without the window, posts made before assignment (user 314) or after day 7 count too, and `date(posted_at) BETWEEN assigned_on AND date(assigned_on, \'+7 days\')` lets in posts on the eighth day (users 305 and 308).',
 sol:`WITH window_posts AS (
  SELECT a.user_id, a.variant, COUNT(p.post_id) AS posts
  FROM cp_assignments a
  LEFT JOIN cp_posts p ON p.user_id = a.user_id
   AND p.posted_at >= a.assigned_on AND p.posted_at < date(a.assigned_on, '+7 days')
  GROUP BY a.user_id, a.variant)
SELECT variant, COUNT(*) AS assigned_users, SUM(posts > 0) AS posters,
       ROUND(100.0 * SUM(posts > 0) / COUNT(*), 1) AS posting_pct,
       ROUND(1.0 * SUM(posts) / COUNT(*), 2) AS posts_per_user
FROM window_posts
GROUP BY variant
ORDER BY variant;`},
{topic:'case', type:'num', id:'case-collab-3', title:'Confidence interval for the posting lift', diff:'Easy',
 prompt:'Part 3 of 5. A photo-sharing app tested collaborative posts. The primary metric is the share of assigned users who post anything within 7 days of assignment (part 2 wrote the query). In the full experiment, 6,000 of 40,000 control users posted (15.0%) and 6,480 of 40,000 treatment users did (16.2%).\n\nWhat is the lower bound of the 95% confidence interval for the difference in posting rate (treatment − control)? Use the unpooled standard error and z = 1.96, and give the answer as a proportion (0.01 means one percentage point).', ans:0.012-1.96*Math.sqrt(0.15*0.85/40000+0.162*0.838/40000), tol:0.0001,
 hint:'The variance of a difference of independent proportions is the sum of their variances, p(1 − p)/n for each group.',
 sol:'Difference: 0.162 − 0.150 = 0.012.\nSE = √(0.15 × 0.85 / 40,000 + 0.162 × 0.838 / 40,000) = √(0.0000031875 + 0.0000033939) = √0.0000065814 ≈ 0.002565.\nMargin: 1.96 × 0.002565 ≈ 0.00503.\n\n95% CI: 0.012 ± 0.00503 = [0.00697, 0.01703], so the lower bound is **≈ 0.0070**, or 0.70 percentage points. The interval excludes zero, so the lift is significant at the 5% level; relative to the 15% baseline it is between about +4.6% and +11.4%.',
 refs:[['Çetinkaya-Rundel & Hardin, Introduction to Modern Statistics, 2nd ed., ch. 17: Inference for comparing two proportions (section 17.3.2, confidence interval for the difference) (2024)','https://openintro-ims.netlify.app/inference-two-props']]},
{topic:'case', type:'sql', id:'case-collab-4', title:'Who actually used collaborative posts?', diff:'Medium',
 prompt:'Part 4 of 5. A photo-sharing app is testing collaborative posts; only treatment users can create them. Parts 2 and 3 found a significant lift in the share of users who post within 7 days. Now the product manager mentions that a treatment user can invite **anyone** as a co-author, including control users, and that co-authors are logged in a separate table.\n\nTables:\n- `cp_assignments(user_id, variant, assigned_on)`: one row per user in the test; `variant` is control or treatment.\n- `cp_posts(post_id, user_id, posted_at, post_type)`: one row per post, under its creator; `post_type` is solo or collab. It also holds posts by users outside the test.\n- `cp_coauthors(post_id, user_id, status)`: one row per invitation to co-author a collab post; `status` is accepted, declined or pending. The creator is not listed.\n\nCount a user as **exposed** if, anywhere in these tables, they created a collab post or accepted an invitation to co-author one. For each variant, return `variant`, `assigned_users`, `exposed_users` and `exposed_pct` (100 × exposed_users / assigned_users, rounded to 1 decimal). Sort by variant.',
 hint:'Build one de-duplicated list of exposed user ids from both tables, then left join it to the assignments.', ord:true,
 note:'Count each user once: user 307 accepted two invitations, and some treatment users both created and co-authored collab posts. Declined and pending invitations are not exposure, and co-authors outside the test (user 330) belong to neither group. Any exposure in control means the control group is contaminated.',
 sol:`WITH exposed AS (
  SELECT user_id FROM cp_posts WHERE post_type = 'collab'
  UNION
  SELECT user_id FROM cp_coauthors WHERE status = 'accepted')
SELECT a.variant, COUNT(*) AS assigned_users, COUNT(e.user_id) AS exposed_users,
       ROUND(100.0 * COUNT(e.user_id) / COUNT(*), 1) AS exposed_pct
FROM cp_assignments a
LEFT JOIN exposed e ON e.user_id = a.user_id
GROUP BY a.variant
ORDER BY a.variant;`},
{topic:'case', type:'open', id:'case-collab-5', title:'Ship collaborative posts despite the leak?', diff:'Hard',
 prompt:'Part 5 of 5. A photo-sharing app tested collaborative posts, which only treatment users can create. In the full experiment, 16.2% of treatment users and 15.0% of control users posted within 7 days, a lift of 1.2 percentage points with a 95% confidence interval of about 0.7 to 1.7 points (parts 2 and 3). Part 4 then found that control users can be co-authors: 8% of control users in the full experiment accepted an invitation from a treatment user.\n\nHow does this change your reading of the result? Would you recommend launching, and how would you measure the effect better?',
 hint:'Ask how control co-authors\' behaviour could move the control mean, in either direction, and why you cannot simply drop them.',
 points:['The control group is contaminated: control co-authors get part of the treatment experience, so a user\'s outcome depends on other users\' assignments (SUTVA is violated) and the test no longer compares the feature with no feature.','The direction of the bias is not known in advance: if co-authoring makes control users more engaged and more likely to post, the measured lift understates the effect; if a collaborative post replaces a solo post the co-author would have made, control posting falls and the lift is overstated. Control co-authors\' solo posting before and after they accepted gives a rough check.','Do not fix it by dropping exposed control users or by comparing exposed with unexposed users: who accepts invitations is not random (active, well-connected users accept more), so either breaks the randomisation.','The test also differs from the launch: treatment users can only be invited by other treatment users, while after launch everyone can invite everyone, so the full-launch effect can be larger or smaller than the test shows.','For the decision: if the spillover is mainly positive, the significant lift is a conservative estimate that supports launching, but its size is uncertain; report it as a range with that caveat, and check guardrails such as declined invitations, blocks and reports first.','To measure better: randomise clusters of connected users (graph cluster randomisation) so most collaborators share a variant, or run user-level and cluster-level tests side by side to test whether the spillover is large enough to bias the user-level estimate. Blocking invitations to control users stops the leak but changes the feature being tested.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 22: Leakage and Interference between Variants (2020)','https://experimentguide.com/'],['Ugander, Karrer, Backstrom & Kleinberg, Graph Cluster Randomization: Network Exposure to Multiple Universes, KDD (2013)','https://arxiv.org/abs/1305.6979'],['Saveski et al., Detecting Network Effects: Randomizing Over Randomized Experiments, KDD (2017)','https://faculty.washington.edu/msaveski/assets/publications/2017_detecting_network_effects/paper.pdf']]},
{topic:'case', type:'sql', id:'case-trial-1', title:'Trial conversion so far', diff:'Easy',
 prompt:'Part 1 of 5. A music streaming service is testing the length of its free trial: new trial users are randomly assigned a 7-day or a 30-day trial, after which the subscription is charged monthly. The product manager asks for a quick read of conversion.\n\nTables:\n- `mt_trials(user_id, arm, trial_start)`: one row per trial user; `arm` is 7_day or 30_day; `trial_start` is YYYY-MM-DD.\n- `mt_payments(payment_id, user_id, paid_on, amount, status)`: one row per payment attempt; `paid_on` is YYYY-MM-DD; `status` is success or failed. The data run to 30 June 2024.\n\nFor each arm, return `arm`, `trial_users`, `converted` (users with at least one successful payment so far) and `conversion_pct` (100 × converted / trial_users, rounded to 1 decimal). Sort by arm alphabetically.',
 hint:'A user can have several payments and failed attempts: count distinct users with a successful one, and keep users with no payments in the denominator.', ord:true,
 note:'Counting failed attempts as conversions adds users 404, 411 and 423, who never paid. This "so far" figure is what the product manager asked for; part 2 asks whether it is a fair comparison.',
 sol:`SELECT t.arm, COUNT(DISTINCT t.user_id) AS trial_users,
       COUNT(DISTINCT p.user_id) AS converted,
       ROUND(100.0 * COUNT(DISTINCT p.user_id) / COUNT(DISTINCT t.user_id), 1) AS conversion_pct
FROM mt_trials t
LEFT JOIN mt_payments p ON p.user_id = t.user_id AND p.status = 'success'
GROUP BY t.arm
ORDER BY t.arm;`},
{topic:'case', type:'open', id:'case-trial-2', title:'Is the 30-day trial really worse?', diff:'Medium',
 prompt:'Part 2 of 5. A music streaming service randomly assigns new trial users a 7-day or a 30-day free trial, with trial starts from March to June 2024. Part 1 found that, with data to 30 June, 66.7% of 7-day users but only 50.0% of 30-day users have made a successful payment. The product manager concludes that the 30-day trial hurts conversion and wants to stop the test.\n\nWhat is wrong with this comparison, and how should conversion be compared instead?',
 hint:'When could a 30-day user who started their trial on 10 June first pay?',
 points:['The comparison is biased against the longer trial: a 30-day user can first pay only 30 days after starting, so users who started in the last 30 days (most June starters) could not have converted yet, while 7-day users needed only a week. Their outcomes are censored, not failures.','Trials started on different dates but the data end on one date (staggered entry), so users have unequal follow-up, and a "conversion so far" figure changes depending on when you look.','Fix: measure conversion at a fixed horizon from each user\'s own trial start that is longer than the longest trial, such as a successful payment within 60 days, and include only users observed for the whole horizon.','Alternatively, use survival methods, such as Kaplan–Meier curves of time to first payment, which use censored users correctly, and compare the curves at a fixed time.','First payment is not the end goal: a longer trial may convert less committed users, so also track retention to later payments and revenue per randomised user.','Keep all randomised users in the denominator, count only successful payments, and report a confidence interval; note too that a longer trial delays revenue, which matters for cash flow even if lifetime value ends up higher.'],
 refs:[['Hernán & Robins, Causal Inference: What If, ch. 17 Causal survival analysis, sections 17.1-17.2 (administrative censoring with staggered entry; Kaplan-Meier) (2020)','https://miguelhernan.org/whatifbook'],['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 7: Metrics for Experimentation and the Overall Evaluation Criterion (2020)','https://experimentguide.com/']]},
{topic:'case', type:'sql', id:'case-trial-3', title:'Conversion within 60 days', diff:'Hard',
 prompt:'Part 3 of 5. A music streaming service randomly assigns new trial users a 7-day or a 30-day free trial. Part 1 compared conversion "so far" with data to 30 June 2024 and found the 7-day arm ahead; part 2 showed that this penalises the 30-day arm, whose recent users could not have paid yet. Now measure conversion at a fixed horizon.\n\nTables: `mt_trials(user_id, arm, trial_start)` (`arm` is 7_day or 30_day; dates are YYYY-MM-DD) and `mt_payments(payment_id, user_id, paid_on, amount, status)` (one row per payment attempt; `status` is success or failed). The data run to 30 June 2024.\n\nInclude only users whose trial started at least 60 days before 30 June 2024, so that their whole 60-day window is in the data. A user converted if they made a successful payment on or after their trial start and before trial start plus 60 days.\n\nColumns: `arm`, `eligible_users`, `converted_60d`, `conversion_pct` (100 × converted_60d / eligible_users, rounded to 1 decimal). Sort by arm alphabetically.',
 hint:'SQLite\'s `date(trial_start, \'+60 days\')` gives the end of each user\'s window; use it both to choose eligible users and to limit their payments.', ord:true,
 note:'The result flips: the 30-day arm converts 62.5% of eligible users against 50.0%. User 428 started on 1 May, exactly 60 days before 30 June, and is eligible; `trial_start < \'2024-05-01\'` drops them. User 408 first paid on 28 June, 61 days after starting, so they count as converted in part 1 but not within 60 days.',
 sol:`WITH eligible AS (
  SELECT user_id, arm, trial_start FROM mt_trials
  WHERE date(trial_start, '+60 days') <= '2024-06-30'),
conv AS (
  SELECT e.arm, EXISTS (SELECT 1 FROM mt_payments p
                        WHERE p.user_id = e.user_id AND p.status = 'success'
                          AND p.paid_on >= e.trial_start
                          AND p.paid_on < date(e.trial_start, '+60 days')) AS converted
  FROM eligible e)
SELECT arm, COUNT(*) AS eligible_users, SUM(converted) AS converted_60d,
       ROUND(100.0 * SUM(converted) / COUNT(*), 1) AS conversion_pct
FROM conv
GROUP BY arm
ORDER BY arm;`},
{topic:'case', type:'num', id:'case-trial-4', title:'Revenue per trial user', diff:'Medium',
 prompt:'Part 4 of 5. A music streaming service tested a 30-day free trial against its 7-day trial. Measured at a fixed 60-day horizon (part 3), the 30-day trial converts more users. Now the retention team adds new information: users who convert after a 30-day trial cancel sooner.\n\nFull-experiment figures:\n- 7-day arm: 23% of trial users convert, and converters are projected to stay paid for 8.0 months on average.\n- 30-day arm: 26% convert, and converters are projected to stay paid for 6.5 months on average.\n\nThe subscription costs £10.99 a month. Ignoring discounting, what is the difference in expected revenue per trial user, 30-day minus 7-day, in pounds? Give a negative number if the 30-day trial earns less.', ans:10.99*(0.26*6.5-0.23*8.0), tol:0.01,
 hint:'Expected paid months per trial user is the conversion rate times the months a converter stays.',
 sol:'Expected paid months per trial user = conversion rate × months paid per converter.\n7-day: 0.23 × 8.0 = 1.84 months, worth 1.84 × £10.99 = £20.22.\n30-day: 0.26 × 6.5 = 1.69 months, worth 1.69 × £10.99 = £18.57.\n\nDifference: 10.99 × (1.69 − 1.84) = 10.99 × (−0.15) = **−£1.65 per trial user** (−£1.6485), about 8% less. The 30-day trial wins on conversion but loses on revenue, because its converters\' shorter stay outweighs the 3-point gain in conversion.'},
{topic:'case', type:'open', id:'case-trial-5', title:'Which trial length to launch?', diff:'Hard',
 prompt:'Part 5 of 5. A music streaming service tested a 30-day free trial against its current 7-day trial. At a fixed 60-day horizon the 30-day trial converts more users (26% against 23% in the full experiment), but its converters are projected to stay paid for 6.5 months against 8.0, so part 4 estimated about £1.65 (8%) less revenue per trial user. The product manager still prefers the 30-day trial because conversion is up.\n\nWhat do you recommend, and what would you check or do before making the decision final?',
 hint:'Decide on value per randomised user, then ask how solid the retention projection is.',
 points:['Decide on value per randomised user (expected paid months or revenue per trial user), not on conversion: conversion counts a user who pays once the same as one who stays for years, and on revenue per trial user the 30-day trial is about 8% worse.','Shorter average retention among 30-day converters need not mean the trial is a worse experience: a longer trial can convert more marginal, less committed users, so the converters are a different mix. Revenue per randomised user handles this because it compares the whole randomised groups.','The retention figures are projections from a few months of data: check the observed second and third payment rates by arm, put a confidence interval on the revenue difference (for example by bootstrapping users), and check how well the projection did on older cohorts.','Predicting long-term value from early retention is a surrogate approach and holds only if the early metrics capture the whole effect of the trial length; revisit the decision as cohorts mature, or keep a holdout to measure long-term value directly.','Consider value beyond subscription revenue: users who never convert may still listen on a free or ad-supported tier, and trial length may change sign-ups, word of mouth or later returns; include these if they matter to the business.','Treat subgroup wins with care: the 30-day trial might pay off in some channels or markets, but with many slices some will look good by chance, so confirm them in a new test.','Recommendation: keep the 7-day trial unless these checks overturn the revenue estimate, and test alternatives such as a 14-day trial or a discounted first month, judged on revenue per trial user.'],
 refs:[['Kohavi, Tang & Xu, Trustworthy Online Controlled Experiments, ch. 7: Metrics for Experimentation and the Overall Evaluation Criterion, and ch. 23: Measuring Long-Term Treatment Effects (2020)','https://experimentguide.com/'],['Athey, Chetty, Imbens & Kang, Estimating Treatment Effects using Multiple Surrogates: The Role of the Surrogate Score and the Surrogate Index (2016, rev. 2024)','https://arxiv.org/abs/1603.09326']]},
// ---------- Behavioural ----------,
{topic:'behavioural', type:'open', id:'beh-proudest-project', title:'The project you are proudest of', diff:'Easy',
 prompt:'What is the project you are proudest of? Walk me through it.\n\nFollow-up: if you started it again, what would you do differently?',
 hint:'Pick a project with a clear problem, a hard choice and a measurable result, and keep the focus on your part in it.',
 points:['A project relevant to the role, with a real problem and stakes the interviewer can grasp in a sentence or two.','Brief context and goal, with most of the time spent on the candidate\'s own actions; where it was a team effort, "I" for their part, with credit given to others for theirs.','The hardest technical or analytical choice they made, the alternatives they considered and why they chose as they did.','How they checked the work was right before anyone relied on it: data checks, an experiment or backtest, or a comparison against a simple baseline.','A measurable result, such as a metric that moved, time or money saved or a decision that changed, and how that result was measured.','Why they are proud of it, which shows what they value, and a candid answer to what they would do differently.'],
 refs:[['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/'],['National Careers Service (UK), The STAR method','https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method']]},
{topic:'behavioural', type:'open', id:'beh-explain-technical', title:'Explaining technical work to a non-technical audience', diff:'Easy',
 prompt:'Tell me about a time you had to explain a technical result or method to people without a technical background. How did you make sure they understood it?',
 hint:'Say who the audience was and what they needed to decide, then the specific choices you made to make it clear.',
 points:['The audience and what they needed from the explanation, for example leaders deciding whether to launch, or a sales team acting on a model\'s scores.','Led with the conclusion and what it meant for their decision, then gave only as much method as they needed to trust it.','Replaced jargon with plain terms, a concrete example or analogy (such as "out of 100 users like this, about 8 would cancel") and simple visuals.','Kept the uncertainty honest but understandable, for example as a range or a plain statement of what could change the answer, rather than dropping it.','Checked understanding: invited questions, asked them to say back what they would do with it, or tried the material on one person from the audience first.','Evidence it worked, such as the decision taken or the tool adopted, and what they would change next time.'],
 refs:[['Harvard Mignone Center for Career Success, Interviewing, section on behavioral interviews','https://careerservices.fas.harvard.edu/resources/interviewing/'],['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/']]},
{topic:'behavioural', type:'open', id:'beh-learn-quickly', title:'Learning a new method fast', diff:'Easy',
 prompt:'Tell me about a time you had to learn a new statistical method, tool or domain quickly to get something done.',
 hint:'Show how you learnt efficiently and how you made sure you were using the new method correctly before anyone relied on it.',
 points:['Why the new skill was needed and how much time there was, for example a causal inference method for a question where an experiment was not possible, or a new data stack.','A deliberate way of learning: focused on what the problem needed, used sound sources such as documentation, textbooks or papers, and asked people who already knew it.','Checked they were applying it correctly: reproduced a known result, tested it on simulated data with a known answer, or had an expert review the work.','Was open with stakeholders about how new the method was to them and what its limits were.','The result: what the new skill made possible and how it changed the project or decision.','What they learnt about learning, and how they shared it, for example a write-up or a session for the team.'],
 refs:[['Harvard Mignone Center for Career Success, Interviewing, section on behavioral interviews','https://careerservices.fas.harvard.edu/resources/interviewing/'],['National Careers Service (UK), The STAR method','https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method']]},
{topic:'behavioural', type:'open', id:'beh-analysis-impact', title:'An analysis that changed a decision', diff:'Medium',
 prompt:'Tell me about a time an analysis you did changed a decision. What was the plan before your work, and what was decided after it?',
 hint:'Pick a case where you can name the decision, who made it and what changed, then spend most of your answer on what you did.',
 points:['A specific decision with real stakes, such as a launch, a budget or a roadmap priority, who owned it, and what they were leaning towards before the analysis.','The question the analysis answered and why the candidate framed it that way, told in their own role ("I proposed", "I built") and kept distinct from what the team did.','How they made sure the finding could be trusted: data checks, a fair comparison against a baseline or control, and the main alternative explanation they ruled out.','How they got it in front of the decision-maker in time: a clear recommendation rather than a set of charts, with the caveats that mattered.','The result in measurable terms: what was decided differently and, where known, the effect on a metric, revenue or cost, without claiming more credit than the analysis earned.','What they learnt about making analysis change decisions, for example involving the decision-maker earlier.'],
 refs:[['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/'],['U.S. Office of Personnel Management, Structured Interviews: A Practical Guide, section I.3 Behavioral interview format and questions (2008)','https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/guide.pdf']]},
{topic:'behavioural', type:'open', id:'beh-influence-without-authority', title:'Persuading a team you don\'t manage', diff:'Medium',
 prompt:'Tell me about a time you had to persuade a team you had no authority over to change what they were doing, based on data.',
 hint:'Explain why they had reason to resist, then what you did to win them over beyond presenting the numbers.',
 points:['A specific situation where the candidate needed another team, such as engineering, product or marketing, to act, and why that team had its own priorities or reasons to say no.','Understood their goals and concerns first, and made the case in their terms, for example the metric that team is measured on.','Built a case that was hard to dismiss: clear evidence, the size of the opportunity or risk, and an honest statement of the uncertainty.','Lowered the cost of saying yes: proposed a small pilot or experiment, did part of the work themselves, or suggested a gradual rollout.','Built support through people: found allies, previewed the idea with key individuals before a big meeting, and took their input so the plan became shared.','The outcome and its measurable effect, and what they learnt about influence, including what they did or would do if the answer was still no.'],
 refs:[['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/'],['National Careers Service (UK), The STAR method','https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method']]},
{topic:'behavioural', type:'open', id:'beh-ambiguous-request', title:'A vague request and messy data', diff:'Medium',
 prompt:'Tell me about a time you were given a vague question, or data you could not fully trust. How did you decide what to do?',
 hint:'Show how you turned the vague request into a concrete question, and how you established what the data could and could not support.',
 points:['A specific case: what was unclear (the question, the definition of success or the data itself) and why it mattered for the work.','Clarified the real need with the person asking: which decision it fed, by when, and what a useful answer would look like, then wrote down the agreed scope.','Investigated the data before relying on it: how it was generated and logged, missing values, duplicates, changes in definitions over time, and a check against a trusted figure.','Stated assumptions where the data could not settle a question, and checked how much the conclusion depended on them.','Delivered in stages, for example an early rough answer to confirm the direction, rather than waiting for perfect data.','The result, any lasting fix such as corrected logging or a documented metric definition, and what they learnt.'],
 refs:[['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/'],['National Careers Service (UK), The STAR method','https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method']]},
{topic:'behavioural', type:'open', id:'beh-competing-priorities', title:'Too many requests at once', diff:'Medium',
 prompt:'Tell me about a time several stakeholders asked you for work at the same time and you could not do it all. How did you decide what to do first?',
 hint:'Describe the criteria you used, who you involved in the call, and how you told the people whose work you put back.',
 points:['The specific requests, who asked, and why they could not all be done in the time available.','A clear way of ranking them tied to impact: the decision each request fed, its deadline, the cost of delay and the effort needed, rather than who asked first or loudest.','Involved their manager or used the team\'s agreed goals when requests from senior people conflicted, rather than deciding alone or saying yes to everything.','Negotiated scope: a smaller or quicker version of some requests, reuse of an existing analysis or dashboard, or pointing people to data they could query themselves.','Told the people whose work was delayed early, with the reason and a realistic new date.','The outcome, and what they changed afterwards, such as a shared intake process or a visible queue of work.'],
 refs:[['National Careers Service (UK), The STAR method','https://nationalcareers.service.gov.uk/careers-advice/interview-advice/the-star-method'],['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/']]},
{topic:'behavioural', type:'open', id:'beh-speed-vs-rigour', title:'Rigour against a deadline', diff:'Medium',
 prompt:'Tell me about a time you had to deliver an analysis under a tight deadline and could not be as thorough as you wanted. What did you cut, and what did you refuse to cut?',
 hint:'Explain how you judged which shortcuts were safe for this particular decision, and how you told your audience about the limits.',
 points:['The deadline and why it was real, such as a launch review or a budget cut-off, and the decision the analysis would inform.','Matched the rigour to the stakes: how easily the decision could be reversed and how costly a wrong answer would be.','Named what they cut (for example fewer segments, a simpler model, a rough write-up) and what they would not cut (correct data, a sanity check of the headline number, a fair comparison).','Stated the uncertainty openly, as a range or a confidence level, rather than a number more precise than the work supported.','Followed up where it mattered: finished the fuller analysis afterwards and confirmed or corrected the quick answer with the same audience.','Whether the quick answer held up, and what they would do differently, such as keeping reusable queries or checks ready for the next rush.'],
 refs:[['U.S. Office of Personnel Management, Structured Interviews: A Practical Guide, Table 4: example probes for behavioral interview questions (2008)','https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/guide.pdf'],['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/']]},
{topic:'behavioural', type:'open', id:'beh-ownership', title:'Fixing a problem nobody owned', diff:'Medium',
 prompt:'Tell me about a time you took ownership of a problem that was outside your role, or that nobody else owned.',
 hint:'Explain how you noticed the problem, why you chose to act, and how you got it fixed for good without overstepping.',
 points:['A specific problem with a real cost, such as broken event tracking, teams using conflicting definitions of the same metric, or a data pipeline that kept failing, and why nobody owned it.','How they noticed it and sized its cost, for example hours lost each week or decisions made on wrong numbers, to justify spending time on it.','Judgement about scope: agreed it with their manager, balanced it against their main work, and brought in the system\'s owners rather than quietly taking over another team\'s work.','The concrete actions they took themselves, such as writing the fix, documenting the definition or setting up monitoring.','Made the fix last: handed it to a clear owner, or added documentation or an automated check so the problem would not come back.','The measurable result, and what the experience taught them.'],
 refs:[['GOV.UK Cabinet Office, Success Profiles: candidate overview (updated 2025)','https://www.gov.uk/government/publications/success-profiles/success-profiles-candidate-overview'],['MIT Career Advising & Professional Development, Using the STAR method for your next behavioral interview','https://capd.mit.edu/resources/the-star-method-for-behavioral-interviews/']]},
{topic:'behavioural', type:'open', id:'beh-metric-disagreement', title:'Disagreeing with your manager about a metric', diff:'Hard',
 prompt:'Tell me about a time you disagreed with your manager or a senior stakeholder about a metric, or about the conclusion they drew from data. How was it resolved?\n\nFollow-up: looking back, were you right, and would you handle it the same way?',
 hint:'Show what the disagreement was about, how you tested your own view and how you raised it, and be candid about the outcome even if it went against you.',
 points:['A concrete disagreement of substance, for example a success metric that could be gamed, or a conclusion drawn from a result that was not significant or was confounded, and why it mattered for the decision.','Started by understanding the other person\'s position: what they needed the metric or conclusion to do, and what they might know that the candidate did not.','Tested their own view with evidence rather than opinion: re-ran the numbers, checked an alternative explanation, or showed how the metric behaved on past data.','Raised it directly and respectfully with the person, often privately first, rather than going around them or airing it in a large meeting.','A clear resolution: the metric or conclusion changed, a compromise such as adding a guardrail metric, or the candidate accepted the decision, recorded the risk and supported it; a strong answer does not require having won.','Reflection that shows openness: what they would do differently, and whether events proved them right or taught them something about the other view.'],
 refs:[['U.S. Office of Personnel Management, Structured Interviews: A Practical Guide, Table 4: example probes for behavioral interview questions (2008)','https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/guide.pdf'],['Harvard Mignone Center for Career Success, Interviewing, section on behavioral interviews','https://careerservices.fas.harvard.edu/resources/interviewing/']]},
{topic:'behavioural', type:'open', id:'beh-unwelcome-results', title:'Delivering results nobody wanted', diff:'Hard',
 prompt:'Tell me about a time you had to tell a team that their experiment had failed, or that their launch had hurt a key metric. How did they react, and what did you do?',
 hint:'Show how you made sure the bad news was right before you shared it, how you delivered it, and what happened to the decision afterwards.',
 points:['Real stakes: a team that had invested in the work and expected good news, and what was riding on it, such as a launch or a quarterly goal.','Made sure the result was solid before sharing it: checked that the experiment was set up and logged correctly, the metric definitions and whether the effect held across major segments, without hunting for a more favourable cut.','Gave the owners an early, private heads-up rather than surprising them in a large meeting.','Delivered it clearly and without blame: the result, the size of the effect and how confident they were in it, and what it did and did not mean.','Turned it into a next step: what was learnt about users, which ideas looked worth testing next, and a clear recommendation on the launch.','Held firm under pressure to reframe or cherry-pick the result, while staying open to genuine analytical objections.','The outcome, such as the launch stopped, rolled back or redesigned, and what they learnt about delivering unwelcome findings.'],
 refs:[['Harvard Mignone Center for Career Success, Interviewing, section on behavioral interviews','https://careerservices.fas.harvard.edu/resources/interviewing/'],['U.S. Office of Personnel Management, Structured Interviews: A Practical Guide, Table 4: example probes for behavioral interview questions (2008)','https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/guide.pdf']]},
{topic:'behavioural', type:'open', id:'beh-own-mistake', title:'A mistake in your own analysis', diff:'Hard',
 prompt:'Tell me about a time you made a mistake in an analysis that other people were relying on. How did you find it, and what did you do?\n\nFollow-up: what did you change afterwards so it would not happen again?',
 hint:'Choose a real mistake with consequences, own it plainly, and spend as much time on the fix and the prevention as on the mistake.',
 points:['A genuine mistake with consequences, such as a join that double-counted rows, a filter that silently dropped a segment or a metric computed over the wrong dates, not a strength in disguise.','Clear ownership in the first person: what they got wrong and why, without blaming the data, the tools or colleagues.','Acted quickly once they found it: worked out how much it changed the conclusion and told the people relying on it promptly, before more decisions were made on it.','Corrected the analysis and explained the corrected result and what it changed in the recommendation.','Fixed the cause, not just the instance: added checks such as reconciling row counts, comparing against a known figure, tests on key queries or peer review.','What they do differently now, ideally with evidence that the change has caught problems since.'],
 refs:[['Harvard Mignone Center for Career Success, Interviewing, section on behavioral interviews','https://careerservices.fas.harvard.edu/resources/interviewing/'],['U.S. Office of Personnel Management, Structured Interviews: A Practical Guide, Table 4: example probes for behavioral interview questions (2008)','https://www.opm.gov/policy-data-oversight/assessment-and-selection/structured-interviews/guide.pdf']]},
];

if (typeof module !== 'undefined') module.exports = { SEED, TABLES, SCHEMA_TEXT, TOPICS, TNAME, Q };
