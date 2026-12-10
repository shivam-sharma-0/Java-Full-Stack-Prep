# 13 — Microservices

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Monolith, microservices and modular monolith

A monolith is one codebase, one deployable file, like one JAR, and usually one database. It is like one big restaurant where one kitchen makes everything. It is simple to build, test and deploy, but the whole app must scale and release together. Microservices split the app into many small services. Each service does one business job, like bidding, users or notifications. Each has its own database, and each is deployed on its own. It is like a food court where every counter has its own stock and staff. The benefit is that teams can build, deploy and scale each service separately, and a failure in one service does not have to stop the others. The cost is more complexity, like network failures, data consistency problems and a lot of operations work. A modular monolith is in the middle. It is one deployable app, but inside there are strict modules. Each module owns its data and has a clear public API, and other modules do not touch its inside. The modules talk through method calls, so there is no network cost. It is like one kitchen with separate stations. So how do you choose? For a small team, a new product or unclear requirements, use a monolith or a modular monolith. For a big team, or when the parts must scale or release at different speeds, use microservices. A modular monolith is a good start, because later you can turn one module into a service. Do not use microservices when the team is small, the app is simple, the boundaries are not clear, or the team is not ready for the DevOps work, because they need monitoring, tracing and many pipelines. In Rendra, I am the only developer, so I built a modular monolith with modules like identity, workspace, project, message, agent and realtime, while PLMS and LBMS are built with microservices.

---

### 2. What makes a good microservice

A good microservice has one responsibility, which is one business capability. In domain driven design, this is called a bounded context. Each service has its own database, and no other service reads it directly. If you need data from another service, you call its API, or you listen to its events and keep a small local copy. The reason is that in a shared database, one team can change a column and break all the other services, and then everyone must deploy together. The cost is that you cannot join tables across services, and the data becomes eventually consistent, which means it is the same everywhere only after a short time. For a screen that needs data from many services, call them from the gateway or from one service and combine the results, or keep a read copy updated by events. A good service can also be deployed alone, without touching the others. It has loose coupling, which means it depends little on the others, and high cohesion, which means everything inside it is about one job. If one service fails, the whole system should not fail.

---

### 3. Communication: sync and async

Services talk in two ways. In synchronous communication, like REST or Feign, the caller waits for the answer. It is simple and gives an immediate result, but both services must be up at the same time. A long chain of sync calls is risky, because if one service is slow, the whole chain gets slow. In asynchronous communication, like Kafka or RabbitMQ, the sender puts a message on a topic and moves on. The services are loosely connected, a traffic spike is easier to handle, and if the consumer is down, the message waits. But the data becomes eventually consistent, debugging is harder, and you must handle duplicate messages. Kafka works like this. A producer sends messages to a topic, and consumers read them. The messages stay on disk for a retention time, and each consumer remembers its offset, which is the position until where it has read. So the rule is easy. Use REST when you need an immediate confirmation, and use Kafka when you do not need to wait. In PLMS, the plant servers send stage updates to central with REST because they need a confirmation, and data like the weighment slip goes through Kafka because nobody needs to wait for it.

---

### 4. A reply over Kafka

Kafka is send-and-forget by default, but sometimes you need an answer. You can do it with a correlation ID. The sender makes a unique ID, puts a `CompletableFuture` in a `ConcurrentHashMap` under that ID, and sends the request. The receiver does the work and sends the reply with the same ID. The consumer on the sender side reads the reply, finds the future in the map and completes it. If no reply comes in time, the future times out with `future.orTimeout(10, TimeUnit.SECONDS)`, the caller gets an error, and you remove the entry from the map. Spring Kafka has `ReplyingKafkaTemplate`, which does the same pattern. One thing to remember is that the map is in memory. With many instances, the reply can reach a different instance than the one that sent the request, and that instance will not find the future. Then each instance needs its own reply topic, or the waiting requests must be kept in a shared store. In PLMS, I built this with a 10 second timeout so the UI gets the real result from the hardware, and the central server runs as one instance, so the in-memory map works.

```
sender:   map.put(id, future)  →  send(request, id)
receiver: do the work          →  send(reply, id)
sender:   map.get(id).complete(reply)
```

---

### 5. API gateway

