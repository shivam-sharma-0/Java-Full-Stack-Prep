# 07 — JPA and Hibernate

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. ORM, JPA, Hibernate and Spring Data JPA

With plain JDBC, you write the SQL every time, you take each column from the `ResultSet` one by one and fill an object, and you close the connection. This is a lot of boilerplate. ORM means Object Relational Mapping. You map a Java class to a table, and the framework writes and runs the SQL for you. A class is a table, an object is a row, and a field is a column. The weak point is that if you do not watch the SQL it generates, you can get slow queries, like the N+1 problem that you will see later. Three names are easy to mix up. JPA is a specification, which means it is only a set of rules and interfaces, like `@Entity` and `EntityManager`, and it does not run anything by itself. Hibernate is an implementation of JPA, and it does the real work. It is the default in Spring Boot. Spring Data JPA is a layer on top of them. You write a repository interface, like `JpaRepository`, and Spring writes the implementation for you. From bottom to top, the order is JDBC, Hibernate and Spring Data JPA. JPA is now called Jakarta Persistence, so in Spring Boot 3 you import `jakarta.persistence.*` and not `javax.persistence.*`, and Boot 3 uses Hibernate 6.

---

### 2. Entity annotations and ID strategies

An entity is a Java class that maps to a table. You mark it with `@Entity`, and it needs a public or protected no-arg constructor and an `@Id` field. The class must not be `final`, because Hibernate makes a proxy of it, which is a subclass. `@Table` and `@Column` are for when the names are different, and `@Column` can also set `nullable`, `unique`, `length`, and `precision` and `scale` for decimals. `@Transient` means the field stays only in Java and has no column in the database, so it is good for calculated values. For an enum, use `@Enumerated(EnumType.STRING)`, which saves the name of the enum. The default is `ORDINAL`, which saves a number like 0, 1 or 2, and if you add a new value in the middle of the enum later, the old data becomes wrong. For money, always use `BigDecimal` and not `double`, because `double` has rounding errors. `@GeneratedValue` says how the ID is made. `IDENTITY` uses the auto-increment column of the database, and you get the ID only after the INSERT. It is used with MySQL. `SEQUENCE` uses a database sequence, and you get the ID before the INSERT. It reserves many IDs at once with `allocationSize`, which is 50 by default. It is used with PostgreSQL and Oracle. `TABLE` uses a separate table as a counter, and it is slow, so it is almost never used. `AUTO` is the default, and Hibernate chooses by looking at the database, which is risky, because on MySQL it may use a sequence table instead of auto-increment. A simple rule is `IDENTITY` for MySQL and `SEQUENCE` for PostgreSQL. In my bidding module, I used `BigDecimal` for money.

```java
@Entity
@Table(name = "bids")
@Getter @Setter @NoArgsConstructor
public class Bid {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "bid_amount", nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;
    @Enumerated(EnumType.STRING)
    private BidStatus status;
    @Transient
    private boolean winning;          // no column in the database
}
```

---

### 3. Repository interfaces

You write `public interface BidRepository extends JpaRepository<Bid, Long> { }`, and that is all. Spring Data makes the implementation at runtime as a proxy, and you do not even need `@Repository` on the interface. There are three levels. `CrudRepository` gives the basic methods like `save`, `saveAll`, `findById`, `findAll`, `existsById`, `count` and `deleteById`. `PagingAndSortingRepository` adds `findAll(Pageable)` and `findAll(Sort)`. `JpaRepository` has everything above, plus `flush`, `saveAndFlush`, `deleteAllInBatch` and `getReferenceById`, and it returns a `List` instead of an `Iterable`. In practice, you almost always extend `JpaRepository`. There are two ways to load one row. `findById` runs the query at once and returns an `Optional<T>`. `getReferenceById` only returns a proxy, and the query runs later when you touch a field. If the row does not exist, you get `EntityNotFoundException` at that time. It is useful when you only want to set a relationship, like `bid.setAuction(auctionRepo.getReferenceById(id))`, because you do not need to load the whole row.

---

### 4. Derived queries, @Query and @Modifying

