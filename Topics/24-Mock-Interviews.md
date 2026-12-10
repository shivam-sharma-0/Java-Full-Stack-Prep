# 24 — Mock Interview Transcripts

> **How to use this page:** Read these mock interviews and practise answering like this. Say the answers out loud. Time yourself — a good answer is 30 to 60 seconds, not 3 minutes.

---

## Part 1: Understand the topic

### 1. How to structure your interview

A typical backend interview is 45 to 60 minutes. The first 5 minutes are your introduction and project overview. Keep this short and clear — name, experience, current project, your role and the tech stack. The interviewer forms an opinion in this time, so practise it until it sounds natural.

The next 20 to 30 minutes are the technical deep dive. The interviewer picks topics from your resume and goes deeper. If you said "microservices", expect questions about service communication, circuit breakers and distributed transactions. If you said "Kafka", expect partitions, consumer groups and exactly-once delivery. The interviewer follows your answers, so every word you say can become the next question.

The last 10 minutes are either a coding round, a system design question, or HR questions. Sometimes all three are separate rounds.

Four rules for the whole interview. First, think aloud. Say "Let me think about this" instead of going silent. Second, ask clarifying questions. "Do you mean in a single-threaded context or multi-threaded?" shows depth. Third, if you do not know something, say it honestly and then say what you do know that is related. Fourth, have numbers ready — how many users, what latency, how many requests per second. Numbers make your answers real.

---

### 2. Common mistakes

The first mistake is saying "I used Spring Boot" without explaining why. The interviewer wants to hear "I used Spring Boot because it gives auto-configuration, embedded Tomcat and easy dependency management, so we could set up a new microservice in minutes." The second mistake is not having numbers. "Our system handled traffic" is weak. "Our system handled about 500 requests per second with a P99 latency of 60 milliseconds" is strong. Even rough numbers are better than no numbers.

The third mistake is going too deep in one area. If you spend 10 minutes explaining HashMap internals, you lose time for Spring and system design. Keep each answer to 30 to 60 seconds unless the interviewer asks for more. The fourth mistake is not asking questions back. At the end, ask about the team, the tech stack, the deployment process or the biggest challenge. It shows interest and confidence.

The fifth mistake is memorizing answers word by word. It sounds robotic. Understand the concept, then explain it in your own words every time. If you practise the same answer 10 times, it should sound slightly different each time but cover the same points.

---

### 3. How to handle "I don't know"

Every candidate hits a question they cannot answer. How you handle it matters more than the answer itself. Never bluff. Interviewers have asked the same question hundreds of times, and they catch a bluff in seconds. It destroys trust for the rest of the interview.

Instead, use one of these patterns. "I haven't worked with that directly, but based on what I know about distributed systems, I think it would work by keeping a local copy and syncing asynchronously." This shows you can reason from first principles. Or say, "I know the concept at a high level — it's about ensuring ordering guarantees — but I haven't implemented it myself, so I'd need to look up the exact configuration." This is honest and still shows awareness.

If the question is about a technology you have never used, you can say, "I haven't used Cassandra, but I've used Redis and PostgreSQL. From what I've read, Cassandra is a wide-column store designed for high write throughput with eventual consistency." Bridge to what you know. Never say just "I don't know" and stop. Always add what you do know that is nearby.

---

## Part 2: Questions & Answers

> ⭐ = asked in almost every interview. Learn these first.

---

### Mock Interview 1: Java Backend Technical Round

> **Scenario:** You have 2.5 years of experience. You work on an e-commerce platform built with Spring Boot microservices, PostgreSQL, Redis for caching, and Kafka for async communication. The team has 6 developers and you own the order service and the notification service.

---

**⭐ Interviewer: Tell me about yourself and what you're currently working on.**

I'm a Java backend developer with about two and a half years of experience. I currently work on an e-commerce platform where we use a microservices architecture with Spring Boot. The main services are the user service, the product catalog, the order service and the notification service. I own the order service and the notification service. We use PostgreSQL as our primary database, Redis for caching product data and session management, and Kafka for async communication between services. For example, when an order is placed, the order service publishes an event to Kafka, and the notification service picks it up and sends the email or push notification. We deploy on AWS using Docker and our CI/CD pipeline runs through GitHub Actions.

