# 08 — SQL & Database

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Database, DBMS and RDBMS

A DBMS is software that stores, updates and searches data. An RDBMS is a DBMS that keeps the data in tables, which have rows and columns, and it links the tables to each other using keys. You ask questions to it using a language called SQL. MySQL, PostgreSQL and Oracle are examples. In my projects, PLMS and LBMS are on MySQL, and the product data of Rendra is on PostgreSQL.

---

### 2. Types of SQL commands

SQL commands come in a few groups. DDL, which is Data Definition Language, changes the structure of tables, and it has `CREATE`, `ALTER`, `DROP` and `TRUNCATE`. DML, which is Data Manipulation Language, changes the data inside tables, and it has `INSERT`, `UPDATE` and `DELETE`. Some people call `SELECT` DQL, for Data Query Language, and some count it as DML. DCL, which is Data Control Language, handles permissions with `GRANT` and `REVOKE`. TCL, which is Transaction Control Language, handles transactions with `COMMIT`, `ROLLBACK` and `SAVEPOINT`. For example, adding a column is DDL, and adding a row is DML. One difference between databases is that in MySQL, DDL commits by itself, so you cannot roll it back. In PostgreSQL, DDL can be rolled back too. In Rendra, the PostgreSQL schema is built with Flyway migrations, where every DDL change is a versioned SQL file, like `V3__add_column.sql`, and it runs once, in order.

---

### 3. Keys and constraints

A primary key is the identity of a row. It must be unique and not NULL, and a table has only one primary key, though it can be made of many columns together. A unique key also stops duplicates, but it allows NULL, and a table can have many unique keys. For example, `id` is the primary key of an employee table, and `email` can be a unique key. Candidate keys are all the columns that could have been the primary key, like `id`, `email` or `pan_number`. One of them becomes the primary key, and the others are called alternate keys. A composite key is a key made of two or more columns together, like `order_item(order_id, product_id)`. A foreign key points to the primary key of another table. It stops you from adding a `dept_id` that does not exist in the department table, and this rule is called referential integrity. With `ON DELETE CASCADE`, `SET NULL` or `RESTRICT`, you say what should happen to the child rows when the parent row is deleted. Besides keys, there are other constraints, like `NOT NULL`, `UNIQUE`, `CHECK` and `DEFAULT`. In MySQL, `CHECK` is enforced from version 8.0.16. In MySQL InnoDB, the primary key is also the clustered index, which we will see later.

```sql
CREATE TABLE employee (
    id      INT PRIMARY KEY,
    name    VARCHAR(50) NOT NULL,
    salary  DECIMAL(10,2) CHECK (salary > 0),
    dept_id INT,
    FOREIGN KEY (dept_id) REFERENCES department(id) ON DELETE SET NULL
);
```

---

### 4. Joins

A join puts the rows of two tables together using a matching column. Let us use two small tables. In the employee table, Amit has id 1, salary 90000, department 10 and no manager. Neha has id 2, salary 60000, department 20 and manager 1. Ravi has id 3, salary 70000, no department and manager 1. The department table has 10 IT, 20 HR and 30 Sales. So Ravi has no department, and Sales has no employee. Now we join with `ON e.dept_id = d.id`. An INNER JOIN returns only the rows that match, so you get Amit with IT and Neha with HR. A LEFT JOIN returns all the rows of the left table, which is employee, and puts NULL where there is no match. So you also get Ravi with NULL. A RIGHT JOIN is the opposite, and it returns all the rows of the department table, so you get Sales with NULL. A FULL OUTER JOIN returns all the rows from both sides, so you get four rows. A CROSS JOIN returns every combination, so 3 employees and 3 departments give 9 rows. MySQL does not have FULL OUTER JOIN, so you use a LEFT JOIN, then UNION, then a RIGHT JOIN.

```
INNER JOIN       LEFT JOIN        RIGHT JOIN       FULL OUTER JOIN
Amit  - IT       Amit  - IT       Amit  - IT       Amit  - IT
Neha  - HR       Neha  - HR       Neha  - HR       Neha  - HR
                 Ravi  - NULL     NULL  - Sales    Ravi  - NULL
                                                   NULL  - Sales
```

A self join is a table joined with itself, using two aliases. The common example is employee and manager, because both are in the same table. You join `e.manager_id` with `m.id`, and each employee row shows the name of his manager. To find the rows that have no match, you use a LEFT JOIN and then check `WHERE right_table.id IS NULL`, and this is called an anti join. For example, `department d LEFT JOIN employee e ... WHERE e.id IS NULL` gives Sales. A self join can also find duplicates, like the same email with different ids. In MySQL, you can also delete them with it, using `DELETE e1 FROM employee e1 JOIN employee e2 ON e1.email = e2.email AND e1.id > e2.id`.

```sql
SELECT e.name AS employee, m.name AS manager
FROM employee e
JOIN employee m ON e.manager_id = m.id;      -- Neha -> Amit, Ravi -> Amit
```

---

### 5. Query order, WHERE vs HAVING and GROUP BY