A derived query method is a method where Spring builds the query from the method name, like `findByStatus(status)`, `findTop5ByAuctionIdOrderByAmountAsc(auctionId)` or `existsByEmail(email)`. You can use keywords like `And`, `Or`, `Between`, `LessThan`, `GreaterThan`, `Like`, `Containing`, `In`, `IsNull`, `OrderBy`, `Top` and `IgnoreCase`. If you write a field name wrongly, the app fails at startup. If the name gets too long, write a `@Query` instead. In my plant logistics project, every user was linked to a plant code and queries were filtered by it, and a derived method like `findByPlantCode(...)` is the easiest for such a simple filter. With `@Query`, you can write two kinds of queries. JPQL uses entity and field names, like `Bid` and `b.amount`, it is independent of the database, and Hibernate changes it into SQL. Native SQL uses table and column names, like `bids` and `bid_amount`, it is specific to your database, and it goes straight to it. So with native SQL you can use all the features of the database, like window functions. You should use named parameters with `:name` and `@Param`, and never build the query by joining strings, because that allows SQL injection. With a native query and pagination, it is safer to give the `countQuery` yourself. In my bidding module, I used a native query with the window function `RANK() OVER (PARTITION BY ...)` to find the rank of each supplier. If you want to run an UPDATE or DELETE with `@Query`, you must add `@Modifying` and run it in a transaction. Without it, Spring thinks the query is a SELECT and gives an error. The method can return an `int`, which is the number of rows changed. A bulk query bypasses the persistence context, so the entities already in memory stay old. For this, use `@Modifying(clearAutomatically = true)`.

```java
@Query("SELECT b FROM Bid b WHERE b.auction.id = :auctionId")                           // JPQL
@Query(value = "SELECT * FROM bids WHERE auction_id = :auctionId", nativeQuery = true)   // native
```

---

### 5. Projections

If you need only 3 columns, you should not load the whole entity. A projection gives you only the columns you need. The first kind is an interface projection. You write an interface with getters, like `interface BidSummary { Long getId(); BigDecimal getAmount(); }`, and the repository method returns `List<BidSummary>`. Spring makes a proxy of the interface and fills in the values. It also works with a native query, but the column alias must match the getter name, so `AS supplierName` matches `getSupplierName()`. If it does not match, that getter can give null. The second kind is a DTO projection, where you use a record or a class with a JPQL constructor expression, and you write the full class name with the package. The benefit is that you load less data, and the entities do not go into the persistence context, so there is no dirty checking and it is faster. It is the best choice for read-only screens and reports. In my bidding module, I used interface projections like `BidDetailsProjection` and `SupplierBidDetailProjection` to get only the needed columns.

```java
@Query("SELECT new com.example.dto.BidDto(b.id, b.amount) FROM Bid b WHERE b.auction.id = :id")
List<BidDto> findDtos(@Param("id") Long id);
```

---

### 6. Pagination and sorting

For pagination, you create a `PageRequest` and pass it to the repository method. The page number starts from 0. In a controller, you can also take a `Pageable` parameter directly, and the request looks like `?page=0&size=20&sort=createdAt,desc`. A `Page` gives you the content, the total number of rows and the total number of pages. To do that, it runs one extra `COUNT(*)` query, so it is right for a table with page numbers. A `Slice` only tells you whether there is more data, with `hasNext`. It does not run the count query, because it loads size plus 1 rows and checks. So it is faster, and it is good for infinite scroll or a "Load more" button. In my bidding module, the bid history used `PageRequest.of(page, size)`. I also fixed a sorting bug there. In a reverse auction, the lowest bid should win, but the query was sorting in descending order, so the highest bid was winning.

```java
Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
Page<Bid> result = bidRepository.findByAuctionId(auctionId, pageable);
// result.getContent(), result.getTotalElements(), result.getTotalPages()
```

---

### 7. Specifications for dynamic filters

Imagine a search screen with 6 filters, and all of them are optional. You cannot write a separate method for every combination. A Specification is one piece of a WHERE clause, kept in an object, and you add only the filters that came in the request. Your repository must also extend `JpaSpecificationExecutor<SalesOrder>`, and then you call `repo.findAll(filter(status, from), pageable)`. In the code, `root` is the entity and `cb` is the `CriteriaBuilder`, which creates the conditions. Inside, this is the JPA Criteria API. You can also join specifications with `spec1.and(spec2)`. In my bidding module, I wrote a Specification class for the dynamic filters of sales orders.

```java
public static Specification<SalesOrder> filter(String status, LocalDate from) {
    return (root, query, cb) -> {
        List<Predicate> predicates = new ArrayList<>();
        if (status != null) predicates.add(cb.equal(root.get("status"), status));
        if (from != null)   predicates.add(cb.greaterThanOrEqualTo(root.get("orderDate"), from));
        return cb.and(predicates.toArray(new Predicate[0]));
    };
}
```

---

### 8. Relationships and cascade