A client should not need to know the address of ten services. An API gateway is the single entry point for all clients, like the reception desk of a hotel. It routes each request to the right service, for example `/api/bids/**` goes to the bid service. It also does the common work in one place, like JWT checks, rate limiting, CORS, logging and load balancing, so you do not repeat this in every service. In Spring, you use Spring Cloud Gateway. It is built on the reactive stack, WebFlux and Netty, so it does not block. A route has an ID, a predicate which says when it matches, filters which change the request, and a URI. In the URI, `lb://` means look up the service name in the registry and load balance. Do not put business logic in the gateway. If the gateway goes down, everything is down, so run more than one instance. You should check the JWT at the gateway, but the inner services should also verify the token, which is easy with the RS256 public key. In PLMS, we have an API gateway service, and all the services are Eureka clients that call each other with Feign.

```java
@Bean
RouteLocator routes(RouteLocatorBuilder builder) {
    return builder.routes()
        .route("bid-service", r -> r.path("/api/bids/**").uri("lb://bid-service"))
        .build();
}
```

---

### 6. Service discovery with Eureka

In the cloud, service instances keep starting and stopping, and their IP addresses change. So you cannot hard-code addresses. Service discovery is like a phone directory for services. Eureka Server, marked with `@EnableEurekaServer`, keeps the registry. Every service registers its name, IP and port when it starts, using the Eureka client dependency and `eureka.client.service-url.defaultZone`. Each service sends a heartbeat every 30 seconds. If the heartbeats stop, the instance is removed after some time, by default 90 seconds. The caller keeps a local copy of the registry and calls the service by name, like `bid-service`, so it still works if Eureka is down for a short time. On Kubernetes, you usually do not need Eureka. Kubernetes gives every Service a stable DNS name and does the load balancing itself, so services can call each other by the Kubernetes service name. In PLMS, all our services are Eureka clients.

---

### 7. Config Server

If you have 20 services and 3 environments, you get a lot of property files, and changing one value means a redeploy. Spring Cloud Config Server keeps all the configuration in one place, usually a Git repository. The services fetch their config from it when they start, with `spring.config.import=optional:configserver:http://config:8888`. The files are named `{application}-{profile}.yml`, like `bid-service-prod.yml`. To change a value without a restart, put `@RefreshScope` on the bean and call `POST /actuator/refresh`. To refresh many instances at once, use Spring Cloud Bus, which works over Kafka or RabbitMQ. Do not keep secrets as plain text in Git. Encrypt them or use Vault. On Kubernetes, a ConfigMap and a Secret do the same job.

---

### 8. Client-side load balancing

With server-side load balancing, there is a load balancer in the middle, like Nginx, and the client knows only one address. With client-side load balancing, the caller itself gets the list of instances from the registry and picks one. It does not go through a separate load balancer. In Spring, this is done by Spring Cloud LoadBalancer, which replaced the old Netflix Ribbon, and it uses round robin by default. You add `@LoadBalanced` on a `RestTemplate` or `WebClient.Builder` bean, and you use the service name in the URL instead of an IP, like `http://bid-service/bids/42`. Feign does this automatically.

---

### 9. Resilience: surviving failures

Think of a cascading failure. Service C becomes slow, so all the threads of service B wait for C and get used up. Now B is slow too, and then A goes down. One service has brought down the whole system. To stop this, you use a few small protections together, and in Spring you use Resilience4j, because the old Hystrix is not maintained now. A timeout on every remote call means you never wait forever. A retry tries again after a temporary failure, with exponential backoff, a small limit and only for idempotent calls. A circuit breaker works like the MCB in a house. When a service keeps failing, it stops calling it for some time, so calls fail fast and the sick service gets time to recover. A fallback is plan B when a call fails or the circuit is open, like cached data, a default value or a "try again later" message. A bulkhead is named after the compartments in a ship, where one leak does not sink the ship. It limits how many calls can go to one dependency at the same time, so one slow service cannot use all your threads. A rate limiter allows only a fixed number of calls in a time window, like 100 per second, and rejects the extra calls, usually with 429. It protects your service from overload, and it helps you stay inside another API's limit.

The circuit breaker has three states. In the CLOSED state, calls go through and failures are counted. When the failure rate crosses a limit, like 50 percent, it goes to OPEN. In the OPEN state, no calls go out, and you get an error or the fallback right away. After a wait time, like 30 seconds, it goes to HALF_OPEN and lets a few test calls through. If they work, it goes back to CLOSED. If they fail, it goes back to OPEN. You can also count slow calls as failures. In Spring, you use `@CircuitBreaker(name = "...", fallbackMethod = "...")`. The fallback method has the same return type and the same parameters, plus a `Throwable` at the end. You set the numbers under `resilience4j.circuitbreaker.instances.inventory`, like `slidingWindowSize`, `failureRateThreshold` and `waitDurationInOpenState`.

