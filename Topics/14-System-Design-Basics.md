# 14 — System Design Basics

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. How to approach a design question

For a developer with 2.5 years of experience, the interviewer does not expect a perfect design. He wants to see how you think. Do you ask questions? Do you start simple? Do you understand trade-offs? So first, you clarify the requirements. The functional requirements say what the system should do, and the non-functional requirements say how many users, how fast and how available it should be. Do not start drawing before this. Then you make rough numbers, like requests per second, storage, and whether the system reads more or writes more. Then you define the main APIs. Then you think about the data model, the tables and the keys. If you need relations and transactions, you choose SQL. If the scale is very big and the access is simple by key, you can choose NoSQL. Then you draw a simple high-level design with boxes, like client, load balancer, services, and then a cache, a database and a queue. After that, you go deep into one or two important parts. At the end, you talk about bottlenecks, what can break, how it will scale and what you would improve. During all this, keep talking and say your assumptions out loud. Start with a simple version and then scale it. Asking questions and explaining trade-offs matters more than the diagram.

---

### 2. Rough numbers

You need rough numbers to decide if one server is enough, if you need a cache, and how big the database will be. A day has 86,400 seconds, and you can round it to 100,000 seconds to make the math easy. So one million requests per day is about 12 requests per second. The peak traffic can be 2 to 3 times the average, so plan for that. For storage, multiply the records per day by the size of one record and by the number of days. For example, 100,000 URLs per day with 500 bytes each is about 50 MB per day, which is about 18 GB per year.

---

### 3. Vertical and horizontal scaling

Vertical scaling, or scale up, means giving the same machine more CPU and RAM. It is simple and you do not change the code. But there is a limit to one machine, and if it fails, everything fails. Horizontal scaling, or scale out, means adding more machines and sharing the load. It can go almost without a limit, and if one machine fails, the others keep working. But the app must be stateless, and you need a load balancer. At the start, vertical is easy. For big scale and high availability, you go horizontal.

---

### 4. Load balancer

A load balancer, or LB, spreads the incoming requests across many servers. It also runs health checks, and if a server is down, it stops sending traffic to it. So it gives you two things, more capacity and high availability. There are a few ways to choose the server. Round robin gives each server a turn. Least connections picks the server with the fewest active connections. IP hash sends the same client always to the same server. An L4 load balancer looks only at the IP and port, so it is fast. An L7 load balancer reads the HTTP request, so it can route by the URL path, like `/api` to one service and `/images` to another. Nginx, HAProxy and the load balancers of cloud providers are examples.

---

### 5. Stateless services

A stateless service does not keep user data, like a session, in its own memory. Each request brings what it needs, like a JWT, or the state is kept outside, in Redis or a database. So any request can go to any server. It is easy to add and remove servers, and if one server dies, no user loses a session. This is the base of horizontal scaling. The other way is sticky sessions, where the load balancer always sends a user to the same server. It works, but if that server goes down, the user's session is lost, and the load is not shared evenly. It is better to keep the session in Redis, with Spring Session, or to use JWT.

---

### 6. Caching layers and CDN

A cache can be added at many levels, and the closer it is to the user, the faster the response. The path goes like this.

```
Browser cache -> CDN -> Load balancer -> App (local cache, Caffeine) -> Redis -> Database
```

The browser cache keeps static files in the browser, and the `Cache-Control` header controls it. A CDN, which is a Content Delivery Network, is a group of servers around the world. It gives static content, like images, JS, CSS and videos, from the server nearest to the user. So the page is faster, and our servers get less load. Cloudflare, CloudFront and Azure Front Door are examples. For the results of database queries, you use the app cache or Redis, with the cache-aside pattern. The cache patterns and their problems are explained in the Redis notes.

---

### 7. Database scaling

You scale a database step by step, and you do the cheap things first. The first step is to add the right indexes and fix the slow queries, and you find them with `EXPLAIN`. The second step is connection pooling, and HikariCP is the default in Spring Boot. The third step is caching, so reads come from Redis. The fourth step is read replicas. You have one primary, which takes all the writes, and many replicas, which take the reads. It is best for read-heavy apps. But the replicas copy the data with a small delay, which is called replication lag. A user may save something and then not see it when he reads from a replica. To fix it, you read the user's own recent data from the primary. The fifth step is partitioning. You split a big table into parts inside the same database, for example month by month, so a query touches only the needed part. The sixth step is sharding. You split the data across different database servers using a shard key, like `user_id`. Now the writes scale too. But it is hard, because cross-shard queries, joins and transactions become difficult, and one shard can get too much load, which is called a hot shard. A good shard key spreads the data evenly, so no shard gets too much load, and it makes most queries end on only one shard. For user data, the user ID is often a good shard key.