The most common pair is `@ManyToOne` and `@OneToMany`, like one order with many items. The table that holds the foreign key is the owning side. In one-to-many, the foreign key is in the "many" table, so the `@ManyToOne` side is the owner. On the other side you write `mappedBy = "order"`, which says "I am only a mirror, and the foreign key is owned by the `order` field of the other class". Hibernate saves the foreign key by looking only at the owning side. So if you only add the item to the list and do not call `item.setOrder(order)`, the foreign key is saved as null. For this, you write a helper method `addItem()` in the parent that does both. If you forget `mappedBy`, Hibernate thinks these are two separate relationships and makes an extra join table. `@OneToOne` is like a User and a UserProfile. The foreign key is on one side with `@JoinColumn`, and the other side uses `mappedBy`. For `@ManyToMany`, like a Student and a Course, Hibernate makes a join table in the middle, and you set its name and columns with `@JoinTable`. You should use a `Set` and not a `List`, because with a `List`, removing one item makes Hibernate delete all the rows of the join table and insert the rest again. If the join table needs an extra column, like `enrolledOn`, you make a separate entity for the middle table, like `Enrollment`, with two `@ManyToOne`.

Cascade means an operation on the parent is also done on its children. The types are `PERSIST` (save), `MERGE`, `REMOVE` (delete), `REFRESH`, `DETACH` and `ALL`. Use it only from parent to child, like order to items. Never put `REMOVE` on a `@ManyToOne` from child to parent or on `@ManyToMany`, because deleting one item would delete the whole order. `orphanRemoval = true` is different. If you remove a child from the parent's list, it is deleted from the database too, while `CascadeType.REMOVE` deletes the children only when the parent is deleted. One more thing is Lombok. Do not put `@Data` on an entity. In a two-way relationship, `toString()` and `hashCode()` of both sides call each other again and again, and you get `StackOverflowError`. Jackson also goes into an infinite loop with such an entity. Use `@Getter` and `@Setter`, and return a DTO from your API.

```java
// OrderItem: the foreign key column is in this table
@ManyToOne(fetch = FetchType.LAZY)
@JoinColumn(name = "order_id")
private PurchaseOrder order;

// PurchaseOrder
@OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
private List<OrderItem> items = new ArrayList<>();
```

---

### 9. Lazy and eager loading, and the N+1 problem

EAGER means the related data is loaded at once, together with the parent. LAZY means the related data is loaded only when you touch it for the first time, and until then there is a proxy in its place. The defaults are easy to remember as "ToOne is EAGER, ToMany is LAZY". So `@ManyToOne` and `@OneToOne` are EAGER, and `@OneToMany` and `@ManyToMany` are LAZY. The best practice is to make everything LAZY, like `@ManyToOne(fetch = FetchType.LAZY)`, and to fetch the data you need explicitly in the query that needs it. EAGER loads the data every time, even when you do not need it. The N+1 problem comes from this. Look at the code below. The first line runs 1 query for all the orders, and then the loop runs 1 more query for each order. So 100 orders give 1 + 100 = 101 queries. The data is small, but you make 101 trips to the database. To catch it, turn on `spring.jpa.show-sql=true`, and if you see the same SELECT again and again, it is N+1. There are four fixes. The first is JOIN FETCH in JPQL, which loads the parent and the children in one query, like `SELECT o FROM PurchaseOrder o JOIN FETCH o.items WHERE o.status = :status`. The second is `@EntityGraph(attributePaths = {"items"})`, where you say what to load without writing the query, and it works on derived methods too. The third is batch fetching, with `spring.jpa.properties.hibernate.default_batch_fetch_size=50` or `@BatchSize`, where Hibernate loads 50 at a time using `IN (...)`, so you get about 3 queries and not 101. The fourth is a DTO projection, which takes only the needed columns with a join in one query. Be careful about three things. Making it EAGER does not fix N+1. If you JOIN FETCH two `List` collections together, you get `MultipleBagFetchException`. And if you paginate with a collection JOIN FETCH, Hibernate loads all the data and paginates in memory.

```java
List<PurchaseOrder> orders = orderRepository.findAll();   // 1 query for all orders
for (PurchaseOrder o : orders) {
    o.getItems().size();                                   // 1 more query for each order
}
```

---

### 10. LazyInitializationException and open-in-view

`LazyInitializationException` comes when you touch a LAZY field after the persistence context, which is the session, is already closed. For example, the transaction of the service has ended, and then the controller or Jackson calls `order.getItems()`. Now Hibernate has no way to go to the database and bring the data. The right fix is to load the data you need inside the transaction, with JOIN FETCH or `@EntityGraph`, and to return a DTO from the service and not the entity. The wrong fixes are to make everything EAGER, or to set `hibernate.enable_lazy_load_no_trans=true`. Open-in-view, or OSIV, is a Spring Boot setting called `spring.jpa.open-in-view`, and it is true by default. It keeps the persistence context open for the whole web request, so lazy loading works even in the controller. The problem is that the database connection can be held until the end of the request, and queries run quietly while the controller or the JSON is being built, so N+1 hides there. So you should set `spring.jpa.open-in-view=false` and fetch the data in the service layer.

---

### 11. Entity states, persistence context and caches