We write `SELECT` first, but the database runs it later. The real order is this. First `FROM` and `JOIN`, then `WHERE`, then `GROUP BY`, then `HAVING`, then `SELECT`, where the window functions are also calculated, then `DISTINCT`, then `ORDER BY`, and `LIMIT` at the end. That is why you cannot use a `SELECT` alias inside `WHERE`, because the alias does not exist yet at that time. You also cannot use an aggregate like `COUNT()` in `WHERE`. But you can use the alias in `ORDER BY`. `WHERE` filters the rows before the grouping, and `HAVING` filters the groups after the grouping, so only `HAVING` can use aggregates like `COUNT` and `SUM`. `GROUP BY` puts the rows with the same value into one group. Every column in `SELECT` that is not inside an aggregate must also be in `GROUP BY`, and MySQL checks this by default since 5.7 with `ONLY_FULL_GROUP_BY`. The aggregates are `COUNT`, `SUM`, `AVG`, `MIN` and `MAX`, and they ignore NULL. So `COUNT(*)` counts all the rows, `COUNT(column)` counts only the rows where the column is not NULL, and `COUNT(DISTINCT column)` counts the unique values. The default of `ORDER BY` is `ASC`, which means smaller first. In LBMS, which is a reverse auction where the lowest bid wins, one query had `ORDER BY bidAmount DESC`, so the auto-allocation was picking the highest bid. I fixed this bug by changing it to `ASC`.

```sql
SELECT dept_id, COUNT(*) AS total
FROM employee
WHERE salary > 30000        -- filters rows
GROUP BY dept_id
HAVING COUNT(*) > 5;        -- filters groups
```

---

### 6. Subquery and correlated subquery

A subquery is a query inside another query. A normal subquery runs only once. In the first example below, the inner query finds the average salary one time, and the outer query uses it. A correlated subquery uses a column from the outer query, so it runs again for every outer row. In the second example, for each employee, the inner query finds the average of his own department. This can be slow on big tables, and many times a join or a window function is better. A subquery inside `FROM` is called a derived table, and it must have an alias.

```sql
SELECT name FROM employee
WHERE salary > (SELECT AVG(salary) FROM employee);

SELECT e.name FROM employee e
WHERE e.salary > (SELECT AVG(x.salary) FROM employee x WHERE x.dept_id = e.dept_id);
```

---

### 7. IN vs EXISTS and the NOT IN trap

`IN` matches a value against a list. `EXISTS` only checks if the subquery returns any row at all, and it stops at the first match. The old advice was to use `EXISTS` for a big subquery. But modern MySQL and PostgreSQL often make the same plan for both, which is called a semi join, so if you are not sure, check with `EXPLAIN`. The real danger is with `NOT IN`. If the subquery returns even one NULL, `NOT IN` returns no rows at all. The reason is that `id NOT IN (10, 20, NULL)` means `id <> 10 AND id <> 20 AND id <> NULL`, and a comparison with NULL gives unknown, not true, so the whole condition is never true. So you use `NOT EXISTS` instead.

```sql
-- Ravi's dept_id is NULL, so this returns nothing. Sales is missing too!
SELECT name FROM department WHERE id NOT IN (SELECT dept_id FROM employee);

-- The right way. Result: Sales
SELECT d.name FROM department d
WHERE NOT EXISTS (SELECT 1 FROM employee e WHERE e.dept_id = d.id);
```

---

### 8. UNION vs UNION ALL

Both put the rows of two queries one below the other. The number of columns and their types must match. `UNION` removes the duplicates, so it is slower, because the database has to compare or sort all the rows to find them. `UNION ALL` keeps everything, so it is faster. If you know there are no duplicates, use `UNION ALL`.

---

### 9. Window functions

A window function does a calculation over a group of rows, but it keeps every row. This is the big difference from `GROUP BY`, which squeezes each group into one row. Think of a class list where you write the rank next to each child, and no child disappears. You write it as `function() OVER (PARTITION BY column ORDER BY column)`. `PARTITION BY` makes the groups, and `ORDER BY` sets the order inside each group. The three famous ranking functions are `ROW_NUMBER`, `RANK` and `DENSE_RANK`. `ROW_NUMBER` gives a different number to every row, even on a tie. `RANK` gives the same rank on a tie and then skips numbers. `DENSE_RANK` gives the same rank on a tie and does not skip. Here is an example with `PARTITION BY dept ORDER BY salary DESC`. The HR department is a new partition, so Karan starts again from 1.

```
name   dept  salary  ROW_NUMBER  RANK  DENSE_RANK
Amit   IT    90000   1           1     1
Neha   IT    80000   2           2     2
Ravi   IT    80000   3           2     2
Priya  IT    60000   4           4     3
Karan  HR    70000   1           1     1
```

`LAG` gives the value of the previous row, and `LEAD` gives the value of the next row, which is useful for a month-over-month change. `SUM() OVER (ORDER BY ...)` gives a running total. And `SUM(salary) OVER (PARTITION BY dept)` shows the total of the whole department on every row. For example, you can show each employee's salary and the average of his department in the same row.

```
month    amount  LAG(amount)  LEAD(amount)  SUM(amount) OVER (ORDER BY month)
2024-01  100     NULL         150           100
2024-02  150     100          120           250
2024-03  120     150          NULL          370
```