---

### 8. CAP theorem

A distributed system keeps data on many machines, and the network between them can break. This is called a partition. CAP stands for consistency, availability and partition tolerance. Consistency means every read sees the latest write. Availability means every request gets a response, even if the data is a little old. Partition tolerance means the system keeps working when the network breaks. A network will fail sooner or later, so you cannot give up the partition tolerance. So the real question is this. During a partition, do you want consistency or availability? A CP system prefers to return an error than a wrong or old answer, and it is right for money, seat booking and stock. An AP system answers even if the data is a little old, and it syncs later, and it is fine for likes, view counts and feeds.

---

### 9. Strong and eventual consistency

With strong consistency, every read sees the latest write right away. It is safe, but it is slower and harder to scale. With eventual consistency, a read may see old data for a short time, but at the end all the copies become the same. It comes from async replication, caches and queues, and it is faster and scales better. You use strong consistency for money and stock, and you accept eventual consistency for things like dashboards and counts. In PLMS, a weighment slip goes to central through Kafka, so it arrives a little later, and that is eventual consistency. But a vehicle stage update goes through REST, because it needs a confirmation right away.

---

### 10. Message queues

A producer puts a message in a queue, and a consumer takes it later. There are a few reasons to use it. The work is asynchronous, so the user does not wait for slow work, like sending an email or making a report. The services are decoupled, so they do not know each other directly. The queue absorbs traffic spikes, so a sudden load waits in the queue and the database does not go down. And you get retries and a dead letter queue for failed messages. If the database is slow, the messages wait in the queue and nothing is lost. But if the caller needs an immediate answer, you do not use a queue, you use REST. The comparison of Kafka and RabbitMQ is in the Kafka notes. In PLMS, we use Kafka for this, and if a plant server is down, its messages wait in Kafka until it is back.

---

### 11. Rate limiting algorithms

Rate limiting stops abuse, protects the server, gives everyone a fair chance and controls cost. When the limit is crossed, you return HTTP 429, which is Too Many Requests, with a `Retry-After` header. There are four common algorithms. The fixed window counts the requests in each minute, using `INCR` and a TTL. It is very simple, but it allows a burst at the edge of the window. For example, with a limit of 100 per minute, a user can send 100 at 0:59 and 100 more at 1:00, which is 200 requests in 2 seconds. The sliding window log saves the timestamp of every request, for example in a Redis sorted set, and counts the last 60 seconds. It is accurate but uses more memory. The sliding window counter mixes the counts of the current and the previous window, so it is cheap and fairly accurate, but a little approximate. The token bucket has a bucket with a maximum of N tokens. R tokens are added every second, and each request uses one token. It allows a small burst but controls the average rate, though you must tune two settings. The sliding window and the token bucket do not have the edge burst problem. In Java, Bucket4j is a library for the token bucket.

---

### 12. Idempotency

An idempotent operation gives the same result no matter how many times you send it. This matters because a client may retry after a timeout, and a payment should not be taken twice. GET, PUT and DELETE should be idempotent, but POST is not. To make a POST safe, the client sends an `Idempotency-Key` header, like a UUID. The server does the work the first time and saves the key together with the result. You can keep it in a database table with a unique constraint, or in Redis with `SET NX`. If the same key comes again, the server does not do the work again, and it returns the saved result. Message consumers use the same idea, with a message ID to check for duplicates.

---

### 13. Availability, redundancy and monitoring

Availability is measured in nines. With 99%, the system can be down about 3.65 days in a year. With 99.9%, it is about 8.76 hours. With 99.99%, it is only about 52 minutes. Every extra nine needs more redundancy and costs more. A single point of failure, or SPOF, is a part that brings the whole system down when it fails, like one app server or one database. You avoid it with redundancy. That means at least two app instances behind a load balancer, a database primary with a replica and automatic failover, and servers in different zones.