An entity can be in four states. Transient, also called new, means you made it with `new`, Hibernate does not know it, and it is not in the database. Managed, also called persistent, means it is inside the persistence context, after `persist`, `save` or `find`, and Hibernate tracks its changes. Detached means it was managed before, but the context was closed or you called `detach` or `clear`, so changes are not tracked, and `merge` makes it managed again. Removed means it is marked for deletion with `remove`, and the DELETE runs at flush or commit. The persistence context is the working memory of Hibernate, where the managed entities live. The `EntityManager`, which is the `Session` in Hibernate, manages it. In Spring, normally one transaction means one persistence context. This same persistence context works as the first-level cache. If you call `findById(1L)` twice in one transaction, the query runs only once and you get the same object both times. It is always on, and it ends with the transaction.

Dirty checking means that when you change a field of a managed entity, you do not need to call `save()`. For example, in a `@Transactional` method, you load the bid with `findById(id)` and call `bid.setAmount(amount)`, and that is all. At flush time, Hibernate compares each managed entity with its original snapshot, and it runs the UPDATE for the ones that changed. Flush means sending the pending changes as SQL to the database. Flush is not commit, because you can still roll back after a flush. A flush happens before commit, before a query when the pending changes can affect that query, and when you call `flush()` yourself. The second-level cache is different from the first-level one. It belongs to the `SessionFactory`, and all transactions share it. It is off by default. To turn it on, you need a provider like Ehcache, Caffeine through JCache or Hazelcast, you set `hibernate.cache.use_second_level_cache=true`, and you put `@Cacheable` and `@org.hibernate.annotations.Cache(usage = CacheConcurrencyStrategy.READ_WRITE)` on the entity. Use it only for data that is read a lot and changed rarely, like master data such as states, a plant list or config. The `@Cacheable` of Spring, which keeps method results in Redis or Caffeine, is a different thing, and it does not depend on Hibernate.

---

### 12. save, saveAndFlush, persist and merge

The `save()` of Spring Data looks at the entity. If it is new, meaning the ID is null, it calls `persist()` inside, and if not, it calls `merge()`. The SQL goes out at flush, not at once. You should always use the object that `save` returns, like `bid = repo.save(bid)`, because `merge` returns a different managed object. `saveAndFlush()` does `save` and then flushes at once, so the SQL goes to the database right now, but the commit still happens at the end of the transaction. You use it when you want to catch a database constraint error, like a unique violation, right now. Now the JPA methods. `persist()` is for a new, transient object, and that same object becomes managed. If you give it a detached object, you get an exception. `merge()` is for a detached or new object. It copies the values into a managed copy and returns that copy, and your own object stays detached. It may run a SELECT first if it needs to.

---

### 13. Locking

When two users update the same row at the same time, one update can overwrite the other, and we call this a lost update. Optimistic locking says "conflicts will be rare, so check at the end". You add `@Version private Long version;` to the entity. Hibernate then runs the update like `UPDATE bids SET amount = ?, version = 6 WHERE id = ? AND version = 5`. If someone else updated in between, the version does not match, 0 rows are updated, and you get `OptimisticLockException`, which is `ObjectOptimisticLockingFailureException` in Spring. Then you retry, or you tell the user that the data changed and they should refresh. It puts no lock in the database, so it is fast, and it is right for most apps. Pessimistic locking says "conflicts will surely happen, so take the lock first". You put `@Lock(LockModeType.PESSIMISTIC_WRITE)` on the repository method, and the database runs `SELECT ... FOR UPDATE`. The row stays locked until the transaction ends, and others wait. It is good for small jobs with many conflicts, like a stock count or a seat booking. The weak points are that it is slow and there is a risk of deadlock, so you should set a lock timeout.

---

### 14. ddl-auto and migrations

The setting `spring.jpa.hibernate.ddl-auto` decides what Hibernate does with the tables. `none` does nothing. `validate` checks that entities and tables match, and the app does not start if they do not, and it changes nothing. `update` adds missing tables and columns, but it never deletes anything, and it does not understand a rename. `create` drops all the tables at startup and makes new ones. `create-drop` is `create` plus a drop when the app stops, and it is for tests. Boot's default is `create-drop` for an embedded database like H2, and `none` for other databases. In production you use `none` or `validate`, and never `update`, because it treats a rename as a new column, and there is no history or review of the changes. Instead, you use a migration tool. Flyway keeps the schema changes in versioned SQL files in Git, like code. The files are in `src/main/resources/db/migration`, and they are named like `V1__create_users.sql` and `V2__add_phone_column.sql`, with two underscores after the version. When the app starts, Flyway looks at the table `flyway_schema_history` and runs only the new files, in order. It also saves a checksum of each file, so if you edit a file that has already run, Flyway gives an error. So the rule is to never edit an old migration, and to make a new file. Liquibase does the same work. Its changelogs can be in XML, YAML, JSON or SQL, and it also supports rollback. In my Rendra project, the PostgreSQL schema is managed with Flyway migrations.