A window function cannot be used in `WHERE`, because it is calculated at the `SELECT` step. If you want a filter like "top 3", you put the query inside a CTE or a subquery and then filter outside. A window function is also calculated after `GROUP BY`, so you can write an aggregate like `MIN(bidAmount)` inside `OVER`. You can also use `ROW_NUMBER() OVER (PARTITION BY email ORDER BY id)` to remove duplicates. You keep the row with `rn = 1`, and the rows with `rn > 1` are the duplicates, so you delete their ids with `DELETE ... WHERE id IN (...)`. MySQL does not let you read the same table directly in a subquery while deleting from it, so you need one extra `SELECT` layer. In LBMS, I wrote window functions in native SQL. After `GROUP BY bidNumber, supplierCode`, I used `RANK() OVER (PARTITION BY bidNumber ORDER BY MIN(bidAmount) ASC)` to get the rank of each supplier in a bid, and I used RANK so two suppliers with the same amount get the same rank. I used `ROW_NUMBER() OVER (PARTITION BY supplierCode ORDER BY bidAmount ASC, id DESC)` to keep one best row per supplier. For the latest bid of each supplier, I joined back a subquery with `MAX(id) ... GROUP BY bidNumber`.

---

### 10. CTE (WITH clause)

A CTE gives a name to a query, and the query below it uses that name like a table. It lives only for that one query. It makes the code easier to read from top to bottom, compared to nested subqueries. A recursive CTE, written with `WITH RECURSIVE`, calls itself, and it is good for tree data, like an employee, his manager, and the manager's manager. In MySQL, CTEs are available from version 8.0.

```sql
WITH ranked AS (
    SELECT name, dept_id, salary,
           DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
    FROM employee
)
SELECT name, dept_id, salary FROM ranked WHERE rnk <= 3;     -- top 3 salaries in each dept
```

---

### 11. Index

An index is like the index at the back of a book. Without it, the database reads the whole table, which is called a full table scan. With it, the database goes straight to the right place. The default type in MySQL and PostgreSQL is the B-tree, which is a sorted and balanced tree, so a search takes O(log n). It helps with `=`, with ranges like `>`, `<` and `BETWEEN`, with `ORDER BY`, and with `LIKE 'abc%'`. It does not help with `LIKE '%abc'`, because the start of the word is not known. The cost is that every `INSERT`, `UPDATE` and `DELETE` must also update the index, so writes get slower, and it also takes extra space. An index does not help much on a column with very few different values, like `is_active`, or on very small tables. An index is also not used when you put a function on the column, like `WHERE YEAR(created_at) = 2024`. For that, write a range, `created_at >= '2024-01-01' AND created_at < '2025-01-01'`. It is also not used for `LIKE '%abc'`, or when the types do not match, like comparing a VARCHAR column with a number.

An index can be clustered or non-clustered. In a clustered index, the table data itself is stored in the order of the index, like a dictionary where the words are sorted. So a table can have only one. A non-clustered index, which is also called secondary, is a separate structure that points to the rows, like the index at the back of a book with page numbers, and a table can have many. In MySQL InnoDB, the primary key is the clustered index. A secondary index stores the key and the primary key value, so a lookup goes from the secondary index to the primary key and then to the row. In PostgreSQL, the table is a heap, and all indexes are secondary. A covering index has all the columns that the query needs, so the database does not go to the table at all. A composite index is on more than one column, like `INDEX (a, b, c)`. It is sorted by `a` first, then `b`, then `c`, like a phone book sorted by surname and then first name. So it works for a query on `a`, on `a` and `b`, or on all three. It does not work for `b` alone or `c` alone, because the left column `a` is missing. For a query on `a` and `c`, only `a` uses the index, because `b` is missing in the middle. This is the leftmost prefix rule. You put the columns with `=` first and the range column last. In PLMS, the data of about 30 plants is in one table, every record has a plant code, and every query on central is filtered by plant code. So in a composite index, the first column should be the plant code, like `(plant_code, created_at)`.

---

### 12. EXPLAIN and query optimization

`EXPLAIN SELECT ...` shows you how the database will run your query. This is called the execution plan. In MySQL, `type = ALL` means a full table scan, which is bad, `key` shows which index is used, `rows` shows how many rows will be read, and `Using filesort` or `Using temporary` in `Extra` means extra work. In PostgreSQL, `Seq Scan` is a full scan and `Index Scan` means an index is used. `EXPLAIN ANALYZE` actually runs the query and shows the real time. To optimize a slow query, you first find it, using the MySQL slow query log or `pg_stat_statements` in PostgreSQL. Then you run `EXPLAIN` and look for a full scan and a big `rows` number. Then you add the right index for the `WHERE`, `JOIN` and `ORDER BY` columns, and with a composite index, you keep the right order. You select only the needed columns and not `SELECT *`. You avoid functions on indexed columns and wildcards at the start of `LIKE`. You use keyset pagination instead of a big `OFFSET`, which we will see at the end. With JPA, you also check for the N+1 problem. N+1 means one query for the list and then one more query for each row. You fix it with `JOIN FETCH` or a batch fetch.

---

### 13. Normalization and denormalization