To know what is happening in production, you monitor it. Metrics show the request rate, the error rate, the latency, the CPU, the memory and the consumer lag. For latency, p95 and p99 mean that 95 percent or 99 percent of requests are faster than that number. In Spring Boot, you use Actuator and Micrometer to send metrics to Prometheus and then show them in Grafana. Logs go to one central place, and every request has a correlation ID. Tracing shows how much time one request spends in each service, with tools like OpenTelemetry and Zipkin. Alerts send a message at once when the error rate or the lag goes up. And health checks, like `/actuator/health`, are used by the load balancer to decide which servers are alive.

---

### 14. Design: URL shortener

The requirements are simple. The user gives a long URL and gets a short link. When someone opens the short link, he is redirected to the original. Optional features are a custom alias, an expiry and a click count. The redirect must be very fast, and the system is read-heavy, because one link is created once but opened a hundred times. The main APIs are one POST to create and one GET to redirect. The data model is one table, `urls(id BIGINT PK, code VARCHAR UNIQUE, long_url TEXT, created_at, expires_at)`.

```
POST /api/urls   { "longUrl": "...", "alias": "optional" }  -> { "shortUrl": "https://sho.rt/aZ3kP9q" }
GET  /{code}     -> 301 / 302 redirect
```

To make the short code, there are two ways. One is base62 of the ID. Base62 uses a to z, A to Z and 0 to 9, which is 62 characters. You convert the auto-increment ID to base62, and there is never a collision. Seven characters give 62 to the power 7, which is about 3.5 trillion codes. The weakness is that sequential codes can be guessed, so you can shuffle or offset the ID first. The other way is a random 7-character code, and if it collides on the unique constraint, you try again. For the high-level design, you put stateless URL service instances behind a load balancer, with Redis for the code to long URL mapping, and then the database. On a redirect, you use cache-aside. You check Redis first, on a miss you read the database and then fill Redis, and popular links stay in the cache because of LRU.

```
Client -> LB -> URL service (stateless, 2+ instances) -> Redis (code -> longUrl) -> DB
```

For the redirect type, a 301 is permanent, so the browser remembers it and does not come back to our server. That means less load, but we cannot count clicks. A 302 is temporary, so every click reaches our server, and we can do analytics. If analytics matter, use 302. You can count the clicks asynchronously through a queue, so the redirect does not become slow. You can also add a cleanup job for expired links and a rate limit on the POST.

---

### 15. Design: Rate limiter

The requirements are a limit for each user or API key, like 100 requests per minute, the same limit across many instances, and very little extra latency. You put the limiter in the API gateway or in a Spring filter, before the service.

```
Client -> API gateway / Spring filter -> rate limiter (Redis) -> service
```

The key is the user ID, the API key or the IP, like `rl:{userId}:{api}`. For the algorithm, you use a token bucket, if bursts are fine, or a fixed window if you want it simple. You store the counters in Redis. If you kept them in the local memory, each instance would count separately. The check and the update must be atomic, so you do them in one Lua script, or two requests at the same time could both cross the limit. When the limit is crossed, you return 429 with a `Retry-After` header. The rules stay in config, not hardcoded in the code. If Redis is down, you choose between fail open and fail closed, depending on the business, and for expensive work you choose fail closed. In Rendra, I have Redis-based rate limiting, and making the increment and the expiry atomic and making it fail closed are on my fix list.

---

### 16. Design: Notification or email system

The requirements are to send email or SMS, immediately or scheduled, with retries, with status tracking and with no duplicates. The notification API saves the notification in the database with the status PENDING, puts it on a queue and returns `202 Accepted` at once, so the sending is asynchronous. Workers take the message from the queue, build the content from a template, like Thymeleaf or FreeMarker, and send it through a provider, like SMTP, SES or an SMS gateway. Then they update the status to SENT or FAILED. If it fails, you retry with exponential backoff, and if it still fails, it goes to a dead letter queue and you get an alert. For idempotency, you use the notification ID, so a worker does not send one mail twice. The provider also has its own rate limit, so you control the speed of the workers. For scheduled notifications, you keep a `scheduled_at` column, and a scheduler job, with `@Scheduled` or Quartz, picks the due notifications and puts them on the queue. If the app runs on many instances, this job can run twice, so you use ShedLock or a database lock. In LBMS, I built scheduled reminder emails and mail tracking.

