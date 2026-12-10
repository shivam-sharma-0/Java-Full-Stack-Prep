# 23 — Project Architecture Walkthrough

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. How to explain your project

Most candidates start with "I used Spring Boot, MySQL, Kafka..." and that is the wrong way. The interviewer does not care about the tech stack first. He wants to know what the system does and why it exists. Use the three-layer answer.

The first layer is a 30-second business summary. You say what the system does, who uses it, and what problem it solves. For example, "I worked on an order management system for an e-commerce company. It handles about 5,000 orders a day. Customers place orders, the system processes payment, manages inventory, and sends notifications."

The second layer is the architecture overview. You name the main services, how they talk to each other, and the key technologies. For example, "It is a microservices architecture with four main services: User, Order, Payment and Notification. The services talk through REST for synchronous calls and Kafka for async events. We use PostgreSQL for data, Redis for caching, and JWT for authentication. Everything runs in Docker containers on Kubernetes."

The third layer is a deep dive into one interesting part. Pick the part you know best. For example, "Let me walk you through what happens when a user places an order." Then trace the full request flow. This is where the interviewer starts asking follow-up questions.

The key rule is: business first, architecture second, deep dive third. Never jump to code or tech without context.

---

### 2. Standard Spring Boot project structure

A typical microservice project has these services. The API Gateway is the single entry point. It is built with Spring Cloud Gateway. Every request from the client goes through it. It handles routing, rate limiting and authentication. Service Discovery uses Eureka. Each service registers itself with Eureka when it starts. The gateway asks Eureka for the address of the target service, so you do not hardcode URLs.

The main services are split by business domain. The User Service handles registration, login and profiles. The Order Service handles order creation, status tracking and history. The Payment Service handles payment processing and refunds. The Notification Service sends emails and push notifications.

Each service has its own database. The User Service uses PostgreSQL for structured user data. The Order Service uses PostgreSQL with proper indexes on order_date and user_id. The Payment Service uses PostgreSQL with strong consistency for money. The Notification Service uses MongoDB because notification templates are flexible documents.

Kafka connects the services for async work. When an order is placed, the Order Service publishes an event. The Payment Service and Notification Service consume it. Redis sits in front of frequently read data like user profiles and product catalogs.

Inside each service, the package structure follows a standard layout.

```
com.example.orderservice
├── controller      → REST endpoints, request validation
├── service         → business logic, transaction boundaries
├── repository      → database access, Spring Data JPA
├── domain          → entities, enums, value objects
├── dto             → request and response objects
├── config          → beans, security, Kafka, Redis config
├── exception       → custom exceptions, global handler
├── event           → Kafka producers and consumers
└── mapper          → entity to DTO conversion
```

The controller receives the request, calls the service layer, and returns the response. The service layer holds the business rules and starts transactions. The repository talks to the database. The domain holds the entities. The DTO layer keeps the API contract separate from the database model, so a change in the table does not break the API.

---

### 3. Request flow walkthrough

Trace a real request end to end. The example is "place an order".

The client sends a POST request to `/api/orders` with the JWT token in the Authorization header. The request hits the API Gateway first. The gateway has a global filter that reads the JWT, validates the signature and expiry, extracts the user ID and roles, and puts them in the request headers. If the token is invalid, it returns 401 right here and the request goes no further.

The gateway looks up the Order Service address in Eureka and forwards the request. The Order Service controller receives it. The `@RequestBody` is validated with Bean Validation annotations like `@NotNull` and `@Min`. If validation fails, the global exception handler returns 400.

The controller calls the service layer. The service method is marked with `@Transactional`. It first calls the User Service through a Feign client to check if the user exists. Then it checks the product stock. If everything is fine, it creates the Order entity, sets the status to PENDING, and saves it through the repository. The repository calls `save()`, which runs an INSERT query on PostgreSQL.

After the save, the service publishes an `OrderPlacedEvent` to Kafka with the order ID, user ID, items and total amount. This is done inside the same method but after the transaction commits, using `@TransactionalEventListener(phase = AFTER_COMMIT)` so the event is only sent if the database write succeeded.