```java
@CircuitBreaker(name = "inventory", fallbackMethod = "stockFallback")
@Retry(name = "inventory")
public Stock getStock(Long id) {
    return inventoryClient.getStock(id);
}

private Stock stockFallback(Long id, Throwable ex) {
    return Stock.unknown(id);
}
```

---

### 10. Transactions across services: 2PC and Saga

Imagine an Order service creates an order, a Payment service takes money, and an Inventory service reduces stock. These are three databases, and one `@Transactional` works only inside one database. One old answer is two-phase commit, or 2PC. A coordinator asks everyone "are you ready?", and if all say yes, it says "commit". We avoid it for three reasons. It is blocking, because everyone holds locks while waiting for the coordinator, and if the coordinator fails, they get stuck. It is slow, and if one service is down, the whole transaction stops. And tools like Kafka and many NoSQL databases do not support it. The better answer is the Saga pattern. You split the big transaction into a series of local transactions. Each service commits its own part and triggers the next step. If a step fails, the earlier steps are undone by compensating actions, in the opposite order. For example, an order is created as PENDING, then the payment is taken, then the inventory step fails, so the payment is refunded and the order becomes CANCELLED. A compensating action is not a database rollback, because that step is already committed. It is a new business action, like a refund or a cancel. Because of this, the data can look PENDING for a short time, so you keep status fields. There are two ways to run a Saga. In choreography, there is no boss. Each service listens to events, does its part and publishes its own event. It is simple and loosely coupled, but when the flow grows, it is hard to follow, so use it for two to four steps. In orchestration, one orchestrator tells each service what to do and handles the failures. It is like the conductor of an orchestra. The whole flow is visible in one place and easy to debug, but the orchestrator is one more component to maintain. Use it for big and complex flows.

---

### 11. The outbox pattern

There is a problem called dual write. You need to save data in the database and also send an event to Kafka, but these two cannot be in one transaction. If the app crashes between them, the event is lost. If you do it the other way, the event goes out but the database save can fail. The outbox pattern fixes this. In the same database transaction, you save the business row and also an event row in an `outbox` table. Both commit, or both roll back. Then a separate process, called a relay, reads the outbox, sends the events to Kafka and marks them as sent. The relay can be a scheduler that polls the table, or a tool like Debezium that reads the database log. So an event is never lost. But after a crash the relay can send the same event again, which is at-least-once delivery, so the consumer must be idempotent. In Rendra, jobs run from a Redis queue, and a crash after the job is saved but before it reaches the queue can lose it. So an outbox table is an improvement I plan to add.

```java
orderRepo.save(order);                  // DB commit done
kafkaTemplate.send("orders", event);    // crash here, and the event never goes out
```

---

### 12. Duplicate messages and idempotent consumers

In a distributed system, duplicates will happen. The reasons are retries, at-least-once delivery, or a consumer crash before it saves its offset. There are three delivery levels. At-most-once means a message can be lost but is never repeated. At-least-once means it is never lost but can come twice, and this is the most common. Exactly-once is very hard across systems, and Kafka transactions give it only inside Kafka. So the usual answer is at-least-once with an idempotent consumer, which means the same message twice gives the same result as once. Give every message a unique ID, and save the processed IDs in a table with a unique constraint. If the ID is already there, skip the message. Do the business update and this insert in the same transaction. Where you can, make the operation itself idempotent. For example, "set the status to DISPATCHED" is idempotent, but "add one to the count" is not, so use an upsert instead. For REST, use an idempotency key, which is explained in `08-REST-API.md`. The Kafka producer setting `enable.idempotence` stops duplicates from producer retries, but you still need the check on the consumer side.

---

### 13. Eventual consistency and CAP

With strong consistency, everyone sees the same data right after a write. With eventual consistency, the data can be different for a short time, but in the end it becomes the same everywhere. When microservices share data through events, you get eventual consistency. For example, an order is saved, but the inventory service has not updated yet, and after a few moments it does. In the UI, you handle it by showing a status like "Processing". Strong consistency is still needed for things like account balances. The CAP theorem explains the choice. When the network breaks, which is called a partition, a distributed system must choose between consistency and availability. Consistency means you return an error rather than old data. Availability means you always answer, even if the data is a little old. A network partition will happen anyway, so the real choice is between C and A. Most microservices choose availability with eventual consistency.

---

### 14. Observability: tracing, logs and metrics