```
Services -> Notification API -> DB (status = PENDING) -> Queue
                                                          │
                                            Workers (email / SMS)
                                                          │
                                     Provider (SMTP, SES, SMS gateway)
                                                          │
                                         status update: SENT / FAILED
```

---

### 17. Design: Chat or live dashboard

For a chat, the requirements are real-time messages, delivery to an offline user later, history and online status. The clients connect through WebSockets, and WebSocket servers run on many instances behind a load balancer, with Redis pub/sub and a database for messages. After login, the client opens a WebSocket, and the JWT is checked at the handshake. When A sends a message, the server saves it in the database and publishes it on Redis. The server where B is connected gets it and pushes it to B. If B was offline, then on reconnect he asks an API for the messages after his last message ID. The online status comes from the heartbeat, and when the heartbeat stops, the user is offline. A live dashboard works the same way. The client does not poll, and the server pushes only when the data changes. WebSocket servers are stateful, because the connections live on them. That is why we need the Redis pub/sub fan-out, a load balancer that supports WebSockets, and a client that reconnects with backoff. In PLMS, I moved the dashboards from polling to WebSockets. The server now pushes only when the stage of a vehicle changes, and the backend load went down by about 30 percent. In Rendra, events reach the WebSocket clients through Redis pub/sub.

```
Clients <-> WebSocket <-> LB <-> WS servers (many instances) <-> Redis pub/sub
                                       │
                                       DB (messages)
```

---

### 18. Your project design: PLMS (central and local)

This is how you draw and explain your own project. PLMS manages the plant logistics for about 30 Adani Cement plants. Every plant has hardware, and all the data and the UI must be available on central, with a two-way real-time sync. The hardware sits inside the plant's own network, and the plant IPs cannot be reached from outside. So every plant has a local server that drives the hardware and keeps only its own plant's data. The central server is on Azure. It has the data of all plants and the only UI, it runs Spring Boot microservices with MySQL, and the Kafka bootstrap server also runs there.

```
  Users (browser)
        │
  ┌─────▼─────────────────────────────────────────┐
  │ Central server (Azure): all plants' data,      │
  │ the only UI. Spring Boot microservices, MySQL  │
  │ Kafka bootstrap server also runs here          │
  └─────▲───────────────────────────────┬─────────┘
        │ REST: stage update            │ Kafka: topic = plant code
        │ Kafka: weighment slip,        │ (commands, data)
        │        bag count batches      ▼
  ┌─────┴─────────────────────────────────────────┐
  │ Local server (each plant, about 30), no UI,    │
  │ only its own plant's data                      │
  └───────────────────────┬───────────────────────┘
       RFID reader, weighbridge, bag counter, MRP/bag printer
```

From central to local, only Kafka is used. Every local server connects out to the bootstrap server on central, which is allowed. The topic is named after the plant code, so every local server gets only its own data, and a busy plant does not slow down the others. From local to central, the rule is simple. If it needs an immediate confirmation, like a stage update, it uses REST. If it does not need to wait, like a weighment slip, it uses Kafka. When the central UI sends a hardware command and the API needs the real result, I use request-reply with a correlation ID and a `CompletableFuture` map, with a 10 second timeout, and the details are in the Kafka notes. The bag counts go in batches, or 30 plants with many loaders would make thousands of messages. The UI is real-time with WebSockets, and the server pushes only when a stage changes. If a local server is down, its messages stay in Kafka, and when it is back, it continues from its last committed offset, which also helps in our night deployments. The stack is Java 8, Spring Boot microservices, MySQL, Kafka and React. For improvements, I would make the local consumer idempotent using the correlation ID, add lag monitoring and alerts for every plant's consumer, use the loader ID as the message key for order, and if central ever has many instances, give each instance its own reply topic.

---

### 19. Your project design: reverse auction bidding (LBMS)

In a normal auction, the highest bid wins. In a reverse auction, the buyer gives a job, and the suppliers bid the lowest price they can accept. The lowest bid, called L1, wins. The data model is four tables.