The Payment Service has a Kafka consumer listening on the `order-placed` topic. It picks up the event, processes the payment, and publishes a `PaymentCompletedEvent`. The Notification Service listens to both events and sends an email to the user.

The controller returns a response with the order ID and status 201 Created. The total time for the synchronous part is about 50-80ms. The async part like payment and email happens in the background.

```
Client → Gateway (JWT check) → Order Controller → Order Service (@Transactional)
  → Feign: User Service (verify user)
  → Repository: save order (PostgreSQL)
  → Kafka: publish OrderPlacedEvent
  → Return 201 with order ID

Async:
  Kafka → Payment Service → process payment → publish PaymentCompletedEvent
  Kafka → Notification Service → send email
```

---

### 4. Database design decisions

The interviewer will ask why you chose a specific database. For most business data like users, orders, payments and inventory, you use a relational database like PostgreSQL or MySQL. The reasons are ACID transactions, strong consistency for money, complex joins for reports, and a mature ecosystem. You choose NoSQL like MongoDB when the data is flexible, like notification templates, logs or product catalogs with different attributes.

For schema design, explain your key tables and relationships. An Order has a one-to-many relationship with OrderItems. A User has a one-to-many with Orders. Use `@ManyToOne` with `fetch = LAZY` by default, because EAGER fetch loads related data even when you do not need it.

The N+1 problem is the most common performance issue. If you load 100 orders and each order triggers a separate query for its items, that is 101 queries. The fix is to use `JOIN FETCH` in your JPQL query or `@EntityGraph`. You can say, "I found the N+1 problem using Hibernate's SQL logging. I fixed it by adding a JOIN FETCH, and the query count dropped from 101 to 1."

For pagination, use `Pageable` in Spring Data. Never load all rows with `findAll()` on a big table. The query uses `LIMIT` and `OFFSET` in SQL. For very large tables with millions of rows, keyset pagination, also called cursor-based pagination, is faster because it does not skip rows.

For optimistic locking, add a `@Version` field on the entity. If two requests try to update the same order at the same time, the second one gets an `OptimisticLockException` and you retry or return a conflict error. This is better than pessimistic locking because it does not hold database locks.

Add indexes on columns you filter and sort by. The `user_id` column in the orders table, the `order_date` column, and the `status` column are common examples. You find slow queries using `EXPLAIN ANALYZE` and add indexes where the query does a full table scan.

---

### 5. Authentication and authorization flow

The standard flow uses JWT with Spring Security. The user sends a POST to `/auth/login` with email and password. The Auth Service or User Service checks the credentials against the database. The password is stored as a BCrypt hash, never in plain text. If the credentials are correct, the service generates a JWT token. The token contains the user ID, roles and an expiry time. It is signed with a secret key using HMAC or with a private key using RS256.

The token is returned to the client. The client stores it, usually in localStorage or an HTTP-only cookie, and sends it in the `Authorization: Bearer <token>` header with every request.

On every subsequent request, a JWT filter in the Spring Security filter chain intercepts the request before it reaches the controller. The filter reads the token from the header, validates the signature and checks the expiry. If the token is valid, it creates an `Authentication` object and sets it in the `SecurityContextHolder`. The controller can then access the current user with `@AuthenticationPrincipal`.

For authorization, you use roles like ROLE_USER and ROLE_ADMIN. You secure endpoints with `@PreAuthorize("hasRole('ADMIN')")` or in the security configuration with `requestMatchers("/admin/**").hasRole("ADMIN")`.

Token refresh works with a separate refresh token. The access token has a short life, like 15 minutes. The refresh token has a longer life, like 7 days, and is stored in the database. When the access token expires, the client sends the refresh token to get a new access token without logging in again.

```
Login:
  POST /auth/login (email, password)
  → validate credentials → generate JWT → return token

Every request:
  Client sends Authorization: Bearer <token>
  → JwtFilter reads token → validate signature + expiry
  → set SecurityContext → controller runs
  → @PreAuthorize checks role
```

---

### 6. Async processing with Kafka