---

### 15. Batch inserts

`saveAll(list)` calls `save()` on every entity inside. If batching is not on, 1000 rows mean 1000 separate INSERT round trips. You turn batching on with three properties. `spring.jpa.properties.hibernate.jdbc.batch_size=50` makes Hibernate send 50 INSERTs in one batch. `hibernate.order_inserts=true` and `hibernate.order_updates=true` keep the inserts of the same table together, so a batch is not broken. Now the problem with IDENTITY. When an entity is persisted, Hibernate needs its ID at once, because the persistence context tracks entities by ID. With IDENTITY, the database gives the ID only after the INSERT runs. So Hibernate has to run the INSERT right away for each persist, and with IDENTITY it quietly turns insert batching off. The fix is to use SEQUENCE, where the IDs come first, so the inserts can be batched. MySQL has no sequences, so there you use `JdbcTemplate.batchUpdate()` for bulk inserts, with `rewriteBatchedStatements=true` in the JDBC URL. For a very big list, call `entityManager.flush()` and `clear()` after each batch, or the memory will fill up.

```properties
spring.jpa.properties.hibernate.jdbc.batch_size=50
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true
```

---

### Quick revision

- JPA is the spec, Hibernate is the implementation, Spring Data JPA is the repository layer
- Entity needs a no-arg constructor and `@Id`. Use `STRING` for enums and `BigDecimal` for money
- MySQL uses IDENTITY, PostgreSQL uses SEQUENCE. IDENTITY stops batching
- JPQL uses entity names, native uses table names. UPDATE and DELETE need `@Modifying`
- Projection loads only the needed columns. `Page` runs a count, `Slice` does not. Specification gives dynamic filters
- The side with the foreign key owns the relation, the other side uses `mappedBy`. Cascade goes parent to child
- Defaults are ToOne EAGER and ToMany LAZY. Keep everything LAZY
- N+1 fixes: JOIN FETCH, `@EntityGraph`, batch size, DTO projection
- For LazyInitializationException, fetch inside the transaction and return a DTO. Turn OSIV off
- First-level cache lives for one transaction. Dirty checking means no `save()` needed. Flush is not commit
- Optimistic locking uses `@Version`, pessimistic uses `SELECT ... FOR UPDATE`
- In production use ddl-auto `validate` or `none`, with Flyway

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is ORM?**
ORM means Object Relational Mapping. It maps Java classes to database tables. A class is a table, an object is a row, and a field is a column.

The framework writes and runs the SQL for us. So I work with objects, and I don't write JDBC code with connections, statements and result sets.

For example, I call `repository.save(user)`, and the framework runs the INSERT. It saves a lot of boilerplate code.

**If they ask more:** The common ORM in Java is Hibernate. The downside is that I can lose control of the SQL. So I need to watch the queries it generates.

**⭐ Q2. What is the difference between JPA, Hibernate and Spring Data JPA?**
JPA is a specification. It only defines the rules and the interfaces, like `@Entity` and `EntityManager`. It has no real code to run.

Hibernate is an implementation of JPA. It does the real work, like generating SQL and managing the entities.

Spring Data JPA is a layer on top of JPA. I write only a repository interface, and it generates the implementation for me. So the stack is Spring Data JPA, then JPA, then Hibernate, then JDBC.

**If they ask more:** Spring Boot uses Hibernate as the default JPA provider. In theory, I can swap Hibernate with another provider, because my code uses the JPA standard.

**Q3. What do you need to create an entity?**
The class needs `@Entity`, a primary key with `@Id`, and a no-argument constructor. The class shouldn't be final, because Hibernate creates proxy subclasses.

I add `@Table` and `@Column` when the names are different from the defaults. I use `@Transient` for fields that shouldn't be saved in the database.

**⭐ Q4. What are the @GeneratedValue strategies?**
They decide how the primary key is generated. `IDENTITY` uses the database's auto-increment column. It's common in MySQL.

`SEQUENCE` uses a database sequence, so the ID is known before the insert. It's good for PostgreSQL and for batching. `TABLE` uses a separate table, and it's slow. `AUTO` lets Hibernate choose.

I always set the strategy explicitly, because `AUTO` may not pick auto-increment on MySQL. For MySQL I use `IDENTITY`.

**If they ask more:** `IDENTITY` disables JDBC batch inserts, because Hibernate needs the ID right after each insert. `SEQUENCE` doesn't have this problem.