```
auction(id, title, start_time, end_time, status, version)
bid(id, auction_id, supplier_id, amount, created_at)
allocation(auction_id, supplier_id, amount)
mail_log(id, auction_id, supplier_id, type, status, sent_at)
```

The main APIs are `POST /auctions/{id}/bids` and `GET /auctions/{id}/ranking`. All the bid rules are checked on the server, and the client is never trusted. The auction must be live, which means the start is before now and now is before the end. The supplier must be invited. The amount must be valid and lower than the supplier's last bid. The exact rules, like the minimum drop, should be confirmed with the business. For the ranking, you take the latest bid of every supplier and then rank by the amount, using window functions.

```sql
SELECT supplier_id, amount,
       DENSE_RANK() OVER (ORDER BY amount) AS bid_rank      -- 1 = L1
FROM (SELECT supplier_id, amount,
             ROW_NUMBER() OVER (PARTITION BY supplier_id ORDER BY created_at DESC) AS rn
      FROM bid WHERE auction_id = ?) latest
WHERE rn = 1;
```

Sniping means placing a bid in the very last second, so the others get no chance to answer. To stop it, if a bid comes in the last few minutes before the end, you move the `end_time` forward by a few minutes. This gives every supplier a fair chance to respond. A scheduler job with `@Scheduled` checks which auctions are about to start or end, and sends reminder emails to the suppliers. The `mail_log` table keeps the status, which is the mail tracking, so one reminder is not sent twice. For auto-allocation, after the end time, a scheduled job closes the auction and gives the work to the L1 supplier, all in one transaction. It checks the status first, so even if the job runs twice, the allocation happens only once.

There is a concurrency problem to think about. Two suppliers may bid in the last second together. Both requests read the same state of the auction, and both may extend the `end_time` or pass a wrong validation. The fix is optimistic locking, with `@Version` on the `Auction` entity. When a bid is saved, the auction row is also updated, and JPA adds `WHERE version = ?` to the update. If the second request has an old version, it fails with an `OptimisticLockException`, which is `ObjectOptimisticLockingFailureException` in Spring, and you retry or ask the user to bid again. Optimistic locking fits here because real conflicts are rare, and it holds no database lock. If conflicts were very frequent, you would use a pessimistic lock with `SELECT ... FOR UPDATE`, which makes the second bid wait. Another improvement is the live rank. Today, the UI has to ask again to see the rank. A better way is to calculate the ranks again as soon as a bid is saved, and push them with STOMP. Each supplier gets only his own rank, using `convertAndSendToUser()`. In LBMS, I also fixed a bug where a query sorted by `DESC`, so the highest bid was winning.

---

### Quick revision

- Approach: requirements, numbers, APIs, data model, high-level design, deep dive, trade-offs
- One day is about 100,000 seconds, so one million requests a day is about 12 per second
- Vertical is a bigger machine. Horizontal is more machines with a load balancer and a stateless app
- Database scaling: index, pool, cache, read replicas, partitioning, sharding
- CAP: during a partition, choose C or A. Money needs C, likes can use A
- A queue gives async work, decoupling, a spike buffer and retries
- Rate limit: fixed window has an edge burst. Sliding window and token bucket are smoother. Return 429
- Idempotency key: the same key gives the same result and the work is not done again
- Remove a SPOF with redundancy. Use metrics, logs, traces and alerts
- URL shortener: base62 ID, Redis cache-aside, 302 if you need analytics
- PLMS: a local server for hardware, Kafka topic is the plant code, REST when you need confirmation
- Bidding: window function ranking, anti-sniping extension, scheduler, `@Version`

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. How do you approach a system design question?**
First I clarify the requirements and the scale by asking questions. What should the system do? How many users? How fast should it be? I don't start drawing before this.

Then I do rough numbers, define the main APIs and the data model, and draw a simple high-level design. After that I go deeper into one or two important parts. At the end, I talk about bottlenecks and trade-offs.

I keep talking and say my assumptions out loud. I start simple and then scale it.

**If they ask more:** The interviewer wants to see how I think, not a perfect design. So asking questions and explaining trade-offs matter more than the diagram.

**Q2. How do you estimate requests per second?**
A day has 86,400 seconds, which is about 100,000. So one million requests a day is about 12 requests per second.

Peak traffic can be 2 to 3 times the average, so I plan for that. With this, I decide if one server is enough, and if I need a cache.