You use Kafka when the caller does not need an immediate answer, when you want to decouple services, and when you need to absorb traffic spikes. The classic example is order processing.

When a user places an order, the Order Service saves the order and publishes an `OrderPlacedEvent` to the `order-placed` Kafka topic. The service does not wait for payment or email. It returns 201 to the client immediately.

The Payment Service has a consumer group listening on `order-placed`. It processes the payment and publishes a `PaymentCompletedEvent` to the `payment-completed` topic. The Order Service has another consumer that updates the order status to PAID. The Notification Service listens to both topics and sends the right email for each event.

If the Payment Service is down, the messages wait in Kafka. When it comes back, it processes the backlog. Nothing is lost. If a message fails, you configure retries. After three retries, the message goes to a Dead Letter Topic, which is a separate topic for failed messages. You have a monitoring job that checks the DLT and alerts the team.

To handle duplicate events, you make the consumer idempotent. This means processing the same event twice gives the same result. You do it by checking if the order was already paid before processing, or by keeping a table of processed event IDs.

```java
@KafkaListener(topics = "order-placed", groupId = "payment-group")
public void handleOrderPlaced(OrderPlacedEvent event) {
    if (paymentRepository.existsByOrderId(event.getOrderId())) {
        return;
    }
    processPayment(event);
    kafkaTemplate.send("payment-completed", new PaymentCompletedEvent(event.getOrderId()));
}
```

For message ordering, Kafka guarantees order within a partition. You set the order ID as the message key, so all events for the same order go to the same partition and are processed in order.

---

### 7. Caching strategy

You add caching where the data is read often and changes rarely. User profiles, product catalogs, configuration data and session data are good candidates. Order data that changes on every write is a poor candidate.

The cache-aside pattern is the most common. The service checks Redis first. If the data is there, it returns it, which is a cache hit. If not, it queries the database, stores the result in Redis with a TTL, and returns it. The next request gets it from Redis.

```java
public User getUser(Long id) {
    String key = "user:" + id;
    User cached = redisTemplate.opsForValue().get(key);
    if (cached != null) return cached;
    User user = userRepository.findById(id).orElseThrow();
    redisTemplate.opsForValue().set(key, user, Duration.ofMinutes(30));
    return user;
}
```

With Spring, you can use `@Cacheable("users")` on the method and Spring handles the caching automatically. You configure the TTL in the `RedisCacheConfiguration`.

For cache invalidation, when the user updates their profile, you delete the cache entry with `@CacheEvict` or `redisTemplate.delete(key)`. The next read will fetch from the database and repopulate the cache.

The numbers matter. Without cache, a user profile query takes about 20ms from PostgreSQL. With Redis, it takes about 2ms. For a page that calls this 5 times, the total drops from 100ms to 10ms. The cache hit rate in production is about 85-90% for user profiles. You can say, "We added Redis caching for user profiles and reduced the average response time from 200ms to 30ms. The cache hit rate is about 85%."

Set the TTL based on how fresh the data needs to be. User profiles can be 30 minutes. Product prices might be 5 minutes. Session data might be the session length. Too short and you lose the benefit. Too long and users see stale data.

---

### 8. Error handling and logging

A global exception handler catches all exceptions in one place. You create a class with `@RestControllerAdvice` and methods with `@ExceptionHandler`. Each method handles a specific exception type and returns a clean error response.

```java
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(404)
            .body(new ErrorResponse("NOT_FOUND", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> handleValidation(MethodArgumentNotValidException ex) {
        String msg = ex.getBindingResult().getFieldErrors().stream()
            .map(e -> e.getField() + ": " + e.getDefaultMessage())
            .collect(Collectors.joining(", "));
        return ResponseEntity.badRequest()
            .body(new ErrorResponse("VALIDATION_FAILED", msg));
    }
}
```

Custom exceptions make the code clear. `ResourceNotFoundException` for 404, `BusinessException` for 409, `UnauthorizedException` for 401. Never return a raw 500 with a stack trace to the client. The global handler catches unhandled exceptions and returns a generic "Internal Server Error" message.