**Interviewer: You mentioned microservices. How do your services communicate with each other?**

We use two patterns. For synchronous calls where we need an immediate response, like checking if a product is in stock before placing an order, we use REST with Spring's WebClient. For async communication where we don't need an immediate response, like sending a notification after an order is placed, we use Kafka. The rule we follow is — if the caller needs a response right now, use REST. If the caller just needs to say "this happened" and move on, use Kafka. This keeps the services loosely coupled. If the notification service is down for a few minutes, the messages wait in Kafka and nothing is lost.

**⭐ Interviewer: What are the four pillars of OOP?**

The four pillars are encapsulation, inheritance, polymorphism and abstraction. Encapsulation means hiding the internal state of an object and exposing only what is needed through methods. For example, a BankAccount class keeps the balance private and only allows changes through deposit and withdraw methods, which can enforce rules. Inheritance lets a child class reuse the code of a parent class, like Dog extends Animal. Polymorphism means one method call can behave differently depending on the actual object — if I call animal.sound() on a Dog object, the Dog's version runs. Abstraction means showing only what is needed and hiding the complexity, like driving a car without knowing the engine internals. In Java we do this with abstract classes and interfaces.

**Interviewer: What is the difference between an abstract class and an interface?**

An abstract class can have fields, constructors and both abstract and concrete methods. A class can extend only one abstract class. You use it when related classes need to share code and state, like a Vehicle class for Car and Bike. An interface is a contract — it says what a class can do, not how. A class can implement many interfaces. Since Java 8, interfaces can have default methods with a body, and since Java 9 they can have private methods too. The rule I follow is — if I need a contract or an ability, I use an interface. If I need shared state and code, I use an abstract class.

**⭐ Interviewer: How does HashMap work internally?**

HashMap uses an array of buckets. When you put a key-value pair, Java calls hashCode() on the key, then compresses it to find the bucket index. If two keys land in the same bucket, that's a collision, and they are stored in a linked list at that bucket. Since Java 8, if a bucket's linked list grows beyond 8 entries, it converts to a balanced tree, so the worst case goes from O(n) to O(log n). The default capacity is 16 and the load factor is 0.75, so when the map is 75% full, it resizes by doubling the array and rehashing all entries. That's why the initial capacity matters for performance — if I know I'll have 1000 entries, I set the capacity upfront to avoid multiple resizes.

**Interviewer: What happens if two objects have the same hashCode?**

They land in the same bucket. Then HashMap uses equals() to find the right key in that bucket. That's why the contract says if two objects are equal according to equals(), they must have the same hashCode. But the reverse is not required — two different objects can have the same hashCode. If I override equals() but forget to override hashCode(), the map might put two equal keys in different buckets, and get() would return null even though the key exists. I've seen this bug in production, and it's hard to find because it only shows up at runtime.

**⭐ Interviewer: What is the difference between HashMap and ConcurrentHashMap?**

HashMap is not thread-safe. If two threads modify it at the same time, it can corrupt the internal structure. ConcurrentHashMap is thread-safe without locking the whole map. In Java 8 and later, it uses CAS operations and synchronized blocks only on the individual bucket, so multiple threads can read and write to different buckets at the same time. It does not allow null keys or null values, while HashMap allows one null key and many null values. In our project, we use ConcurrentHashMap for a local cache of product metadata that multiple request threads read and a background thread refreshes.

**Interviewer: Tell me about multithreading. What is the difference between synchronized and volatile?**

Synchronized gives you mutual exclusion and visibility. When a thread enters a synchronized block, no other thread can enter the same block until the first one exits. It also ensures that changes made inside the block are visible to other threads. Volatile only gives you visibility — it ensures that when one thread writes to a volatile variable, all other threads see the latest value. But it does not give atomicity. For example, `count++` on a volatile int is not safe because it's actually a read, increment, and write — another thread can read between the increment and the write. For that, I'd use AtomicInteger or a synchronized block. In our codebase, we use volatile for simple flags like a shutdown flag, and synchronized or ReentrantLock for anything that involves multiple steps.