**⭐ Q3. What is the difference between vertical and horizontal scaling?**
Vertical scaling means a bigger machine with more CPU and RAM. It's simple, and we don't change the code. But it has a limit, and that one machine is a single point of failure.

Horizontal scaling means adding more machines and sharing the load. It scales much further, and if one machine fails, the others continue. But the app must be stateless, and we need a load balancer.

I start with vertical because it's easy. For high traffic and high availability, I go horizontal.

**If they ask more:** Stateless means no user session in the server's memory. We keep the session in Redis or use JWT. Then any server can handle any request.

**⭐ Q4. What is a load balancer?**
A load balancer spreads incoming requests across many servers. It runs health checks, and it stops sending traffic to a server that is down.

Common algorithms are round robin, least connections and IP hash. Round robin gives each server a turn. Least connections picks the server with the fewest active connections. Nginx and HAProxy are examples.

It gives us two things: more capacity and high availability.

**If they ask more:** An L4 load balancer looks only at IP and port, so it's fast. An L7 load balancer reads the HTTP request, so it can route by the URL path.

**⭐ Q5. What is a stateless service, and why does it matter?**
A stateless service doesn't keep user data like sessions in its own memory. Each request carries what it needs, like a JWT. Or the state is kept outside, in Redis or a database.

So any request can go to any server. We can add or remove servers easily, and if one server dies, no user loses a session.

This is the base of horizontal scaling.

**If they ask more:** In Spring, I can use Spring Session with Redis, or JWT tokens. Both keep the servers stateless.

**Q6. What are sticky sessions, and what is the problem with them?**
With sticky sessions, the load balancer always sends a user to the same server. It works, but if that server goes down, the user's session is lost. The load also isn't shared evenly.

Keeping sessions in Redis or using JWT is better.

**⭐ Q7. Where can we add caching? What is a CDN?**
We can cache at many levels: the browser, a CDN, a local cache in the app, Redis, and in front of the database. The closer the cache is to the user, the faster the response.

A CDN is a network of servers around the world. It serves static files like images, JS and CSS from a server close to the user. It makes pages faster and reduces the load on our servers.

For database results, I use Redis with the cache-aside pattern.

**If they ask more:** The browser cache is controlled by the Cache-Control header. Examples of CDNs are Cloudflare and CloudFront.

**⭐ Q8. How do you scale a database?**
I go step by step, cheap things first. First I add the right indexes and fix slow queries. Then I use connection pooling and caching.

For read-heavy apps, I add read replicas. Writes go to the primary and reads go to the replicas. When one server can't hold the data or the writes, I use sharding. Sharding splits the data across many database servers by a shard key.

**If they ask more:** With replicas, there can be a small replication lag. So a user may not see his own latest write. For that, I read his recent data from the primary.

**Q9. What is the difference between partitioning and sharding?**
Partitioning splits a big table into parts inside the same database, for example by month. Queries then touch only the needed part.

Sharding splits the data across different database servers. It scales writes too. But cross-shard queries, joins and transactions become hard.

**Q10. How do you choose a shard key?**
The data should be spread evenly, so that no single shard gets too much load. An overloaded shard is called a hot shard.

Also, most queries should be answered by just one shard. For user data, the user ID is often a good key.

**Q11. What is replication lag?**
Replicas copy data from the primary with a small delay. So a user may save something and then not see it when reading from a replica.

The fix is to read the user's own recent writes from the primary.

**⭐ Q12. Explain the CAP theorem.**
In a distributed system, the network can break between machines. That's called a partition. CAP says that during a partition, we must choose between consistency and availability.

Consistency means every read sees the latest write. Availability means every request gets a response, even if the data is a little old.

For money or bookings, I choose consistency. It's better to show an error than a wrong balance. For likes or view counts, availability is fine.

**If they ask more:** We can't give up partition tolerance, because networks do fail. So the real choice is only between C and A.

**⭐ Q13. What is the difference between strong and eventual consistency?**
With strong consistency, every read sees the latest write right away. It's safe, but slower and harder to scale.

With eventual consistency, a read may see old data for a short time, but all copies become the same later. It's faster and scales better.

In my project, weighment slips go to central through Kafka, so they arrive a little later. That's eventual consistency. But stage updates use REST, because they need confirmation right away.