For logging, use SLF4J with Logback. Log at the right level. INFO for business events like "Order created, id=123". WARN for recoverable issues like "Cache miss, falling back to DB". ERROR for failures that need attention like "Payment failed for order 123". DEBUG for detailed flow, turned off in production.

For tracing across microservices, use a correlation ID. The gateway generates a UUID for each request and puts it in a header like `X-Correlation-Id`. Every service reads this header and includes it in every log line. When you search for a problem, you filter by this ID and see the full journey across all services. Spring Cloud Sleuth or Micrometer Tracing does this automatically.

```
2024-03-15 10:23:45 INFO [order-service] [corr-id=abc-123] Order created: orderId=456, userId=789
2024-03-15 10:23:45 INFO [payment-service] [corr-id=abc-123] Payment processing: orderId=456
2024-03-15 10:23:46 ERROR [payment-service] [corr-id=abc-123] Payment failed: orderId=456, reason=insufficient_funds
```

---

### 9. Deployment and CI/CD

Each service has a Dockerfile. The Dockerfile uses a multi-stage build. The first stage builds the JAR with Maven. The second stage copies the JAR into a slim JRE image. This keeps the final image small, about 200MB instead of 800MB.

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
COPY . .
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
COPY --from=build /target/order-service.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

For local development, you use docker-compose. It starts all services, PostgreSQL, Redis, Kafka and Zookeeper with one command. Each service has its environment variables, ports and health checks defined in the compose file.

For production, the containers run on Kubernetes. Each service is a Deployment with a certain number of replicas. A Service object exposes it inside the cluster. An Ingress handles external traffic. Kubernetes manages scaling, restarts and rolling updates. If a container crashes, Kubernetes starts a new one automatically.

The CI/CD pipeline runs on GitHub Actions or Jenkins. When you push code, it runs the tests, builds the Docker image, pushes it to a container registry like Docker Hub or ECR, and deploys it to Kubernetes. The pipeline has stages: build, test, build image, push image, deploy to staging, run integration tests, deploy to production.

You can say, "We use GitHub Actions for CI/CD. On every push, it runs unit tests and integration tests. On merge to main, it builds the Docker image and deploys to our staging environment. After manual approval, it goes to production with a rolling update on Kubernetes."

---

### 10. Numbers and metrics

Interviewers love numbers because they show you understand the system in production, not just in development. Even rough numbers are better than saying "I don't know." Here are the numbers you should have ready.

Traffic: "Our system handles about 500 requests per second during peak hours. The daily active users are about 10,000." If you do not have real numbers, estimate. If your team has 50,000 users and 20% are active daily, that is 10,000 DAU.

Latency: "The average API response time is 50ms. The P99 is about 200ms. After we added Redis caching, the user profile endpoint went from 180ms to 20ms."

Database: "The orders table has about 2 million rows. We added indexes on user_id and order_date, which reduced the query time from 800ms to 15ms."

Availability: "We target 99.9% uptime, which allows about 8 hours of downtime per year. We have health checks, auto-restart and two replicas of each service."

Kafka: "We process about 100,000 events per day. The average consumer lag is under 100 messages. The DLT gets about 5 messages per week, and we have an alert for it."

If the interviewer asks about scale, say what you have now and what you would do next. "Currently one PostgreSQL instance handles our load. If we grow to 10 million orders, I would add read replicas first, then consider sharding by user_id."

---

### 11. Common follow-up deep dives

The interviewer picks one area and goes deep. Here are the most common follow-ups and how to answer them.

"What happens if Kafka is down?" The producer has a retry configuration. If Kafka is unreachable after retries, the message fails. For critical events like payments, you use the transactional outbox pattern. You save the event in a database table inside the same transaction as the order. A separate job reads the outbox table and sends the events to Kafka. So even if Kafka is down, the event is saved and will be sent later.

"How do you handle duplicate events?" You make the consumer idempotent. Before processing an event, you check if it was already processed. For payments, you check if a payment record already exists for that order ID. For notifications, sending the same email twice is usually harmless, so you might accept it.