When one request passes through five services and an error comes, you must find where it happened. For this you need three things: traces, logs and metrics. Distributed tracing follows one request across many services. The whole request gets one trace ID, the same in all services. Each step gets its own span ID, and one trace is made of many spans. These IDs travel in HTTP headers, like the W3C `traceparent`, and in Kafka headers. In Spring Boot 3, you use Micrometer Tracing, which replaced Spring Cloud Sleuth. You add a bridge, like Brave or OpenTelemetry, an exporter for Zipkin, and Actuator. The trace ID is also added to the logs automatically. The setting `management.tracing.sampling.probability=1.0` traces every request, while the default is 0.1, which is 10 percent, and in production you keep it low. Create your HTTP clients from Spring's builder beans, like `RestClient.Builder` and `WebClient.Builder`, so the trace headers go along by themselves. Then Zipkin or Jaeger shows a timeline of how much time each service took. A correlation ID is the same idea made by hand. You make an ID at the gateway, pass it in a header like `X-Correlation-Id`, and put it in every log line.

Logs of each service sit on different machines, so you bring them to one place. The common choice is the ELK stack. Elasticsearch stores and searches the logs, Logstash collects and changes them, and Kibana is the UI. A small tool like Filebeat often sends the logs, and Grafana Loki is a lighter option. Write logs in JSON with the trace ID and the service name in every line, so you can search one trace ID in Kibana and see the whole request. Never log passwords or tokens. For monitoring, Spring Boot Actuator gives `/actuator/health` and `/actuator/metrics`, and by default only `health` is open over HTTP. You open more with `management.endpoints.web.exposure.include` and you must secure them. Micrometer collects the metrics, like JVM memory, request time and the database pool. With `micrometer-registry-prometheus` you get `/actuator/prometheus`. Prometheus scrapes these metrics regularly and stores them, and Grafana shows dashboards and sends alerts, like when the error rate goes above 5 percent. Watch the latency, traffic, errors and saturation, like CPU and memory. Kubernetes also uses `/actuator/health/liveness` and `/actuator/health/readiness` as health checks.

---

### 15. Deployment with Docker and Kubernetes

You build a Docker image for each service, which has the app, the JRE and the dependencies, so it runs the same everywhere. Kubernetes runs the containers. It keeps the right number of replicas, restarts crashed containers by itself, does rolling updates without downtime, and gives each service a stable name with load balancing. It also gives ConfigMaps, Secrets and autoscaling. Each service has its own CI/CD pipeline, so it can be deployed alone. For more detail, see `15-Docker-Kubernetes-Git-Linux.md`.

---

### 16. Moving from a monolith: the Strangler Fig pattern

A big rewrite of the whole app at once is very risky. So use the Strangler Fig pattern. The name comes from a plant that slowly grows around a tree and in the end replaces it. First, put a gateway or proxy in front of the monolith. Then pick one module with clear boundaries and low risk, like notifications. Build it as a new service with its own data. Make the gateway send the traffic of that feature to the new service, and then remove the old code from the monolith. Repeat this for the next module. The hardest part is usually splitting the shared data. An anti-corruption layer can help. It is a layer that translates the old model into the new one, so the old mess does not enter the new service. In Rendra, the modules already have clear boundaries, so if I ever need to, I can move them out one by one in this way.

---

### 17. Common problems

The network can fail and adds latency, so treat every call as something that can fail. Data consistency is hard, because there are no transactions across services, so you need Saga and the outbox. Debugging is hard, so you need tracing and central logs. There is a lot of ops work, like a pipeline, monitoring and config for every service. When one service changes its API, another one can break, so you need versioning and contract tests, with tools like Spring Cloud Contract or Pact. Services that are too small bring many extra network calls, and end-to-end testing is harder because many services must run together. A bad result is a distributed monolith. The services are split on paper, but they are so connected, for example with a shared database or long chains of sync calls, that you must deploy them together. You get all the problems of microservices and none of the benefits.

---

### 18. A real example: PLMS

PLMS is for about 30 Adani Cement plants, and it is a real distributed system. A central server on Azure has the data of all the plants, the only UI and the Kafka broker. Each plant has a local server that runs the hardware, keeps only its own data and has no UI. The local servers are not reachable from outside. So central sends data to them only through Kafka, and the plant code is the topic name, so each plant reads only its own topic. The local servers connect out to the Kafka server on central, so central never needs to call a local server directly. Going the other way, the local servers send stage updates to central with REST, because they need a confirmation, and they send data like the weighment slip with Kafka, because there is no need to wait. When the UI needs the real result from the hardware, we use the Kafka request-reply flow from section 4, with a correlation ID and a 10 second timeout. Every user is linked to a plant code, and every query on central is filtered by it. SAP also sends data to central. The services are Eureka clients, they talk with Feign, and there is an API gateway in front. Kafka suits this design. If the internet of a plant goes down for some time, the messages wait in the topic until the retention time, and when it comes back, the consumer reads from its last committed offset. The data becomes eventually consistent.