**Q5. Why should you use EnumType.STRING?**
By default, JPA saves an enum as its position number, which is `ORDINAL`. If someone adds a new value in the middle of the enum, the old numbers point to the wrong values.

With `@Enumerated(EnumType.STRING)`, the enum name is saved. So the data stays correct, even if the order changes. It's also easier to read in the database.

**⭐ Q6. What is the difference between CrudRepository and JpaRepository?**
`CrudRepository` gives the basic CRUD methods, like `save`, `findById`, `findAll` and `delete`. It returns `Iterable` for the list methods.

`JpaRepository` gives all of that, plus paging and sorting, `flush`, `saveAndFlush` and batch delete. It returns `List`, which is easier to use.

I usually extend `JpaRepository`, because I almost always need paging or a `List`.

**If they ask more:** `JpaRepository` extends `ListCrudRepository` and `PagingAndSortingRepository` in the newer Spring Data versions. So it includes everything.

**Q7. What is the difference between findById and getReferenceById?**
`findById` runs a query right away and returns an `Optional`. `getReferenceById` returns a proxy without running a query. The query runs only when I access a field.

I use `getReferenceById` when I only need to set a relationship. For example, I set the user on an order, and I don't need the full user data. If the row doesn't exist, I get an exception later, not at once.

**⭐ Q8. What are derived query methods?**
Spring Data creates the query from the method name. For example, `findByStatus` or `existsByEmail`. I don't write any SQL or JPQL.

It supports keywords like `Between`, `LessThan`, `Containing`, `OrderBy` and `Top`. For example, `findByStatusAndPlantCodeOrderByCreatedAtDesc`.

If the name gets too long and hard to read, I write a `@Query` instead. It's cleaner.

**If they ask more:** If the method name has a typo in a field name, the app fails at startup. That's good, because I find the error early.

**⭐ Q9. What is the difference between JPQL and a native query?**
JPQL uses entity names and field names, not table names. It's database independent, because Hibernate converts it to the right SQL.

A native query uses real table and column names. It can use database-specific features, like window functions.

In my bidding project, I used a native query with `RANK() OVER (PARTITION BY ...)` to find each supplier's rank. JPQL can't do this.

**If they ask more:** The downside of native queries is that they're tied to one database. And they don't return entities with full mapping as easily. So I use JPQL first, and native only when needed.

**Q10. What is @Modifying?**
I need it when a `@Query` does an UPDATE or DELETE. I also need a transaction on that method. It returns the number of rows changed.

A bulk query skips the persistence context. So the entities already loaded can become old. I set `clearAutomatically = true`, so the context is cleared after the query.

**⭐ Q11. What are projections?**
A projection fetches only the columns I need, instead of the whole entity. It's faster and uses less memory.

An interface projection has getter methods, and Spring fills them. A DTO projection uses a class or a record with a constructor. It's good for read-only screens and reports.

In my bidding project, I used interface projections like `BidDetailsProjection` for the results of my native query.

**If they ask more:** Projections aren't managed entities. So there's no dirty checking, and I can't save changes through them.

**⭐ Q12. How do you implement pagination and sorting?**
I pass a `Pageable` to the repository method. I create it with `PageRequest.of(page, size, sort)`. Page numbers start from zero.

The method returns a `Page`. It has the content, the total elements and the total pages. So the frontend can show page numbers.

```java
Pageable p = PageRequest.of(0, 10, Sort.by("createdAt").descending());
Page<Bid> page = bidRepository.findBySupplierId(id, p);
```

In my bidding project, the bid history was paginated this way.

**If they ask more:** I should always sort by a stable column when I use paging. Otherwise the rows can repeat or go missing between pages.

**Q13. What is the difference between Page and Slice?**
`Page` runs an extra count query. So it knows the total rows and the total pages.

`Slice` doesn't run a count query. It only knows if there is a next page. So it's faster, and it's good for infinite scroll. For big tables, the count query can be slow.

**⭐ Q14. How do you build dynamic queries with optional filters?**
I use JPA Specifications. Each filter becomes a small predicate. I add it only if the user sent that filter. Then I combine them with `and`.

The repository extends `JpaSpecificationExecutor`. I call `findAll(spec, pageable)`. So I don't write many query methods for every filter combination.

In my bidding project, I wrote a Specification class for the sales order filters.

**If they ask more:** The other options are Querydsl or the Criteria API directly. Specifications are a clean way to use Criteria API, and the filters are reusable.

**⭐ Q15. Explain @OneToMany and @ManyToOne. Which side is the owner?**
One order has many items. So the order has `@OneToMany`, and the item has `@ManyToOne`.

The foreign key column is in the item table. So the `@ManyToOne` side is the owner. The other side uses `mappedBy` to point to the owner's field.

I mostly use `@ManyToOne` alone, with lazy fetch, when I don't need the collection on the parent.