Normalization means splitting the data into proper tables, so there is no duplicate data. Duplicate data causes problems. You update it in one place and the old value stays in another place, which is an update problem. You cannot add a department without an employee, which is an insert problem. When you remove the last employee, the department information is also gone, which is a delete problem. The first normal form, 1NF, says every cell has only one value. So `phones = "98100, 98200"` is wrong, and you make a separate `employee_phone` table. The second normal form, 2NF, says it is 1NF and every column depends on the whole composite key, not just a part of it. In `order_item(order_id, product_id, product_name)`, the `product_name` depends only on `product_id`, so you move it to a `product` table. The third normal form, 3NF, says it is 2NF and a non-key column must not depend on another non-key column. In `employee(id, dept_id, dept_name)`, the `dept_name` really depends on `dept_id`, so you make a `department` table. A simple line to remember is that every column depends on "the key, the whole key, and nothing but the key". Denormalization is the opposite. You keep some duplicate data on purpose, so reads are faster and you need fewer joins, for example a copy of `customer_name` in the `orders` table. It is useful for reports and dashboards. The cost is that writes must update more places, and the data can get out of sync.

---

### 14. Transactions and ACID

A transaction is a group of queries that either all happen or none happen. A bank transfer is the best example. Money must leave one account and reach the other, or nothing should happen. ACID is the set of rules for a safe transaction. Atomicity means all or nothing. Consistency means the data follows all the rules, like constraints, before and after. Isolation means transactions running at the same time do not disturb each other. Durability means that once data is committed, it stays even after a crash. In Spring, `@Transactional` does this for you. It commits if the method finishes well, and it rolls back if a runtime exception comes.

```sql
START TRANSACTION;
UPDATE account SET balance = balance - 500 WHERE id = 1;
UPDATE account SET balance = balance + 500 WHERE id = 2;
COMMIT;      -- if an error comes in between, ROLLBACK
```

---

### 15. Isolation levels and read problems

When two transactions run at the same time, three problems can happen. A dirty read is when you read data that another transaction has not committed yet, and later it is rolled back. A non-repeatable read is when you read the same row twice, and someone updated and committed in between, so you get a different value the second time. A phantom read is when you run the same query twice, and someone inserted a new row in between, so an extra row appears the second time. The isolation levels decide how many of these problems are stopped. READ UNCOMMITTED stops none of them. READ COMMITTED stops dirty reads. REPEATABLE READ stops dirty reads and non-repeatable reads, and by the SQL standard it still allows phantom reads. SERIALIZABLE stops all three. A higher level is safer but slower, because fewer things can run together. The default in MySQL InnoDB is REPEATABLE READ, and InnoDB also stops most phantoms with snapshots and gap locks. The default in PostgreSQL is READ COMMITTED. Databases use MVCC, which means each transaction sees a snapshot of the data, so readers do not block writers. In Spring, you set it with `@Transactional(isolation = Isolation.READ_COMMITTED)`.

---

### 16. Locks

A shared lock is for reading, and many transactions can read together. An exclusive lock is for writing, and when one transaction writes, the others must wait. A row-level lock, in InnoDB and PostgreSQL, locks only that row, while a table-level lock locks the whole table. There are two ways to think about locking. Pessimistic locking means you take the lock first. `SELECT ... FOR UPDATE` keeps the row locked until the commit, so others wait. It is good when conflicts are frequent. Optimistic locking uses no lock. You keep a `version` column, and at update time, if the version has changed, the update fails and you retry. In JPA, you use `@Version`. It is good when conflicts are rare. A deadlock happens when two transactions wait for each other's locks. T1 holds A and wants B, and T2 holds B and wants A. The database rolls back one of them. To avoid it, you lock the rows always in the same order, and you keep transactions short.

---

### 17. DELETE, TRUNCATE and DROP

`DELETE` is a DML command. It removes rows, you can choose them with `WHERE`, it fires the delete triggers, and it can be rolled back. It is slower, because it works row by row and logs every row. `TRUNCATE` is a DDL command. It removes all the rows quickly but keeps the table, and it has no `WHERE` and does not fire the delete triggers. In MySQL, it also resets the auto increment, and it cannot be rolled back because DDL commits by itself. `DROP` removes the whole table, with its data, structure and indexes. In MySQL, it cannot be rolled back either. In PostgreSQL, `TRUNCATE` and `DROP` can be rolled back inside a transaction. So you use `DELETE` for some rows, `TRUNCATE` to empty a table, and `DROP` to remove the table itself.

---

### 18. CHAR, VARCHAR and the type for money

`CHAR(n)` is fixed length, so it always uses the full size, even for "abc", and the rest is filled with spaces. It is good for fixed codes, like a country code `IN` or a `Y/N` flag. `VARCHAR(n)` is variable length and uses only what is needed, plus one or two bytes to store the length. It is good for names and emails. For money, you use `DECIMAL(p, s)` and not `FLOAT` or `DOUBLE`, because float gives rounding errors. In LBMS, I used `BigDecimal` in Java for amounts, and its partner type in the database is `DECIMAL`.

---

### 19. View

A view is a saved `SELECT` query that works like a table. A normal view does not store data, and the query inside runs every time you use the view. It gives you a simple name for a long query, and it helps with security, for example you can give a view that hides the salary column. A materialized view, which is in PostgreSQL, stores the result, so it is fast, but you must `REFRESH` it to update the data.