**If they ask more:** I use strong consistency for money and stock. I accept eventual consistency for things like dashboards and counts.

**⭐ Q14. Why would you use a message queue?**
To do slow work asynchronously, so the user doesn't wait. For example, sending emails or making a report. The producer puts the job on the queue and moves on.

It also decouples services, absorbs traffic spikes, and gives us retries and a dead letter queue. If the database is slow, the messages wait in the queue and nothing is lost.

If the caller needs an immediate answer, I use REST instead.

**If they ask more:** In PLMS, we use Kafka for this. If a plant server is down, the messages wait in Kafka until it's back.

**⭐ Q15. What rate limiting algorithms do you know?**
Fixed window counts requests per minute. It's simple, but it allows a burst at the window edge, like 100 requests at 0:59 and 100 more at 1:00.

Sliding window log keeps a timestamp for every request. It's accurate but uses more memory. Sliding window counter mixes the current and previous window counts, so it's cheap and fairly accurate.

Token bucket refills tokens at a fixed rate, and each request uses one. It allows small bursts but controls the average rate.

**If they ask more:** When the limit is crossed, we return HTTP 429 with a Retry-After header. In Java, Bucket4j is a library for the token bucket.

**⭐ Q16. What is idempotency? How do you make a POST API idempotent?**
An idempotent operation gives the same result no matter how many times it's repeated. This matters because a client may retry after a timeout. A payment should not be taken twice.

GET, PUT and DELETE should be idempotent, but POST is not. To make a POST safe, the client sends an Idempotency-Key header, like a UUID. The server saves the key with the result. If the same key comes again, it returns the saved result instead of doing the work again.

**If they ask more:** I can keep the key in a database table with a unique constraint, or in Redis with SET NX. Message consumers use the same idea with a message ID.

**Q17. What does 99.9% availability mean?**
It means the system can be down for only about 8.76 hours in a year. 99.99% allows only about 52 minutes a year.

Every extra nine needs more redundancy and costs more.

**Q18. What is a single point of failure, and how do you avoid it?**
It's a part that brings the whole system down when it fails. For example, one app server or one database.

We avoid it with redundancy. That means at least two app instances behind a load balancer, a database replica with automatic failover, and servers in different zones.

**Q19. How do you monitor a production system?**
I track metrics like request rate, error rate, p95 and p99 latency, CPU, memory and consumer lag. I use Spring Boot Actuator, Micrometer, Prometheus and Grafana.

Logs go to one central place with a correlation ID for each request. Tracing shows the time spent in each service. And alerts fire when the error rate or lag goes up.

**⭐ Q20. Design a URL shortener.**
The main APIs are POST to create a short URL, and GET /{code} to redirect. I store the code and the long URL in a table, with the code as a unique key.

To create codes, I convert an auto-increment ID to base62. Seven characters give about 3.5 trillion codes, with no collisions. The system is very read-heavy, because one link is opened many times. So I cache code to URL in Redis with cache-aside, behind stateless service instances and a load balancer.

I count clicks asynchronously through a queue, so the redirect stays fast.

**If they ask more:** For the redirect, I use 302 if I need click analytics. With 301, the browser remembers it and doesn't come back to us.

**Q21. Should a URL shortener use a 301 or a 302 redirect?**
A 301 is permanent, so the browser remembers it and doesn't come back to us. That means less load, but we can't count clicks.

A 302 is temporary, so every click reaches our server and we can count clicks. If analytics matter, I use 302.

**⭐ Q22. Design a rate limiter for an API.**
I put it in the API gateway or a Spring filter, before the service. The key is the user ID, API key or IP. For the algorithm, I use a token bucket, or a fixed window if I want it simple.

I keep the counters in Redis, so all instances share the same limit. If I kept them in local memory, each instance would count separately. I do the check and update in one Lua script, so it's atomic.

When the limit is crossed, I return 429 with a Retry-After header. The rules stay in config, not in code.

**If they ask more:** If Redis is down, I decide between fail open and fail closed. For expensive work like LLM calls, I fail closed. In Rendra, making this atomic and fail closed is on my fix list.