**If they ask more:** If I don't use `mappedBy`, Hibernate creates an extra join table for the `@OneToMany`. That's usually not what I want.

**⭐ Q16. What is mappedBy?**
`mappedBy` is used on the non-owning side of a two-way relationship. It tells Hibernate that the other side owns the foreign key.

Hibernate saves the foreign key only from the owning side. So if I add an item to the order's list but don't set the order on the item, the foreign key stays null.

That's why I always set both sides, usually with a helper method like `addItem()` in the parent.

**If they ask more:** The value of `mappedBy` is the field name in the other class, not the column name.

**Q17. How do you map a many-to-many relationship?**
I use `@ManyToMany` with a `@JoinTable`. I use a `Set` instead of a `List`, because Hibernate handles it better.

If the join table needs extra columns, like an enrollment date, I can't use `@ManyToMany`. I create a separate entity for the join table, with two `@ManyToOne` relationships.

**⭐ Q18. What is cascading? What are its types?**
Cascading means an operation on the parent also applies to its children. For example, when I save an order, its items are saved too.

The types are `PERSIST`, `MERGE`, `REMOVE`, `REFRESH`, `DETACH` and `ALL`. I use cascade only from parent to child, like from an order to its items.

I never put `REMOVE` or `ALL` on a `@ManyToOne`. Deleting a child could delete the parent, and other children too.

**If they ask more:** Cascade is not a database feature. It's done by JPA in Java. It's different from `ON DELETE CASCADE` in the database.

**Q19. What is the difference between orphanRemoval and CascadeType.REMOVE?**
`CascadeType.REMOVE` deletes the children only when the parent is deleted.

`orphanRemoval = true` also deletes a child when I just remove it from the parent's collection. The child is now an orphan, with no parent, so Hibernate deletes it.

**⭐ Q20. What is the difference between lazy and eager loading? What are the defaults?**
Eager loads the related data right away, with the parent. Lazy loads it only when I first access it. For lazy, Hibernate uses a proxy or a special collection.

By default, `@ManyToOne` and `@OneToOne` are eager. `@OneToMany` and `@ManyToMany` are lazy.

I set everything to lazy. Then I fetch what I need in each query, with `JOIN FETCH` or an entity graph. Eager loading can load a lot of unneeded data.

**If they ask more:** Eager loading is not controllable per query. If I mark a relation eager, it's always loaded, even in places where I don't need it.

**⭐ Q21. What is the N+1 problem? How do you fix it?**
One query loads a list of N parents. Then one more query runs for each parent to load its children. So we get N+1 queries, and the app becomes slow.

For example, I load 100 orders, and then I access `order.getItems()` in a loop. That's 101 queries.

I fix it with `JOIN FETCH` in JPQL, or `@EntityGraph` on the repository method. Batch fetching and DTO projections also help. Making the relation eager does not fix it.

**If they ask more:** I can find it by turning on `show-sql` or by checking the query count in tests. With `JOIN FETCH` on a collection, I should be careful with paging. Hibernate then pages in memory.

**⭐ Q22. What is LazyInitializationException? How do you fix it?**
It happens when I access a lazy field after the session is closed. For example, in the controller, after the service transaction has ended. Hibernate can't load the data anymore.

The right fix is to load the needed data inside the transaction, with `JOIN FETCH` or an entity graph. Then I return DTOs from the service.

Making everything eager is the wrong fix. It causes extra queries everywhere.

**If they ask more:** Open-in-view also hides this error, but it has its own cost. So I don't depend on it.

**Q23. What is open-in-view?**
It keeps the persistence context open for the whole web request. So lazy loading works even in the controller or during JSON conversion. It's on by default in Spring Boot.

But it holds the database connection for too long, and it hides extra queries. So I turn it off with `spring.jpa.open-in-view=false`. And I fetch the data in the service layer.

**⭐ Q24. What are the entity states?**
An entity has four states. Transient means it's a new object, and Hibernate doesn't know about it. Managed means it's in the persistence context, and Hibernate tracks its changes.

Detached means it was managed, but the context is now closed, so changes aren't tracked. Removed means it's marked for deletion, and it will be deleted at flush.

For example, `new User()` is transient. After `save()`, it's managed. After the transaction ends, it's detached.

**If they ask more:** I can move a detached entity back to managed with `merge`. Changes on a detached entity are not saved unless I do that.

**⭐ Q25. What is the persistence context and the first-level cache?**
The persistence context holds all the managed entities of the current transaction. It's like a small workspace between my code and the database.

It works as the first-level cache. If I load the same entity twice in one transaction, the database is hit only once. The second time, I get the same object.

It's always on, and I can't turn it off. It lives only for that transaction, and it's not shared with other users.