```
            [ Central server (Azure): data of all plants + the only UI + Kafka broker ]
                  |  Kafka (topic = plant code)        ^  REST: stage updates
                  v                                    |  Kafka: weighment slip
     [ Local Plant A ]   [ Local Plant B ]   ...   [ Local Plant 30 ]
      (no UI, runs hardware, only its own data)
```

---

### Quick revision

- Monolith is one deploy. Microservices are separate deploys with their own database. Modular monolith is one deploy with strict modules
- Small team or new product: modular monolith. Big team or different scaling: microservices
- REST (Feign) for an immediate answer. Kafka for loose coupling and eventual consistency
- Gateway is the single entry for routing, auth and rate limit. Eureka is the phone directory of services
- Config Server keeps config in Git, with `@RefreshScope`. LoadBalancer uses round robin and calls by name
- Circuit breaker goes CLOSED, OPEN, HALF_OPEN. Add timeout, retry, fallback, bulkhead and rate limiter
- Avoid 2PC because it blocks. Saga uses local transactions and compensating actions
- Outbox saves the event in the same transaction, and a relay sends it to Kafka
- At-least-once delivery needs an idempotent consumer (dedup by message ID)
- Tracing is Micrometer Tracing and Zipkin. Logs are ELK. Metrics are Actuator, Prometheus and Grafana
- To break a monolith, use the Strangler Fig pattern

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What are microservices?**
Microservices is a way to build an application as many small services. Each service does one business job, like bidding, users or notifications. Each has its own database, and it's deployed on its own.

The services talk to each other over the network. They use REST for immediate answers, or messaging like Kafka when they don't need to wait.

The main benefit is that teams can build, deploy and scale each service separately. In my projects, PLMS and LBMS are built with microservices.

**If they ask more:** The cost is more complexity. We have network failures, data consistency problems and a lot of operations work, like monitoring and many pipelines.

**⭐ Q2. What is the difference between a monolith and microservices?**
A monolith is one codebase and one deployable, usually with one database. It's simple to build, test and deploy. But the whole app has to scale and release together.

Microservices are many small services. Each is deployed separately and can scale separately. Different teams can work on their own services. A failure in one service doesn't have to stop all the others.

But microservices add network calls, data consistency problems and a lot of operational work. So I choose based on team size and need.

**If they ask more:** For a small team or a new product, I'd start with a monolith or a modular monolith. I'd move to microservices only when the pain is real.

**⭐ Q3. What is a modular monolith, and when would you choose it?**
It's one deployable application, but the code is split into strict modules. Each module owns its data and exposes a clear API. Other modules don't touch its internals.

Modules talk through method calls, so there's no network cost. It's like one kitchen with separate stations.

I'd choose it for a small team or a new product. In my AI app builder, Rendra, I'm the only developer. So I built a modular monolith with modules like identity, project and agent. Microservices would add too much overhead.

**If they ask more:** Because the boundaries are clear, I can split a module out as a separate service later, if I need to.

**⭐ Q4. When should you not use microservices?**
I'd avoid them when the team is small, the app is simple, or the business boundaries aren't clear yet. If we split in the wrong place, it's very costly to fix.

I'd also avoid them when the team isn't ready for the DevOps work. Microservices need monitoring, tracing, central logs and many pipelines.

In those cases, a monolith or a modular monolith is faster and safer. Microservices are not a goal. They're a tool for a problem like a big team or different scaling needs.

**If they ask more:** A bad result is a distributed monolith. The services are split, but they're so connected that we deploy them together.

**⭐ Q5. Why does each service have its own database? How do you get data from another service?**
If services share a database, one change in a table can break many services. And they all have to be deployed together. So the services become tightly coupled.

With a database per service, each service controls its own data. To get data from another service, I have two ways. I call its API, or I listen to its events and keep a small local copy.

The cost is that we can't join tables across services. Also the data becomes eventually consistent.

**If they ask more:** For a screen that needs data from many services, I call them from the gateway or one service, and combine the results. Or I keep a read copy that's updated by events.

**⭐ Q6. How do microservices communicate with each other?**
In two ways. Synchronous and asynchronous.

In synchronous communication, like REST or Feign, the caller waits for the answer. It's simple and gives an immediate result. But both services must be up at the same time.

In asynchronous communication, like Kafka, the sender puts a message on a topic and moves on. It decouples the services and handles traffic spikes. If the consumer is down, the message waits. But the data becomes eventually consistent, and debugging is harder.

**If they ask more:** A long chain of sync calls is risky. If one service is slow, the whole chain gets slow. So I keep chains short.