**⭐ Q23. Design a notification or email system.**
The API saves the notification in the database as pending, puts it on a queue, and returns 202 right away. Workers take it from the queue, fill the template, and send it through a provider like SMTP or SES. Then they update the status to sent or failed.

Failures are retried with backoff, and finally go to a dead letter queue with an alert. I use the notification ID for idempotency, so one mail isn't sent twice.

For scheduled notifications, a scheduler job picks the due ones and puts them on the queue. In my bidding project, I built scheduled reminder emails with mail tracking.

**If they ask more:** If the app runs on many instances, the scheduler job can run twice. I use ShedLock or a database lock to stop that.

**⭐ Q24. Design a chat app or a live dashboard.**
Clients connect over WebSockets, and the JWT is checked at the handshake. When a message comes in, the server saves it in the database and publishes it on Redis pub/sub. Then the server holding the receiver's connection pushes it.

If the receiver is offline, they load the missed messages from the database when they reconnect. The client reconnects with backoff, and sends a ping now and then.

A live dashboard works the same way. The server pushes only when the data changes. In my project, moving dashboards from polling to WebSockets cut backend load by about 30 percent.

**If they ask more:** WebSocket servers are stateful, because the connections live on them. That's why we need Redis pub/sub, and a load balancer that supports WebSockets.

**⭐ Q25. Explain the architecture of your project.**
PLMS manages plant logistics for about 30 Adani Cement plants. A central server on Azure has all plants' data and the only UI. Each plant has a local server with no UI. It drives the hardware, like the RFID reader, weighbridge, bag counter and printer, and keeps only its plant's data.

Central sends data to the plants only through Kafka, with one topic per plant code. The plant IPs can't be reached from outside, but every local server connects out to Kafka on central.

Local servers send stage updates with REST, because they need confirmation. Weighment slips go through Kafka.

**If they ask more:** For hardware commands from the UI, I built request-reply on Kafka with a correlation ID. So the API returns the real hardware result. The stack is Java 8, Spring Boot microservices, MySQL, Kafka and React.

**Q26. Why does each plant need a local server?**
The hardware is inside the plant network, and the plant IPs can't be reached from outside. So we need a server inside the plant to talk to the hardware.

It keeps only that plant's data, and it connects out to Kafka on the central server to get its commands.

**Q27. What would you improve in PLMS?**
Idempotency on the local server using the correlation ID, so a repeated command doesn't run twice. Consumer lag monitoring with alerts for all 30 plants.

The loader ID as the Kafka message key, so count updates stay in order. And if central ever runs many instances, a separate reply topic for each instance.

**⭐ Q28. Design a reverse auction bidding system.**
In a reverse auction, suppliers bid the lowest price, and the lowest bid wins. The server checks every bid. The auction must be live, the supplier must be invited, and the amount must be lower than his last bid.

I rank the bids with a SQL window function ordered by amount. If a bid comes in the last few minutes, I extend the end time to stop sniping. Scheduled jobs send reminder emails. At the end, they close the auction and auto-allocate the work to the lowest bidder.

I built this in LBMS with MySQL. I also fixed a bug where a query sorted DESC and the highest bid won.

**If they ask more:** For rank updates, I'd push them over WebSockets instead of letting the UI ask again. And for two bids at the same time, I'd use optimistic locking.

**⭐ Q29. How do you handle two bids at the same time?**
I'd use optimistic locking with `@Version` on the auction entity. When a bid updates the auction, JPA adds `WHERE version = ?` to the update. So it checks that the version hasn't changed.

If another bid changed it first, the second update fails with an optimistic lock exception. Then we retry, or ask the user to bid again.

It fits here because real conflicts are rare, and it doesn't hold database locks.

**If they ask more:** If conflicts were very frequent, I'd use a pessimistic lock with SELECT FOR UPDATE. That makes the second bid wait.

**Q30. What is anti-sniping or last-minute extension?**
Sniping is when someone bids in the last second, so others get no chance to respond. To stop it, if a bid comes in the last few minutes, the end time is pushed forward by a few minutes.

This gives every supplier a fair chance to respond.

**Q31. How would you show live rank updates to suppliers?**
Right now, the UI has to ask again to see new ranks. I'd push them over WebSockets with STOMP. After a bid is saved, the server calculates the ranks again.

Then it sends each supplier only his own rank, using convertAndSendToUser.