---

### 20. Stored procedure, function and trigger

A stored procedure is a SQL program saved inside the database. You run it with `CALL`, and it can take IN and OUT parameters. A function returns one value, and you can use it inside a `SELECT`. A trigger runs by itself on an `INSERT`, `UPDATE` or `DELETE`, either `BEFORE` or `AFTER`, for example to write an audit log. The problem is that the logic hides inside the database, and it is harder to test and debug. So in Spring apps, I keep most of the business logic in Java.

---

### 21. SQL vs NoSQL

SQL databases, like MySQL and PostgreSQL, keep data in tables with rows and columns. The schema is fixed, so you define it first. You use joins and foreign keys for relations. They usually scale up with a bigger server and read replicas, and they have strong ACID transactions. They are good for structured data with relations, and for money, like orders and payments. NoSQL databases, like MongoDB, keep documents that look like JSON, in collections. The schema is flexible, so every document can be different. You usually put the related data inside the same document, and `$lookup` is used rarely. They scale out easily with sharding. MongoDB is atomic for one document, and transactions across many documents are supported since version 4.0, but SQL is still stronger for that. So you use NoSQL when the schema changes often or the data is very big. There are different kinds of NoSQL, which are document (MongoDB), key-value (Redis), column-family (Cassandra) and graph (Neo4j). In Rendra, I use all three together. The product data is in PostgreSQL with Flyway migrations, every generated app has its own MongoDB database, and there is also Redis.

---

### 22. Pagination: OFFSET vs keyset

With OFFSET, you skip the earlier rows and take the next ones. It is simple, and you can jump to any page number. But the database has to read and throw away all the earlier rows, here 100000 of them, so deep pages get slow. Also, if a new row comes in between, some row can repeat or be missed. With keyset pagination, which is also called seek, you remember the last `id` of the previous page and ask for the rows after it. The database uses the index to go straight there, so page 1 and page 5000 are equally fast. The downside is that you cannot jump to a page number, only to next and previous, and the sort column must be unique. Spring Data's `Pageable` uses LIMIT and OFFSET inside. For infinite scroll and big tables, keyset is better.

```sql
SELECT * FROM orders ORDER BY id LIMIT 20 OFFSET 100000;          -- offset
SELECT * FROM orders WHERE id > :lastId ORDER BY id LIMIT 20;      -- keyset
```

---

### Quick revision

- DDL is structure, DML is data, DCL is permission, TCL is transaction
- Primary key is unique and not null, only one. Unique key allows NULL, and a table can have many
- INNER is only matches, LEFT is all of the left, FULL is both sides, CROSS is every combination
- Order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT
- WHERE filters rows, HAVING filters groups. `COUNT(*)` counts all rows, `COUNT(col)` skips NULL
- NOT IN with a NULL gives an empty result, so use NOT EXISTS
- UNION removes duplicates, UNION ALL does not and is faster
- ROW_NUMBER is 1,2,3,4. RANK is 1,2,2,4. DENSE_RANK is 1,2,2,3
- A window function keeps all rows and cannot be used in WHERE. Use a CTE
- Index is a B-tree. Reads are fast and writes are slower. Composite index follows the leftmost prefix
- A function on an indexed column stops the index from working
- In InnoDB, the primary key is the clustered index
- 1NF is one value, 2NF is the whole key, 3NF is nothing but the key
- MySQL default is REPEATABLE READ, PostgreSQL default is READ COMMITTED
- DELETE has WHERE and rollback, TRUNCATE is fast, DROP removes the table
- Use DECIMAL for money, and keyset pagination on big tables

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**Q1. What is the difference between a DBMS and an RDBMS?**
A DBMS is software that stores and manages data. An RDBMS stores data in tables with rows and columns, and links the tables using keys. We query it with SQL.

MySQL, PostgreSQL and Oracle are examples. In my projects, PLMS and LBMS use MySQL.

**⭐ Q2. What are DDL, DML, DCL and TCL?**
These are the types of SQL commands. DDL defines the structure of tables, like CREATE, ALTER, DROP and TRUNCATE. DML changes the data, like INSERT, UPDATE and DELETE.

DCL manages permissions with GRANT and REVOKE. TCL manages transactions with COMMIT, ROLLBACK and SAVEPOINT. SELECT is sometimes called DQL.

For example, adding a column is DDL, and adding a row is DML.

**If they ask more:** In MySQL, DDL commits automatically, so we can't roll it back. In PostgreSQL, DDL can be rolled back. In Rendra, I keep DDL changes in Flyway migration files.

**⭐ Q3. What is the difference between a primary key and a unique key?**
Both stop duplicate values. A primary key can't be NULL, and a table can have only one primary key. A unique key allows NULL, and a table can have many unique keys.

For example, `id` is the primary key of an employee table. And `email` can be a unique key, because no two employees should share an email.

**If they ask more:** A primary key can be made of many columns together. That's called a composite key. In MySQL InnoDB, the primary key is also the clustered index.

**Q4. What are foreign, candidate and composite keys?**
A foreign key points to the primary key of another table. So we can't insert a value that doesn't exist in the parent table. For example, a `dept_id` that has no department.