**Interviewer: Have you used CompletableFuture?**

Yes, we use it in the order service. When a user places an order, we need to check inventory, validate the payment token, and fetch the user's address. These three calls are independent, so we run them in parallel using CompletableFuture.supplyAsync() for each one, and then combine the results with allOf() or thenCombine(). This brought our order placement latency from about 400 milliseconds to about 160 milliseconds because the three calls run at the same time instead of one after another. For error handling, we use exceptionally() or handle() to provide a fallback. We also pass a custom thread pool to supplyAsync() so it doesn't use the common ForkJoinPool, which could starve other parts of the application.

**⭐ Interviewer: Explain dependency injection in Spring.**

Dependency injection means that a class does not create its own dependencies — Spring gives them from outside. For example, my OrderService needs an OrderRepository and a KafkaProducer. Instead of creating them with new, I declare them in the constructor with @Autowired (or just constructor injection, which doesn't even need the annotation in modern Spring). Spring creates the beans and passes them in. This makes the code easy to test because in a unit test I can pass a mock repository. There are three types — constructor injection, setter injection and field injection. I prefer constructor injection because the dependencies are clear, the object is fully initialized when created, and you can make the fields final.

**Interviewer: What is the difference between @Component, @Service, @Repository and @Controller?**

Functionally, @Service, @Repository and @Controller are all specializations of @Component. Spring scans them all and creates beans. The difference is semantic — @Service means business logic, @Repository means data access, and @Controller means a web endpoint. But @Repository also has a special behavior — Spring translates database-specific exceptions into Spring's DataAccessException hierarchy, so your service layer doesn't need to catch SQLSyntaxErrorException or ConstraintViolationException. @Controller with @ResponseBody, or just @RestController, makes the return value go directly into the HTTP response body as JSON.

**⭐ Interviewer: Explain @Transactional. What happens under the hood?**

When I put @Transactional on a method, Spring creates a proxy around the bean. When someone calls that method, the proxy starts a database transaction before the method runs, and commits it after the method returns. If the method throws a runtime exception, the proxy rolls back the transaction. It does not roll back for checked exceptions by default — you have to add rollbackFor if you want that. One important thing — it only works when the method is called from outside the bean. If a method inside the same class calls another @Transactional method, the proxy is bypassed and the transaction doesn't start. I learned this the hard way when a self-call skipped the transaction and we had partial writes. The fix was to either extract the method into a separate bean or inject the proxy.

**Interviewer: What about transaction propagation?**

The default propagation is REQUIRED, which means "join the existing transaction if there is one, or create a new one". REQUIRES_NEW always creates a new transaction and suspends the current one. I use REQUIRES_NEW for audit logging — even if the main transaction rolls back, I want the audit log to be saved. SUPPORTS joins an existing transaction but doesn't create one if there isn't one. MANDATORY requires an existing transaction and throws an exception if there isn't one. In practice, I mostly use REQUIRED and REQUIRES_NEW.

**Interviewer: How do you handle security in your APIs?**

We use Spring Security with JWT. The user logs in with a username and password, and the auth service validates the credentials and returns a JWT token. The token contains the user ID, roles and an expiration time, and it's signed with a secret key. For every subsequent request, the client sends the token in the Authorization header. We have a custom filter that extends OncePerRequestFilter — it extracts the token, validates the signature and expiration, and sets the authentication in the SecurityContext. Then Spring Security's authorization checks the roles. For example, only ADMIN can access the delete endpoint. We also use BCrypt for password hashing, and the token expires after 30 minutes with a refresh token flow.

**Interviewer: What is CORS and why is it needed?**

CORS stands for Cross-Origin Resource Sharing. Browsers block requests from one domain to another by default for security. So if our frontend runs on port 3000 and the backend on port 8080, the browser blocks the API call. We configure CORS in Spring by adding @CrossOrigin on the controller or by registering a CorsConfigurationSource bean globally. We allow our frontend domain, the methods we support like GET, POST and DELETE, and the headers we need like Authorization. In production, we whitelist only our own domains. We never use allowedOrigins("*") with credentials because that's a security risk.

**⭐ Interviewer: Tell me more about how you use Kafka in your project.**

We use Kafka for three main things. First, order events. When a user places an order, the order service publishes an OrderPlaced event to a Kafka topic. The notification service consumes it and sends an email. The inventory service also consumes it and reduces the stock. Each service has its own consumer group, so each gets a copy of the event. Second, we use Kafka for log aggregation — application logs go to a Kafka topic and then to Elasticsearch. Third, we use it for updating the search index asynchronously when a product is updated.

We have three partitions for the order topic, and we use the order ID as the key so all events for the same order land on the same partition and stay in order. Our consumer commits offsets manually after processing, so if the service crashes, it restarts from the last committed offset and doesn't lose messages.

**Interviewer: What happens if the notification service is down when an order event is published?**

The event sits in Kafka until the notification service comes back up. Kafka retains messages based on the retention policy — we keep ours for 7 days. When the notification service starts again, it reads from its last committed offset and processes all the missed events. That's the beauty of Kafka — the producer and consumer are decoupled. The producer doesn't even know the consumer exists. If we need a new service to react to order events, like a loyalty points service, we just add a new consumer group and it reads from the beginning.

**Interviewer: How do you handle duplicate messages in Kafka?**

Kafka guarantees at-least-once delivery by default, so a consumer might see the same message twice — for example, if it processed the message but crashed before committing the offset. We handle this with idempotency. For notifications, we store the event ID in the database before sending the email. If we see the same event ID again, we skip it. For the inventory service, the deduction is idempotent because we use an UPDATE query with a WHERE clause that checks the current state. If the update affects zero rows, we know it was already processed.

**⭐ Interviewer: How do you use Redis in your project?**

We use Redis for three things. First, caching product data. When a user views a product, we check Redis first. If it's there, we return it. If not, we query the database, store it in Redis with a TTL of 10 minutes, and return it. This is the cache-aside pattern. It reduced our database load by about 60%. Second, we store user sessions in Redis using Spring Session, so any server can handle any request and we can scale horizontally. Third, we use Redis for rate limiting — we increment a counter with the user ID as the key and set a TTL of 60 seconds. If the count exceeds the limit, we return 429.

**Interviewer: What if the data in Redis is stale?**

We use a TTL of 10 minutes, so the data refreshes regularly. For critical data like price and stock, we use a shorter TTL of 1 minute. We also invalidate the cache explicitly when the product is updated — the product service publishes a ProductUpdated event to Kafka, and the cache service removes that key from Redis. The next read goes to the database and fills the cache again. For things like product descriptions where a few minutes of staleness is fine, we just rely on the TTL. The rule is — the more critical the data, the shorter the TTL and the more eager the invalidation.

**⭐ Interviewer: Let's do a quick system design. How would you design a URL shortener?**

Sure. Let me start with the requirements. The functional requirement is — given a long URL, return a short URL, and when someone visits the short URL, redirect to the original. Non-functional — it should handle maybe 1000 writes per second and 10,000 reads per second, so it's read-heavy. The short URL should be as short as possible and the redirect should be fast.

For the short key, I'd use a base62 encoding of an auto-increment ID or a random 7-character string. Base62 with 7 characters gives 62^7 which is about 3.5 trillion combinations, so that's more than enough. I'd store the mapping in a database table — short_key as the primary key, long_url, created_at, and optionally the user ID and an expiration date.

The high-level architecture would be a load balancer in front of multiple stateless application servers. For writes, the app generates the short key, stores it in the database, and returns the short URL. For reads, the app looks up the short key — first in a Redis cache, and if not found, in the database. Since reads are 10x more than writes, the cache hit rate should be high. I'd use a 301 redirect if I want browsers to cache it, or 302 if I want to track every click.

For scaling, since it's read-heavy, I'd add read replicas for the database and use Redis heavily. If the data grows very large, I could shard by the first character of the short key. For analytics, I'd log each redirect to Kafka and process it asynchronously.

**Interviewer: Why base62 and not just a hash of the URL?**

Good question. A hash like MD5 gives a fixed-length output, but it's 128 bits — too long for a short URL. If I truncate it to 7 characters, I get collisions. I'd have to check for collisions on every write, which adds complexity. With an auto-increment ID encoded in base62, there are no collisions by design. The tradeoff is that the auto-increment ID is predictable — someone could guess other URLs. If that's a concern, I'd use a random 7-character string with collision checking, or encode a UUID.

**Interviewer: Let's do a quick coding problem. Given an array of integers, find two numbers that add up to a target. Return their indices.**

OK, let me clarify. Can the array have duplicates? And is there exactly one solution? I'll assume yes to both for now.

The brute force way is two nested loops — for each element, check every other element. That's O(n²). I can do better with a HashMap. I'll walk through the array once. For each number, I check if `target - number` already exists in the map. If yes, I return both indices. If not, I store the current number and its index in the map.

```java
public int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int complement = target - nums[i];
        if (seen.containsKey(complement)) {
            return new int[] { seen.get(complement), i };
        }
        seen.put(nums[i], i);
    }
    return new int[] {};
}
```

The time is O(n) because I go through the array once, and each HashMap lookup is O(1). The space is O(n) for the map. Let me dry run with [2, 7, 11, 15] and target 9. At index 0, complement is 7, not in the map, so I store 2→0. At index 1, complement is 2, which is in the map at index 0. So I return [0, 1]. That's correct.

**Interviewer: Good. What if I wanted all pairs, not just one?**

I'd modify it to collect results instead of returning immediately. I'd also need to handle duplicates carefully — if the array has [3, 3, 3] and target is 6, I'd want to avoid returning the same index twice. I'd iterate and for each number, check if the complement exists in the map. If yes, add the pair to the result list. I'd need to decide if [0,1] and [1,0] are the same pair. Usually they are, so I'd sort each pair and use a set to avoid duplicates.

**Interviewer: That's good. Any questions for me?**

Yes, a couple. What does the tech stack look like for this team? And what's the biggest technical challenge the team is working on right now? I'd also like to know about the deployment process — do you do continuous deployment or release cycles?

---

### Mock Interview 2: Full Round — Technical + HR

> **Scenario:** Same candidate, different company. This is a combined round — technical deep dive first, then HR. The company builds a logistics and delivery platform with Spring Boot, PostgreSQL and RabbitMQ.

---

**⭐ Interviewer: Give me a brief introduction.**

I'm a Java backend developer with about two and a half years of experience. I work on an e-commerce platform built with Spring Boot microservices. My main responsibilities are the order service and the notification service. We use PostgreSQL, Redis for caching, and Kafka for event-driven communication between services. I've also worked on setting up JWT-based authentication and improving API performance by adding caching layers. I'm looking for a role where I can take on more ownership and work on challenging distributed systems problems.

**⭐ Interviewer: Explain the Spring Bean lifecycle.**

When the application starts, Spring scans for components, reads the configuration, and creates bean definitions. Then it instantiates the beans. After that, it injects the dependencies — constructor injection happens during instantiation, and setter or field injection happens after. Then Spring calls the @PostConstruct method if there is one, or the afterPropertiesSet() method from InitializingBean. At this point, the bean is ready to use. When the application shuts down, Spring calls @PreDestroy or the destroy() method. For prototype-scoped beans, Spring creates them on demand but does not manage their destruction — that's the developer's responsibility.

**Interviewer: What are the bean scopes you know?**

The default is singleton — one instance per Spring container, shared across the entire application. Prototype creates a new instance every time someone requests it. For web applications, there are also request scope, session scope and application scope. Request scope creates a new bean for each HTTP request, which is useful for holding request-specific data. Session scope creates one per user session. In practice, I mostly use singleton for services and repositories, and sometimes prototype for beans that hold mutable state that shouldn't be shared.

**⭐ Interviewer: You mentioned microservices. How do you handle a situation where one service is down?**

We use the circuit breaker pattern with Resilience4j. If the inventory service is not responding, the order service's circuit breaker opens after a configured number of failures — say 5 failures in 10 seconds. While the circuit is open, calls fail immediately without actually calling the downstream service. This prevents the order service from wasting threads waiting for a timeout. After a wait period, the circuit goes to half-open and allows a few test calls. If they succeed, it closes again. We also define fallback methods — for example, if the inventory check fails, we can accept the order optimistically and verify stock asynchronously. For non-critical calls like recommendations, the fallback just returns an empty list.

**Interviewer: What about distributed transactions across services?**

We avoid distributed transactions as much as possible because they're complex and slow. Instead, we use the Saga pattern with choreography. Each service does its local transaction and publishes an event. For example, the order service creates the order and publishes OrderCreated. The payment service listens, processes the payment, and publishes PaymentCompleted. The inventory service listens to that and reserves the stock. If any step fails, the failing service publishes a compensation event — like PaymentFailed — and the other services undo their work. The order service listens for these and updates the order status to failed. It's eventually consistent, but it works well for our use case. We've also discussed the outbox pattern to make sure the event publish and the database write happen atomically.

**Interviewer: What is the outbox pattern?**

Instead of publishing to Kafka directly after the database write, I write the event to an outbox table in the same database transaction. So the order row and the outbox row are committed together — both succeed or both fail. Then a separate process reads the outbox table and publishes the events to Kafka. This solves the problem where the database write succeeds but the Kafka publish fails, which would leave the system in an inconsistent state. The separate process can be a scheduled job that polls the outbox table, or we can use Debezium for change data capture, which reads the database's write-ahead log and publishes changes automatically.

**⭐ Interviewer: Explain database indexing. When would you add an index and when would you not?**

An index is like the index at the back of a book — instead of scanning every page, you jump to the right page directly. In a database, an index is usually a B-tree structure that lets the database find rows without scanning the whole table. I'd add an index on columns that appear in WHERE clauses, JOIN conditions and ORDER BY clauses, especially on large tables. For example, if I query orders by user_id frequently, I'd add an index on user_id. A composite index on (user_id, status) helps queries that filter by both.

But indexes have a cost. Every INSERT, UPDATE and DELETE has to update the index too, so write performance goes down. They also take disk space. I would not add an index on a small table, on a column with very low cardinality like a boolean, or on a table that's write-heavy with few reads. I always check with EXPLAIN before and after adding an index to make sure it's actually being used.

**Interviewer: What is the N+1 problem in JPA?**

It happens with lazy-loaded relationships. Say I fetch a list of 100 orders, and each order has a list of items loaded lazily. When I loop through the orders and access the items, JPA fires a separate query for each order's items. So that's 1 query for the orders and 100 queries for the items — 101 queries total. The fix is to use a JOIN FETCH in the JPQL query, like "SELECT o FROM Order o JOIN FETCH o.items", which loads everything in one query. Or I can use @EntityGraph to specify which relationships to load eagerly for a specific query. I always check the SQL logs during development to catch this early.

**Interviewer: Write a SQL query. Given an orders table with columns order_id, user_id, amount and created_at, find the top 3 users by total order amount in the last 30 days.**

```sql
SELECT user_id, SUM(amount) AS total_amount
FROM orders
WHERE created_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY user_id
ORDER BY total_amount DESC
LIMIT 3;
```

I filter by the last 30 days first, then group by user_id and sum the amounts. ORDER BY DESC puts the highest spender first, and LIMIT 3 gives me the top three. If there are ties and I want to handle them, I could use RANK() or DENSE_RANK() as a window function instead of LIMIT.

**Interviewer: What is the difference between WHERE and HAVING?**

WHERE filters rows before the grouping happens, and HAVING filters groups after the aggregation. So WHERE cannot use aggregate functions like SUM or COUNT, but HAVING can. For example, if I want users who spent more than 10,000 in the last 30 days, I'd add `HAVING SUM(amount) > 10000` after the GROUP BY. The WHERE clause on created_at runs first to reduce the rows, then the grouping happens, and then HAVING filters the groups. Using WHERE when possible is better for performance because it reduces the number of rows before aggregation.

**⭐ Interviewer: What is the difference between INNER JOIN, LEFT JOIN and RIGHT JOIN?**

INNER JOIN returns only the rows that have a match in both tables. If an order has no matching user, it's excluded. LEFT JOIN returns all rows from the left table and the matched rows from the right table. If there's no match, the right side columns are NULL. This is useful when I want all users, even those with no orders. RIGHT JOIN is the opposite — all rows from the right table. In practice, I almost always use LEFT JOIN because it's more intuitive — I think of it as "give me everything from this table and add extra info from that table if it exists." FULL OUTER JOIN gives all rows from both sides, with NULLs where there's no match, but I rarely use it.

**Interviewer: What is a deadlock in a database?**

A deadlock happens when two transactions are each waiting for a lock that the other holds. Transaction A locks row 1 and wants row 2. Transaction B locks row 2 and wants row 1. Neither can proceed, so they're stuck forever. The database detects this and kills one of the transactions — it rolls it back and the other can continue. To avoid deadlocks, I always lock resources in a consistent order. If every transaction locks rows in the same order, say by ascending ID, deadlocks can't happen. I also keep transactions short so locks are held for the shortest time possible.

---

**⭐ Interviewer: OK, let's switch to HR. Why are you looking to leave your current company?**

I've had a great experience at my current company. I've grown a lot in the last two and a half years — I went from writing simple CRUD APIs to owning entire microservices. But I feel like I've reached a point where the technical challenges are becoming repetitive. I'm looking for a role where I can work on systems at a larger scale, deal with more complex distributed systems problems, and also grow into a more senior role. I'm also looking for a team where I can learn from senior engineers. It's not about any negative reason — it's about finding the right next challenge.

**⭐ Interviewer: Tell me about a time you faced a conflict with a team member.**

We had a situation where I wanted to add Redis caching for the product catalog API, and a senior developer thought it was premature optimization. He said we should focus on database query optimization first. I could see his point, but our P99 latency was already above 200 milliseconds and the database was at 80% CPU. I gathered the numbers — the QPS, the query execution time from EXPLAIN, and the expected cache hit rate — and presented them in a short document. I showed that even with query optimization, we'd still need caching at our growth rate. He agreed once he saw the data. The lesson I took was that in technical disagreements, data wins over opinions. I never take it personally, and I try to understand the other person's concern first before pushing my view.

**⭐ Interviewer: Where do you see yourself in 3 to 5 years?**

In the next two to three years, I want to become a strong senior backend developer — someone who can design systems end to end, mentor junior developers, and make architectural decisions confidently. I want to go deeper into distributed systems, event-driven architecture, and observability. In five years, I'd like to be in a position where I'm leading the technical direction of a product or a team — maybe a tech lead role. I'm not in a rush for a title — I want to earn it by building real expertise. I believe this role aligns well with that path because of the scale and the complexity of the systems you're building.

**Interviewer: What is your biggest weakness?**

I tend to over-optimize sometimes. Early in my career, I'd spend extra hours making a solution perfect when good enough would have been fine for the deadline. I've learned to balance this — now I ask myself, "Is this optimization solving a real problem or a hypothetical one?" If the answer is hypothetical, I ship it and come back later if needed. I also started setting time boxes for tasks — if I can't find a better solution in 30 minutes, I go with what I have. It's still a work in progress, but I've gotten much better at shipping on time without sacrificing quality where it matters.

**Interviewer: What salary range are you expecting?**

I've done some research on the market rates for a Java backend developer with my experience level. Based on that, and considering the scope of this role, I'm looking for a range of X to Y. But I'm flexible and open to discussing this once I have a better understanding of the total compensation, including benefits, bonuses and growth opportunities. I'd rather find the right fit first and then work out the numbers.

**⭐ Interviewer: Do you have any questions for us?**

Yes, a few. First, what does a typical day look like for a developer on this team? I'd like to understand the balance between feature work, bug fixes and technical debt. Second, what's the deployment process — how often do you deploy, and is it automated? Third, what's the biggest technical challenge the team is facing right now? And finally, how does the team handle code reviews and knowledge sharing — is there a mentorship culture?

---