**⭐ Q7. When do you use REST and when do you use Kafka?**
My rule is simple. I use REST when I need an immediate confirmation. I use Kafka when I don't need to wait.

In PLMS, the plant servers send stage updates to the central server with REST. They need a confirmation that the update was saved. But data like the weighment slip goes through Kafka. Nobody needs to wait for it.

Also, central sends data to the plants only through Kafka. The plant servers aren't reachable from outside, so the plants connect out to Kafka.

**If they ask more:** Kafka also helps when a plant's internet goes down. The messages stay in the topic, and the plant reads them when it's back.

**⭐ Q8. How can you get a reply over Kafka?**
Kafka is send-and-forget by default. But sometimes I need an answer. I do it with a correlation ID.

The sender creates a unique ID. It stores a CompletableFuture in a ConcurrentHashMap with that ID, and sends the message. The receiver does the work and sends the reply with the same ID. The sender's consumer reads the reply, finds the future in the map and completes it.

I built this in PLMS with a 10 second timeout, so the UI gets the real result from the hardware. If no reply comes in time, the caller gets an error, and I remove the entry from the map.

**If they ask more:** Spring Kafka has `ReplyingKafkaTemplate`, which does the same pattern. My map is in memory, so it works with one instance. For many instances, each one needs its own reply topic.

**Q9. What would break in that request-reply design if you ran many instances?**
The map is in memory. So the reply could reach a different instance than the one that sent the request. Then that instance wouldn't find the future.

To fix it, each instance needs its own reply topic, or the waiting requests must be kept in a shared store. In PLMS, the central server runs as one instance, so the in-memory map works.

**⭐ Q10. What is an API gateway, and why do we need it?**
An API gateway is the single entry point for all clients. The client calls only the gateway. The gateway routes each request to the right service.

It also handles common work in one place, like JWT checks, rate limiting, CORS and logging. So I don't repeat this in every service. And clients don't need to know where each service lives.

In Spring, we use Spring Cloud Gateway. Our PLMS project has an API gateway service.

**If they ask more:** I don't put business logic in the gateway. If the gateway goes down, everything is down, so I run more than one instance of it.

**⭐ Q11. What is service discovery? How does Eureka work?**
In the cloud, service instances keep starting and stopping, and their IPs change. So we can't hard-code addresses. Service discovery is like a phone directory for services.

With Eureka, every service registers its name, IP and port with the Eureka server. It sends a heartbeat every 30 seconds. If the heartbeats stop, the instance is removed after some time.

Other services get the list from Eureka and call by name, like `bid-service`. In PLMS, all our services are Eureka clients.

**If they ask more:** The caller keeps a local copy of the registry, and Spring Cloud LoadBalancer picks one instance, round robin by default. So it works even if Eureka is down for a short time.

**Q12. Do we need Eureka on Kubernetes?**
Usually not. Kubernetes gives every Service a stable DNS name, and it does the load balancing itself. So services can call each other by the Kubernetes service name.

**Q13. What is Spring Cloud Config Server?**
It keeps the configuration of all services in one place, usually a Git repository. Each service fetches its config from the config server when it starts, based on its name and profile.

To change config without a restart, I put `@RefreshScope` on the beans and call `/actuator/refresh`. For many instances at once, I use Spring Cloud Bus.

**Q14. What is client-side load balancing?**
The caller itself gets the list of instances from the registry and picks one. It doesn't go through a separate load balancer.

Spring Cloud LoadBalancer does this, with round robin by default. I just add `@LoadBalanced` to a RestTemplate or WebClient builder, and I use the service name in the URL. Feign does it automatically.

**⭐ Q15. What is a circuit breaker? Explain its states.**
A circuit breaker stops calling a service that keeps failing. So we don't waste threads, and the failing service gets time to recover. It works like the MCB in a house.

It has three states. In the closed state, calls go through and failures are counted. When the failure rate crosses a limit, like 50 percent, it goes to open. In the open state, calls fail fast or use a fallback.

After a wait time, it goes to half-open and lets a few test calls through. If they work, it closes again. If not, it opens again.

**If they ask more:** In Spring, I use Resilience4j with `@CircuitBreaker(name = "...", fallbackMethod = "...")`. The old Hystrix is not maintained now.

**⭐ Q16. How do you handle the failure of a downstream service?**
I use many small protections together. First, a timeout on every call, so I never wait forever.

Then a few retries with backoff, only for temporary errors. A circuit breaker stops calls when the service keeps failing. A fallback gives a default or cached answer. A bulkhead makes sure one slow service can't use all my threads.