Candidate keys are all the columns that could be the primary key, like id or email. A composite key is made of two or more columns together, like order id and product id.

**⭐ Q5. Explain the types of joins.**
An inner join returns only the matching rows. A left join returns all rows from the left table, with NULL where there's no match. A right join is the opposite.

A full outer join returns all rows from both sides. A cross join returns every combination, so 3 rows and 3 rows give 9.

For example, a left join of employee and department shows an employee even if his department is NULL. MySQL doesn't have a full outer join. So we use a left join, UNION, and a right join.

**If they ask more:** To find rows with no match, I use a left join and then check `WHERE right_table.id IS NULL`. That's called an anti join.

**Q6. What is a self join?**
A self join joins a table with itself, using two aliases. The common example is employee and manager, because both are in the same employee table.

I join `e.manager_id` with `m.id`. Then each employee row shows his manager's name.

**⭐ Q7. What is the difference between WHERE and HAVING?**
WHERE filters rows before grouping, so it can't use aggregate functions. HAVING filters groups after GROUP BY, so it can use COUNT, SUM and others.

For example, I use WHERE to take only employees with salary above 30000. Then I group by department. Then I use HAVING COUNT(*) > 5 to keep only big departments.

**If they ask more:** WHERE can't use a SELECT alias either, because the database runs WHERE before SELECT.

**Q8. In what order does SQL run a query?**
FROM and JOIN first. Then WHERE, GROUP BY, HAVING, SELECT, DISTINCT, ORDER BY, and LIMIT last.

That's why I can't use a SELECT alias inside WHERE. At that time, the alias doesn't exist yet. But I can use it in ORDER BY.

**Q9. What is the difference between COUNT(*) and COUNT(column)?**
COUNT(*) counts all rows. COUNT(column) counts only the rows where that column is not NULL, because aggregate functions ignore NULLs.

COUNT(DISTINCT column) counts only the unique values.

**⭐ Q10. What is a correlated subquery?**
It's a subquery that uses a column from the outer query. So it runs again for every outer row. A normal subquery runs only once.

For example, finding employees who earn more than their own department's average. For each employee, the subquery calculates the average of his department.

Correlated subqueries can be slow on big tables. So sometimes a join or a window function is better.

**If they ask more:** The same query with a window function is `AVG(salary) OVER (PARTITION BY dept_id)`. It calculates all averages in one pass.

**⭐ Q11. What is the difference between IN and EXISTS?**
IN checks if a value is in a list. EXISTS only checks if the subquery returns any row, and it stops at the first match.

Modern optimizers often run both the same way. If I'm not sure, I check with EXPLAIN.

But NOT IN has a trap. If the subquery returns even one NULL, NOT IN returns no rows. So I use NOT EXISTS instead.

**If they ask more:** The reason is that comparing with NULL gives unknown, not true. So `id NOT IN (10, 20, NULL)` is never true.

**⭐ Q12. What is the difference between UNION and UNION ALL?**
Both combine the rows of two queries, one below the other. UNION removes duplicates, so it's slower. UNION ALL keeps everything, so it's faster.

The number of columns and their types must match in both queries. If I know there are no duplicates, I use UNION ALL.

**If they ask more:** UNION has to sort or compare all rows to find the duplicates. That's the extra cost.

**⭐ Q13. What are window functions?**
A window function does a calculation over a group of rows, but it keeps every row. GROUP BY, in comparison, squeezes the group into one row.

We write it with OVER, PARTITION BY and ORDER BY. Examples are ROW_NUMBER, RANK, DENSE_RANK, LAG, LEAD, and SUM with OVER for a running total. LAG gives the previous row's value, and LEAD gives the next row's value.

For example, I can show each employee's salary and the average of his department in the same row.

**If they ask more:** A window function can't be used in WHERE. I put the query in a CTE or a subquery, and then filter outside.

**⭐ Q14. What is the difference between ROW_NUMBER, RANK and DENSE_RANK?**
ROW_NUMBER gives a different number to every row, even on a tie. So it gives 1, 2, 3, 4. RANK gives the same rank on a tie and then skips, like 1, 2, 2, 4. DENSE_RANK gives the same rank and doesn't skip, like 1, 2, 2, 3.

In my bidding project, I used RANK to rank suppliers by their lowest bid. So two suppliers with the same amount got the same rank. I used ROW_NUMBER to keep only one best row per supplier.

**If they ask more:** For the Nth highest salary, I use DENSE_RANK, so equal salaries share one rank and there is no gap.

**Q15. What is a CTE?**
A CTE is a named temporary result, written with WITH. It lives only for one query. It makes long queries easier to read than nested subqueries.

A recursive CTE can walk a tree, like an employee and manager hierarchy. In MySQL, CTEs are available from version 8.

**⭐ Q16. What is an index, and how does it work?**
An index is like the index at the back of a book. Without it, the database scans the whole table. With it, the database goes straight to the right place.

Most indexes are B-trees. A B-tree is sorted and balanced, so a search takes O(log n). It helps with equals, ranges, ORDER BY and `LIKE 'abc%'`.

The cost is slower writes and extra space, because every insert, update and delete also updates the index.

**If they ask more:** An index doesn't work if I put a function on the column, like `YEAR(created_at)`. It also doesn't work for `LIKE '%abc'`.