"What if the cache and DB are out of sync?" This can happen if you update the database but the cache delete fails. The TTL is your safety net. After the TTL expires, the stale cache entry is removed and the next read gets fresh data from the database. For critical data, you use cache-aside with write-through, where you update the database and the cache in the same operation.

"How do you handle distributed transactions?" You avoid them when possible. Instead of a two-phase commit, you use the Saga pattern. Each service does its local transaction and publishes an event. If the Payment Service fails, it publishes a `PaymentFailedEvent`, and the Order Service rolls back the order status to CANCELLED. Each step has a compensating action.

"How do you handle concurrent updates?" Optimistic locking with a `@Version` field. If two requests try to update the same entity, the second one gets an `OptimisticLockException`. You catch it and return 409 Conflict. The client retries with fresh data.

"What if one service is slow?" The circuit breaker pattern with Resilience4j. If the Payment Service response time crosses a threshold, the circuit opens and returns a fallback response instead of waiting. After a cooldown, it tries again. This prevents one slow service from making the whole system slow.

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. Tell me about your project.**
Our project is an order management system for an e-commerce platform. It handles about 5,000 orders per day. Customers can browse products, place orders, make payments and track delivery.

It is built as a microservices architecture with four main services: User, Order, Payment and Notification. The services communicate through REST for synchronous calls and Kafka for async events. We use PostgreSQL for data, Redis for caching and JWT for authentication. Everything runs in Docker containers deployed on Kubernetes.

**If they ask more:** I can walk you through the full request flow of placing an order if you'd like, or I can go deeper into any specific area like the caching strategy or the event-driven architecture.

**⭐ Q2. Can you draw the architecture of your project?**
I would draw it like this. The client, which is a React frontend, sends requests to the API Gateway. The gateway handles JWT validation and routes the request to the right service. It finds the service address from Eureka.

There are four services. The User Service handles auth and profiles. The Order Service handles orders. The Payment Service handles payments. The Notification Service sends emails. Each has its own PostgreSQL database, except Notification which uses MongoDB.

The services publish events to Kafka topics. For example, when an order is placed, the Order Service publishes to the `order-placed` topic. The Payment Service consumes it and processes the payment.

Redis sits in front of User Service and Order Service for caching frequently read data. The whole thing runs on Kubernetes with two replicas per service.

**⭐ Q3. Walk me through a request from client to database.**
Let me trace a "place order" request. The client sends POST `/api/orders` with the JWT token and the order details. The API Gateway receives it. The gateway's auth filter reads the JWT, validates the signature and expiry, and extracts the user ID. If the token is invalid, it returns 401 immediately.

The gateway routes the request to the Order Service. The controller receives it and validates the request body using Bean Validation. Then it calls the service layer, which is inside a `@Transactional` method. The service calls the User Service through Feign to verify the user exists, checks product stock, creates an Order entity with status PENDING, and saves it through the repository. The repository runs an INSERT on PostgreSQL.

After the transaction commits, the service publishes an `OrderPlacedEvent` to Kafka. The controller returns 201 with the order ID. The whole synchronous part takes about 60ms.

**Q4. Why did you choose microservices over a monolith?**
In the beginning, we had a monolith. As the team grew to 8 people, we were stepping on each other's code. A bug in the notification module could bring down the whole app. Deployments were slow because we had to deploy everything together.

We split into microservices so each team of two could own a service, deploy independently, and scale individually. The Order Service needs more instances during sales, but the User Service stays the same.

**If they ask more:** Microservices add complexity like network calls, distributed transactions and deployment overhead. For a small team, I would recommend starting with a modular monolith and splitting when the team grows.

**⭐ Q5. How does authentication work in your project?**
We use JWT with Spring Security. The user logs in with email and password. The User Service validates the credentials. The password is stored as a BCrypt hash. If the credentials are correct, it generates a JWT token signed with RS256, containing the user ID, roles and an expiry of 15 minutes. It also generates a refresh token that lasts 7 days, stored in the database.