I do all this with Resilience4j in Spring. The goal is that one slow service doesn't bring down the whole system. That problem is called a cascading failure.

**If they ask more:** Retries should be only for idempotent calls. And I use exponential backoff, so I don't overload the service that's already in trouble.

**Q17. What is a fallback?**
It's the plan B when a call fails or the circuit is open. It can return cached data, a default value, or a friendly "try again later" message.

In Resilience4j, I give the fallback method name in the annotation. The fallback method has the same parameters, plus the exception.

**Q18. What are the best practices for retries?**
Retry only temporary errors, like timeouts or 503, not 4xx errors. Retry only idempotent operations.

Use exponential backoff, so the wait grows each time. Keep a small limit, like three attempts. Too many retries can overload a service that's already in trouble.

**Q19. What is the bulkhead pattern?**
It limits how many calls can go to one dependency at the same time. The name comes from ships. A ship has separate compartments, so one leak doesn't sink the whole ship.

In the same way, one slow service can't use up all our threads.

**Q20. What is a rate limiter?**
It allows only a fixed number of calls in a time window, like 100 per second. It protects our service from overload. It can also make sure we don't cross another API's limit.

Extra calls are rejected, usually with 429.

**⭐ Q21. How do you handle transactions across microservices?**
A normal `@Transactional` works only inside one database. In microservices, each service has its own database. So I can't use one transaction.

I avoid two-phase commit, and I use the Saga pattern. Each service does its own local transaction and then triggers the next step. If a step fails, the earlier steps are undone with compensating actions.

For example, an order is created, then payment is taken. If inventory fails, I refund the payment and cancel the order.

**If they ask more:** Because of this, data can look "pending" for a short time. So I keep status fields, like PENDING and CANCELLED. The data becomes eventually consistent.

**Q22. Why do we avoid two-phase commit in microservices?**
It's blocking. All the services hold locks while they wait for the coordinator. If the coordinator fails, they can get stuck.

It's also slow, and if one service is down, the whole transaction stops. And tools like Kafka and many NoSQL databases don't support it.

**⭐ Q23. What is the difference between choreography and orchestration in a Saga?**
Both are ways to run a Saga. They differ in who controls the flow.

In choreography, there's no central controller. Each service listens to events and does its part. Then it publishes its own event. It's simple for a few steps. But when the flow grows, it's hard to follow.

In orchestration, one orchestrator tells each service what to do, and it handles failures. The flow is clear in one place. But the orchestrator is one more component to maintain.

**If they ask more:** For two to four steps, I'd use choreography. For a big, complex flow, I'd use orchestration, because it's easier to debug.

**Q24. What is a compensating transaction?**
It's an action that undoes the effect of an earlier step in a Saga. It's not a database rollback, because that step is already committed.

It's a new business action, like refunding a payment or cancelling an order.

**⭐ Q25. What is the outbox pattern?**
It solves the dual write problem. I need to save data in the database and send an event to Kafka. But these two can't be in one transaction. If the app crashes between them, the event is lost.

With the outbox pattern, I save the business data and an event row in an outbox table, in the same database transaction. Both commit, or both roll back. Then a separate process reads the outbox, sends the events to Kafka and marks them as sent.

So an event is never lost. But it can be sent twice, so consumers must be idempotent. In Rendra, an outbox table is a planned improvement, so a crash can't lose a created job.

**If they ask more:** The separate process can be a scheduler that polls the table. Or it can be a tool like Debezium that reads the database log.

**⭐ Q26. How do you handle duplicate messages?**
Duplicates will happen in a distributed system. The reasons are retries, or a consumer crash before it saves its offset. So I make the consumer idempotent. It means the same message twice gives the same result as once.

Every message has a unique ID. I save the processed IDs in a table with a unique constraint. I do it in the same transaction as the business update. If the ID is already there, I skip the message.

Where possible, I also make the operation itself idempotent. For example, I set a status instead of adding one to a count.

**If they ask more:** The Kafka producer setting `enable.idempotence` stops duplicates from producer retries. But I still need the check on the consumer side.

**Q27. What are at-most-once, at-least-once and exactly-once delivery?**
At-most-once means a message can be lost but is never repeated. At-least-once means it's never lost but can come twice. This is the most common one.

Exactly-once is very hard to get across systems. That's why we use at-least-once with idempotent consumers.

**⭐ Q28. What is eventual consistency?**
It means the data in different services can be different for a short time. But in the end, it becomes the same everywhere.

It's normal when services share data through events. For example, an order is saved, but the inventory service hasn't updated yet. After a few moments, it does.