**⭐ Q17. What is the difference between a clustered and a non-clustered index?**
In a clustered index, the table data itself is stored in the index order. So a table can have only one. A non-clustered index is a separate structure that points to the rows, and a table can have many.

In MySQL InnoDB, the primary key is the clustered index. A secondary index stores the primary key value, so a lookup goes secondary index, then primary key, then the row.

A simple example is a dictionary. The words themselves are sorted, and that's clustered.

**If they ask more:** In PostgreSQL, the table is a heap, and all indexes are secondary. A covering index has all the needed columns, so the database doesn't go to the table at all.

**⭐ Q18. What is a composite index, and what is the leftmost prefix rule?**
A composite index is on more than one column, like (a, b, c). It's sorted by a first, then b, then c. It's like a phone book, sorted by surname first and then first name.

So it works for queries on a, on a and b, or on all three. It doesn't work for b alone or c alone. I put the equality columns first and the range column last.

In PLMS, queries are filtered by plant code. So plant code should be the first column in a composite index.

**If they ask more:** For a query on a and c, the index is used only for a. The column b in the middle is missing, so c can't use the index.

**Q19. When can an index hurt, or not be used?**
Indexes slow down inserts, updates and deletes, because the index must also be updated. They also use extra space. They don't help much on columns with few different values, like a status flag.

An index is not used when I put a function on the column, like `YEAR(created_at)`. It's also not used when LIKE starts with a wildcard, or when the types don't match.

**⭐ Q20. How do you optimize a slow query?**
First I find the slow query, using the slow query log. Then I run EXPLAIN and look for a full table scan and a big row count.

I add the right index for the WHERE, JOIN and ORDER BY columns. I select only the needed columns instead of `SELECT *`. I avoid functions on indexed columns, and use keyset pagination instead of a big OFFSET.

With JPA, I also check for the N+1 problem.

**If they ask more:** N+1 means one query for the list and then one more query for each row. I fix it with JOIN FETCH or a batch fetch.

**⭐ Q21. What is normalization? Explain 1NF, 2NF and 3NF.**
Normalization splits data into proper tables to remove duplicate data. This avoids update, insert and delete problems.

1NF means every cell has a single value. 2NF means every column depends on the whole composite key, not just a part of it. 3NF means a non-key column doesn't depend on another non-key column.

For 3NF, an example is dept_name depending on dept_id. So I move it to a department table.

**If they ask more:** A simple way to remember it is "the key, the whole key, and nothing but the key".

**Q22. What is denormalization, and when do you use it?**
It means keeping some duplicate data on purpose, to make reads faster by avoiding joins. It's useful for reports and dashboards.

The cost is that writes must update more places, and the data can get out of sync.

**⭐ Q23. What is ACID?**
ACID is the set of rules for a safe transaction. A transaction is a group of queries that either all happen or none happen.

Atomicity means all or nothing. Consistency means the data follows all the rules before and after. Isolation means parallel transactions don't disturb each other. Durability means that once data is committed, it stays even after a crash.

A bank transfer is the best example. Money must leave one account and reach the other, or nothing should happen.

**If they ask more:** In Spring, `@Transactional` does this. It commits if the method finishes well, and rolls back on a runtime exception.

**⭐ Q24. What are isolation levels, and what problems do they solve?**
They decide how much parallel transactions can see of each other. There are four: READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ and SERIALIZABLE.

They protect against three problems. A dirty read is reading data that isn't committed yet. A non-repeatable read is when the same row gives a different value the second time. A phantom read is when new rows appear the second time.

Higher levels are safer but slower. The default in MySQL InnoDB is REPEATABLE READ, and in PostgreSQL it's READ COMMITTED.

**If they ask more:** Databases use MVCC, so each transaction sees a snapshot of the data. That's why readers don't block writers.

**Q25. What is the difference between optimistic and pessimistic locking? What is a deadlock?**
Pessimistic locking locks the row first, with SELECT FOR UPDATE, so others wait. Optimistic locking doesn't lock. It uses a version column, and the update fails if someone else changed the row. In JPA we use `@Version`.

A deadlock is when two transactions wait for each other's locks. The database rolls back one of them. To avoid it, I lock rows in the same order and keep transactions short.

**⭐ Q26. What is the difference between DELETE, TRUNCATE and DROP?**
DELETE is DML. It removes rows, can use WHERE, fires triggers, and can be rolled back. TRUNCATE is DDL. It removes all rows quickly but keeps the table.

In MySQL, TRUNCATE can't be rolled back, and it resets auto increment. DROP removes the whole table, with its structure and indexes.

So I use DELETE for some rows, TRUNCATE to empty a table, and DROP to remove the table.

**If they ask more:** DELETE is slower because it logs every row. In PostgreSQL, TRUNCATE and DROP can be rolled back inside a transaction.

**Q27. What is the difference between CHAR and VARCHAR?**
CHAR is fixed length, so it always uses the full size. It's good for fixed codes, like a country code. VARCHAR is variable length, so it uses only what's needed.

For money, I use DECIMAL, not FLOAT, to avoid rounding errors. In LBMS, I used BigDecimal in Java for amounts.

