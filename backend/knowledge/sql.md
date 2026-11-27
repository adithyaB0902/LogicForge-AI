# SQL

SQL queries data from relational tables using rows and columns. The SELECT clause chooses output columns, FROM identifies the source table, and WHERE filters rows.

JOIN combines rows from multiple tables. INNER JOIN returns matching rows, LEFT JOIN keeps unmatched rows from the left table, RIGHT JOIN keeps unmatched rows from the right table, and FULL JOIN keeps unmatched rows from both sides.

GROUP BY groups rows sharing values, then aggregate functions such as COUNT, SUM, AVG, MIN, and MAX produce summary values. HAVING filters aggregate groups.

Subqueries are nested queries. Correlated subqueries reference the outer query and may execute repeatedly, while derived tables exist only for the current query.

Indexes improve lookup and filtering performance but add storage and write overhead. Inspect query plans before assuming an index is used.

Transactions make related changes atomic. COMMIT saves them and ROLLBACK cancels them. Constraints, primary keys, foreign keys, unique keys, and transactions protect data integrity.