On every request, the API Gateway's auth filter reads the token from the Authorization header, validates the signature and expiry, and forwards the user ID and roles in custom headers. Inside each service, Spring Security reads these headers and sets the SecurityContext.

When the access token expires, the client sends the refresh token to get a new access token without logging in again.

**Q6. How do your services communicate?**
Two ways. For synchronous calls where we need an immediate response, we use REST through Feign clients. For example, the Order Service calls the User Service to verify a user exists before placing an order.

For asynchronous events where the caller does not need to wait, we use Kafka. When an order is placed, the Order Service publishes an event to Kafka. The Payment and Notification services consume it independently. This decouples the services and handles traffic spikes.

**⭐ Q7. What happens if one service is down?**
It depends on which service and whether the call is sync or async.

If the Payment Service is down and we use Kafka, the messages just wait in the topic. When it comes back, it processes the backlog. Nothing is lost.

If the User Service is down and the Order Service needs to verify a user through REST, the Feign call fails. We use Resilience4j circuit breaker. After a few failures, the circuit opens and returns a fallback response instead of waiting. We might let the order proceed and verify the user later, or we return a 503 and ask the client to retry.

We also have two replicas of each service, so if one pod crashes, the other handles the traffic while Kubernetes starts a replacement.

**⭐ Q8. How do you handle transactions across services?**
We do not use distributed transactions or two-phase commit because they are slow and fragile. Instead, we use the Saga pattern with choreography.

Each service does its own local transaction and publishes an event. The Order Service saves the order and publishes `OrderPlacedEvent`. The Payment Service processes the payment and publishes `PaymentCompletedEvent`. If the payment fails, it publishes `PaymentFailedEvent`, and the Order Service consumes it and changes the order status to CANCELLED.

Each step has a compensating action. If the inventory reservation fails, the order is cancelled. If the payment fails, the inventory is released. This gives us eventual consistency. The order status is PENDING until all steps succeed.

**Q9. Where did you use caching and why?**
We use Redis caching in three places. First, user profiles. They are read on almost every request for authorization, but they rarely change. We cache them for 30 minutes with cache-aside pattern. This reduced the User Service response time from 20ms to 2ms.

Second, product catalog. Product details are read thousands of times but updated only by admins. We cache them for 10 minutes.

Third, rate limiting. We use Redis INCR with a TTL to count requests per user per minute.

We did not cache order data because it changes on every status update and would cause stale reads. For the cache invalidation, when a user updates their profile, the `@CacheEvict` annotation deletes the Redis entry, and the next read repopulates it.

**Q10. How do you handle errors in your project?**
We have a global exception handler with `@RestControllerAdvice`. It catches all exceptions and returns a consistent JSON error response with a code, message and timestamp. For 404, we throw `ResourceNotFoundException`. For validation errors, we catch `MethodArgumentNotValidException` and list the field errors. For unexpected errors, we return a generic 500 message without exposing the stack trace.

We also have a correlation ID that the gateway generates for every request. It is passed through headers to all services and included in every log line. When we debug an issue, we search by this ID and see the full journey across services.

**Q11. How do you handle duplicate messages from Kafka?**
We make the consumer idempotent. Before processing an event, we check if it was already processed. For example, the Payment Service checks if a payment record already exists for that order ID. If it does, it skips the event.

For some cases, we keep a table of processed event IDs. The consumer inserts the event ID before processing. If the insert fails because of a unique constraint, the event is a duplicate and we skip it.

**If they ask more:** Duplicates happen because Kafka guarantees at-least-once delivery. If a consumer processes a message but crashes before committing the offset, Kafka redelivers it.

**Q12. What was the most challenging bug you fixed?**
We had an issue where order status was sometimes stuck on PENDING even after payment succeeded. The Payment Service was publishing the `PaymentCompletedEvent`, but the Order Service consumer was occasionally missing it.

I added logging and found that the consumer was throwing an exception on certain events because of a null field. The exception caused the offset to not commit, so Kafka redelivered the message, and it failed again in a loop.

The fix was to add null checks in the consumer and proper error handling. For events that failed even after retries, we configured a Dead Letter Topic. I also added monitoring on the DLT to alert us when messages fail.