**Q28. What is a view? What are stored procedures and triggers?**
A view is a saved SELECT query that works like a table. A normal view doesn't store data, and it can hide sensitive columns. A stored procedure is a saved SQL program that we run with CALL.

A trigger runs automatically on INSERT, UPDATE or DELETE, for example to write an audit log. I keep most business logic in Java, because logic inside the database is harder to test.

**⭐ Q29. What is the difference between SQL and NoSQL?**
SQL databases use tables with a fixed schema, joins, and strong ACID transactions. NoSQL databases like MongoDB store flexible JSON-like documents and scale out easily with sharding.

I use SQL when the data is structured and relations matter, like orders and payments. I use NoSQL when the schema changes often.

In my AI project Rendra, I used PostgreSQL for product data, a MongoDB database for each generated app, and Redis.

**If they ask more:** MongoDB is atomic for one document. Transactions across many documents are supported since version 4.0, but SQL is still stronger for that.

**Q30. What is the difference between OFFSET and keyset pagination?**
With OFFSET, the database reads and throws away all the earlier rows. So deep pages get slow. Keyset pagination remembers the last id and asks for the rows after it, like `WHERE id > lastId`.

It uses the index, so every page is fast. But we can't jump to a page number.

### Query problems (written live)

Tables: `employee(id, name, email, salary, dept_id, manager_id)` and `department(id, name)`.

**⭐ Q31. Find the second highest salary. And the Nth highest.**
With a subquery, I take the biggest salary that is less than the maximum:
```sql
SELECT MAX(salary) FROM employee
WHERE salary < (SELECT MAX(salary) FROM employee);
```
For the Nth highest, I use DENSE_RANK, so equal salaries share a rank. Here N is 3:
```sql
SELECT DISTINCT salary FROM (
    SELECT salary, DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
    FROM employee
) t
WHERE rnk = 3;
```
Another way: `SELECT DISTINCT salary FROM employee ORDER BY salary DESC LIMIT 1 OFFSET 2`.

**⭐ Q32. Find duplicate emails.**
I group by email and keep the groups with more than one row:
```sql
SELECT email, COUNT(*) AS cnt
FROM employee
GROUP BY email
HAVING COUNT(*) > 1;
```

**⭐ Q33. Delete duplicate rows, but keep one.**
I keep the row with the smallest id and delete the rest. This works in MySQL 8 and PostgreSQL. The extra inner SELECT is for MySQL, because MySQL doesn't let you read the same table directly while deleting from it.
```sql
DELETE FROM employee
WHERE id IN (
    SELECT id FROM (
        SELECT id, ROW_NUMBER() OVER (PARTITION BY email ORDER BY id) AS rn
        FROM employee
    ) t
    WHERE rn > 1
);
```
In MySQL, a self join also works: `DELETE e1 FROM employee e1 JOIN employee e2 ON e1.email = e2.email AND e1.id > e2.id;`

**⭐ Q34. Find employees who earn more than their manager.**
A self join, then compare the two salaries:
```sql
SELECT e.name AS employee, e.salary, m.name AS manager, m.salary AS manager_salary
FROM employee e
JOIN employee m ON e.manager_id = m.id
WHERE e.salary > m.salary;
```

**⭐ Q35. Find the highest salary in each department.**
If I only need the amount, GROUP BY with MAX is enough:
```sql
SELECT dept_id, MAX(salary) AS max_salary
FROM employee
GROUP BY dept_id;
```
If I also need the name, I use a correlated subquery. If two people share the top salary, both are shown:
```sql
SELECT d.name AS dept, e.name, e.salary
FROM employee e
JOIN department d ON e.dept_id = d.id
WHERE e.salary = (SELECT MAX(x.salary) FROM employee x WHERE x.dept_id = e.dept_id);
```

**⭐ Q36. Find the top 3 salaries in each department.**
DENSE_RANK inside a CTE, then a filter outside, because a window function can't go in WHERE:
```sql
WITH ranked AS (
    SELECT name, dept_id, salary,
           DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) AS rnk
    FROM employee
)
SELECT name, dept_id, salary FROM ranked WHERE rnk <= 3;
```
If I want exactly 3 people per department, even with ties, I use ROW_NUMBER instead.

**Q37. Show a running total of salary.**
SUM with OVER and ORDER BY. For a total inside each department, I add `PARTITION BY dept_id`.
```sql
SELECT name, salary,
       SUM(salary) OVER (ORDER BY id) AS running_total
FROM employee;
```

**⭐ Q38. Find employees who don't have a department.**
A LEFT JOIN, then keep the rows with no match. This catches a NULL dept_id, and also a dept_id that doesn't exist in the department table.
```sql
SELECT e.name
FROM employee e
LEFT JOIN department d ON e.dept_id = d.id
WHERE d.id IS NULL;
```

**⭐ Q39. Count the employees in each department, including empty departments.**
Department goes on the left side of the LEFT JOIN, and I count `e.id`, not `*`. COUNT(*) would give 1 for an empty department, because the row with NULLs still counts. COUNT(e.id) skips the NULL, so it gives 0.
```sql
SELECT d.name, COUNT(e.id) AS total
FROM department d
LEFT JOIN employee e ON e.dept_id = d.id
GROUP BY d.id, d.name;
```