**If they ask more:** The first-level cache works only for loading by ID. A JPQL query always goes to the database. But the returned entities are still the same managed objects.

**⭐ Q26. What is dirty checking?**
When I change a field of a managed entity, I don't need to call `save`. Hibernate does it for me.

At flush time, it compares the entity with the snapshot it took when it loaded the entity. If something is different, it runs an UPDATE automatically.

```java
@Transactional
void rename(Long id) { repo.findById(id).get().setName("New"); }
```

This UPDATE runs at commit, even without `save`.

**If they ask more:** It works only inside a transaction, and only for managed entities. If the entity is detached, I need to call `save` or `merge`.

**Q27. What is flush? How is it different from commit?**
Flush sends the pending SQL to the database. But the transaction is still open, and it can roll back. Commit makes the changes permanent.

Hibernate flushes before a commit, before some queries, and when I call `flush()` myself. So a flush doesn't mean the data is final.

**⭐ Q28. What is the difference between save and saveAndFlush?**
`save` makes the entity managed, but the SQL may run later, at flush time. So I may not see database errors right away.

`saveAndFlush` runs the SQL right away. I use it when I want to catch a database error, like a unique constraint violation, immediately. The commit still happens at the end of the transaction.

**If they ask more:** For `IDENTITY` ids, the INSERT runs at `save` anyway, because Hibernate needs the id. With `SEQUENCE`, the insert can wait until flush.

**Q29. What is the difference between persist and merge?**
`persist` makes a new object managed, and it's the same object. `merge` copies the data of a detached object into a managed copy, and returns that copy. My original object stays detached.

That's why I always use the object returned by `save`. Spring Data's `save` calls `persist` for a new entity, and `merge` for an existing one.

**Q30. What is the second-level cache?**
It's a cache shared by all sessions and transactions, unlike the first-level cache. It's off by default. It needs a provider like Ehcache or Caffeine.

I'd use it only for data that is read often and changes rarely, like master data. For data that changes a lot, it can show old values.

**⭐ Q31. What is the difference between optimistic and pessimistic locking?**
Optimistic locking uses a `@Version` column. It assumes conflicts are rare. When I update, Hibernate checks the version. If someone else updated the row first, the version won't match. Then Hibernate throws an `OptimisticLockException`.

Pessimistic locking locks the row in the database with `SELECT FOR UPDATE`. Other transactions have to wait.

I use optimistic locking for normal cases, because it doesn't block anyone. I use pessimistic when conflicts are very frequent.

**If they ask more:** When I get an optimistic lock error, I usually tell the user to reload and try again. Or I retry the operation. In a bidding system, the same row can be updated by two users, so this matters.

**⭐ Q32. What are the ddl-auto options? Which one do you use in production?**
The options are `none`, `validate`, `update`, `create` and `create-drop`. They control what Hibernate does to the schema at startup.

In production, I use `validate` or `none`, and I manage the schema with migrations. `validate` only checks that the entities match the tables.

I never use `update` in production. It can't handle renames or deletes, and it leaves no history of changes. And `create` would drop my data.

**If they ask more:** For local development and tests, `create-drop` with an in-memory database is fine.

**⭐ Q33. What is Flyway?**
Flyway manages database changes with versioned SQL files, like `V1__create_users.sql`. It's like Git for the database schema.

At startup, it runs only the new files, in order. And it records them in a history table. So every environment gets the same schema.

I never edit an applied migration, because Flyway checks the checksum and fails. I add a new file instead. In my AI project, the PostgreSQL schema is managed with Flyway.

**If they ask more:** Another popular tool is Liquibase. It uses XML or YAML. Flyway is simpler, because it uses plain SQL.

**⭐ Q34. How do you do batch inserts? Why doesn't IDENTITY work with batching?**
I set `hibernate.jdbc.batch_size`, and also `order_inserts`. Then I use `saveAll`. Hibernate sends many inserts in one round trip.

But with `IDENTITY`, Hibernate needs the ID right after `persist`. The database gives the ID only after the insert runs. So Hibernate runs each insert immediately and turns batching off.

So I use `SEQUENCE` instead. On MySQL, which has no real sequences, I use `JdbcTemplate.batchUpdate`.

**If they ask more:** For a very large insert, I also call `flush()` and `clear()` every batch. It keeps the persistence context small and saves memory.

**Q35. Why shouldn't you use Lombok @Data on entities?**
In a two-way relationship, the generated `toString` and `hashCode` call each other again and again. We get a `StackOverflowError`. Jackson has the same loop problem when it converts the entity to JSON.

Also, `@Data` can trigger lazy loading by accident, because `toString` touches the lazy fields. So I use `@Getter` and `@Setter` on entities, and I return DTOs from the API.