**Q13. How do you deploy your application?**
Each service has a Dockerfile with a multi-stage build. The first stage builds the JAR, the second copies it into a slim JRE image.

For local development, we use docker-compose to start all services, PostgreSQL, Redis and Kafka with one command.

For production, we use GitHub Actions. On push to the feature branch, it runs unit and integration tests. On merge to main, it builds the Docker image, pushes it to our container registry, and deploys to the staging environment. After manual approval and smoke tests, it deploys to production with a rolling update on Kubernetes. The rolling update replaces pods one by one, so there is no downtime.

**Q14. What would you improve if you had more time?**
Three things. First, I would add distributed tracing with Jaeger or Zipkin. Right now we use correlation IDs in logs, but a visual trace map would make debugging faster.

Second, I would implement the outbox pattern for Kafka events. Right now, if the database write succeeds but the Kafka publish fails, the event is lost. The outbox pattern saves the event in the database inside the same transaction, and a separate job publishes it to Kafka.

Third, I would add API rate limiting at the gateway level to protect against abuse, and circuit breakers on all inter-service calls for better resilience.

**Q15. How do you handle concurrent requests?**
For database writes, we use optimistic locking. Each entity has a `@Version` field. If two requests try to update the same order at the same time, the second one gets an `OptimisticLockException`. We catch it and return 409 Conflict. The client can retry with fresh data.

For inventory, we use `UPDATE stock SET quantity = quantity - 1 WHERE product_id = ? AND quantity > 0`. The WHERE clause prevents the stock from going negative even under concurrent requests.

For the payment idempotency, we use a unique constraint on the order ID in the payment table, so the same order cannot be paid twice.

**Q16. What monitoring do you have?**
We expose metrics with Spring Boot Actuator and Micrometer, and collect them in Prometheus. Grafana dashboards show request rate, error rate, response time percentiles and JVM memory.

We have alerts for: error rate above 5%, P99 latency above 500ms, Kafka consumer lag above 1000 messages, and any messages in the Dead Letter Topic.

For logs, we use the ELK stack. All services write structured JSON logs with the correlation ID. Kibana lets us search and filter by service, level and correlation ID.

Health checks run on every pod. Kubernetes restarts a pod if the health check fails three times.

**⭐ Q17. How do you ensure data consistency between services?**
We use eventual consistency with the Saga pattern. Each service owns its data and does local transactions. After a local transaction, the service publishes an event. Other services react and do their own local transactions.

If something fails mid-way, compensating events undo the previous steps. For example, if the payment fails, a `PaymentFailedEvent` triggers the Order Service to cancel the order and the Inventory Service to release the reserved stock.

The system might be inconsistent for a few seconds, but it converges to a consistent state. For the user, we show "Processing" status until all steps are complete.

**If they ask more:** For critical money operations, we also use idempotency keys. The client sends a unique key with the request, and if the same key is sent again, we return the cached result without processing it again.

**Q18. How do you handle API versioning?**
We use URL-based versioning, like `/api/v1/orders` and `/api/v2/orders`. When we need a breaking change, we create a new version and keep the old one running for a migration period.

For non-breaking changes like adding a new optional field, we do not create a new version. The old clients ignore the new field.

**If they ask more:** Other approaches are header-based versioning with a custom header, and media type versioning. URL-based is the simplest and most visible.

**Q19. How do you test your microservices?**
Unit tests for the service layer with JUnit and Mockito. We mock the repository and external service calls. Integration tests for the repository layer using Testcontainers, which starts a real PostgreSQL in a Docker container. This catches SQL issues that an H2 test database would miss.

API tests for the controller layer with MockMvc. We test the full request-response cycle including validation, serialization and error handling.

For end-to-end tests, we use docker-compose to start all services and run tests that call the real API endpoints.

**Q20. What is the difference between synchronous and asynchronous communication in your project?**
Synchronous is REST with Feign. The caller sends a request and waits for a response. We use it when we need the result immediately, like verifying a user before placing an order. The downside is that the caller is blocked and depends on the other service being up.