In the UI, we handle it by showing a status like "Processing". The opposite is strong consistency, where everyone sees the same data immediately. That's needed for things like account balances.

**If they ask more:** The CAP theorem explains the choice. During a network partition, a system must choose consistency or availability. Most microservices choose availability.

**Q29. What is the CAP theorem?**
It says that during a network partition, a distributed system has to choose between consistency and availability. Consistency means returning an error rather than old data. Availability means always answering, even if the data is a little old.

Most microservices choose availability with eventual consistency. But things like account balances need consistency.

**⭐ Q30. What is distributed tracing, and how do you do it in Spring Boot 3?**
Distributed tracing follows one request across many services. Every request gets a trace ID that stays the same in all services. Each step gets its own span ID. One trace is made of many spans.

In Spring Boot 3, I use Micrometer Tracing. It replaced Spring Cloud Sleuth. I add a bridge, like Brave or OpenTelemetry, and an exporter for Zipkin.

The trace ID is also added to the logs. So I can search all logs for one request, and see which service was slow.

**If they ask more:** The trace headers go to the next service automatically, if I create my HTTP clients from Spring's builder beans. A sampling setting controls how many requests are traced.

**⭐ Q31. How do you do centralized logging?**
Every service runs on different machines, so the logs are everywhere. I send all the logs to one place, like the ELK stack.

Elasticsearch stores and searches the logs. Logstash collects and processes them. Kibana shows them in a UI. Often, a small tool like Filebeat sends the logs.

I write logs in JSON, with the trace ID and service name in every line. Then I can search one trace ID in Kibana and see the whole request across services. I never log passwords or tokens.

**If they ask more:** Grafana Loki is another option. It's lighter than ELK.

**⭐ Q32. How do you monitor microservices?**
I use Spring Boot Actuator for health and metrics. Micrometer collects the metrics, and I expose them at `/actuator/prometheus`.

Prometheus scrapes these metrics regularly and stores them. Grafana shows dashboards and sends alerts. For example, an alert when the error rate goes above 5 percent.

I watch latency, traffic, errors and saturation, like CPU and memory. Kubernetes also uses the Actuator liveness and readiness endpoints as health checks.

**If they ask more:** I expose only the needed Actuator endpoints, and I secure them. By default, only `health` is exposed over HTTP.

**Q33. How do you deploy microservices?**
I build a Docker image for each service, so it runs the same everywhere. Kubernetes runs the containers. It keeps the right number of replicas, restarts crashed ones, does rolling updates without downtime, and gives each service a stable name.

Each service has its own CI/CD pipeline, so it can be deployed independently.

**⭐ Q34. How would you migrate a monolith to microservices?**
I'd use the Strangler Fig pattern, and not a big rewrite. A big rewrite is very risky. The name comes from a plant that slowly grows around a tree and replaces it.

First, I put a gateway in front of the monolith. I pick one module with clear boundaries and low risk, like notifications. I build it as a new service with its own data. Then the gateway sends that feature's traffic to the new service, and I remove the old code.

I repeat this one module at a time. Splitting the shared data is usually the hardest part.

**If they ask more:** I can use an anti-corruption layer. It translates the old model into the new one, so the old mess doesn't enter the new service.

**Q35. What is a distributed monolith?**
It's when services are split on paper but still tightly connected. For example, they share a database, or they have long chains of sync calls. So they must be deployed together.

You get all the problems of microservices and none of the benefits.

**⭐ Q36. What challenges do microservices bring?**
The first is the network. Calls can fail and add latency. So I treat every call as something that can fail.

Data consistency is hard, because there are no transactions across services. I need Saga and outbox. Debugging needs tracing and central logs. There's also a lot of ops work, like many pipelines and monitoring.

And when one service changes its API, others can break. So we need versioning and contract tests.

**If they ask more:** Testing is also harder, because end-to-end tests need many services running. That's why I keep services not too small.

**⭐ Q37. Explain the architecture of your project.**
PLMS is for about 30 Adani Cement plants. A central server on Azure has all the plants' data and the only UI. Each plant has a local server that runs the hardware and keeps only its own data. It has no UI.

Local servers aren't reachable from outside. So central sends data to them only through Kafka, and the plant code is the topic name. The local servers connect out to the Kafka server on central.

Local servers send stage updates to central with REST, because they need a confirmation. They send data like the weighment slip with Kafka. The services are Spring Boot microservices with Eureka, Feign and an API gateway.

**If they ask more:** Every user is linked to a plant code, and every query on central is filtered by it. For hardware commands, I built a Kafka request-reply flow with a correlation ID and a 10 second timeout, so the UI gets the real result.