Asynchronous is Kafka events. The producer sends a message and moves on. The consumer processes it whenever it is ready. We use it for work the user does not wait for, like payment processing, sending emails and updating analytics. The upside is decoupling and resilience. The downside is eventual consistency.

**Q21. How do you handle secrets and configuration?**
Secrets like database passwords, API keys and JWT signing keys are stored in Kubernetes Secrets, not in the code or config files. The application reads them as environment variables.

Configuration like feature flags, timeouts and cache TTL values are in Spring Boot's application.yml for each profile: dev, staging and production. For dynamic configuration that changes without redeployment, we use a config server or Kubernetes ConfigMaps.

**Q22. How do you handle retry logic?**
For REST calls between services, Resilience4j retry with exponential backoff. The first retry waits 500ms, the second 1 second, the third 2 seconds. After three retries, it fails and the circuit breaker takes over.

For Kafka consumers, Spring Kafka's retry configuration. The consumer retries a failed message three times. After that, the message goes to the Dead Letter Topic. We have a job that reads the DLT, and the team investigates failed messages.

We always set a maximum number of retries to avoid infinite loops.

**Q23. How do you handle file uploads in your project?**
Files are stored in cloud object storage like S3, not in the database. The user uploads a file to our API. The service generates a unique file name, uploads it to S3, and stores the S3 URL in the database.

For large files, we use S3 presigned URLs. The client requests a presigned URL from our API. Then the client uploads directly to S3, skipping our server. This saves bandwidth and CPU on our servers.

**Q24. How did you handle database migrations?**
We use Flyway. Each migration is a SQL file with a version number, like `V1__create_orders_table.sql`. When the application starts, Flyway checks which migrations have been applied and runs the new ones.

This way, the database schema is version-controlled along with the code. Every developer and every environment gets the same schema. We never run manual ALTER statements.

**Q25. What would happen if your database goes down?**
If PostgreSQL goes down, all writes fail and reads that miss the cache also fail. The API returns 503 Service Unavailable.

To minimize the impact, we have read replicas. If the primary goes down, we promote a replica to primary. This takes about 30 seconds to a minute.

For cached data, Redis still serves reads. So endpoints that only need cached data keep working.

We also have health checks. If the database health check fails, Kubernetes marks the pod as unhealthy and stops sending traffic to it, which prevents cascading errors.

**If they ask more:** For full disaster recovery, we have automated daily backups and point-in-time recovery enabled. The recovery point objective is 1 hour, meaning we lose at most 1 hour of data.

**Q26. How do you handle logging in a microservices environment?**
Each service writes structured JSON logs with fields like timestamp, service name, log level, message and correlation ID. All logs go to a centralized ELK stack: Elasticsearch for storage, Logstash for processing and Kibana for searching and dashboards.

The correlation ID ties all logs for a single request across services. The API Gateway generates it and passes it in a header. Each service reads the header and adds it to every log line using MDC in SLF4J.

When debugging, I search for the correlation ID in Kibana and see the complete journey of the request.

**Q27. What happens if Kafka is down?**
If Kafka is down, the producer cannot publish events. We handle this in two ways. For non-critical events like notifications, the producer retries a few times and then logs the failure. We accept that some emails might not be sent.

For critical events like payment processing, we use the transactional outbox pattern. The Order Service saves the event in an outbox table inside the same database transaction as the order. A separate scheduled job reads the outbox table and publishes the events to Kafka. When Kafka comes back, the job publishes the pending events. So the event is never lost.

**Q28. How do you do database connection pooling?**
We use HikariCP, which is the default in Spring Boot. The pool keeps a set number of connections open and reuses them. Our configuration has a maximum pool size of 10, a connection timeout of 30 seconds and a maximum lifetime of 30 minutes.

We set the pool size based on the formula: connections = (CPU cores * 2) + number of disk spindles. For a 4-core machine, about 10 connections is a good starting point. Too many connections overload PostgreSQL. Too few cause threads to wait.

We monitor the pool metrics through Actuator: active connections, idle connections, waiting threads and connection acquisition time.