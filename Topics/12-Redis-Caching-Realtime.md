# 12 — Redis, Caching and Real-time

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What is Redis and why is it so fast

Redis is an in-memory key-value data store. This means the data lives in RAM, so a read or a write usually takes less than one millisecond. People use it as a cache, a lock service, a queue, a counter and a message broker. It is fast for a few reasons. There is no disk wait, because the data is in memory. Commands run one by one on a single main thread, so there is no locking and no cost of switching between threads. One thread can handle thousands of connections at the same time, using something called I/O multiplexing. And the data structures are simple and well tuned. The big benefit of the single thread is that every single command is atomic, which means no other command can come in the middle of it. For example, nobody can slip in between the steps of `INCR`. If you need many commands to be atomic together, you use a Lua script with `EVAL`, or `MULTI` and `EXEC`. Since Redis 6, you can turn on extra threads for network I/O, but the commands still run on one thread. The risk is that one slow command blocks everyone, so in production you use `SCAN` and not `KEYS *`. A single thread is enough for most apps, because most of the time is spent on the network and not on the command. To scale more, you use many Redis nodes in a cluster.

---

### 2. Data types

Redis is not only for plain text. A String holds a simple value like text, a number or JSON, and you use `SET`, `GET` and `INCR` on it, for a cache, a counter or a lock. A Hash holds field and value pairs inside one key, with `HSET` and `HGET`, and it is good for an object like a user profile. A List is an ordered list where you can push and pop from both sides, with `LPUSH` and `BRPOP`, and it works as a simple queue. A Set holds unique values without any order, with `SADD` and `SISMEMBER`. A Sorted Set holds unique values, each with a score, and keeps them sorted by the score, with `ZADD`, `ZREVRANGE` and `ZREVRANK`. A Stream is an append-only log with consumer groups, with `XADD`, `XREADGROUP` and `XACK`, and it is a durable event queue. For a queue, the producer does `LPUSH` and the worker does `BRPOP`, and `BRPOP` waits until an item arrives if the list is empty. For a leaderboard, you add a player with `ZADD board 500 "ravi"`, then `ZREVRANGE board 0 9` gives the top 10 and `ZREVRANK board "ravi"` gives his rank, and both are very fast. Pub/sub is not a data type but a messaging feature. A publisher sends a message with `PUBLISH channel msg`, and every subscriber connected at that moment gets it. The message is not stored, so a subscriber that was offline misses it. Streams are different, because they store the messages and support consumer groups and acknowledgements, so a consumer can read them later. In Rendra, I use strings for the OAuth state and the cancel flags, and a list for the job queue.

---

### 3. TTL and expiry

You can put an expiry on any key, and when the time is over, Redis deletes the key by itself. You can set it together with the value, or later on an existing key. The `TTL` command shows how many seconds are left. It gives -1 if the key has no expiry and -2 if the key does not exist. One thing to remember is that a new `SET` on the key removes the old TTL, but `INCR` does not touch it. In Rendra, I store the Google OAuth `state` in Redis with a 180 second TTL, so if the login is not finished in that time, the state expires by itself.

```
SET otp:9876 4521 EX 300     # gone after 300 seconds
EXPIRE session:abc 1800      # expiry on an existing key
TTL session:abc              # seconds left
```

---

### 4. Persistence: RDB and AOF

Redis keeps data in RAM, so what happens when it restarts? It gives you two ways to save the data. RDB takes a snapshot of all the data every some time. The file is small and loads fast on restart, but you lose all the writes after the last snapshot. AOF, which means append-only file, writes every write command into a file. With `appendfsync everysec`, you lose at most about one second of data, but the file is bigger and the restart is slower, because Redis has to replay the commands. Redis rewrites the AOF file in the background so it does not grow forever. In production, many teams turn on both. If Redis is only a cache, you may not need persistence at all, because the data can come again from the database.

---

### 5. Where Redis is used

Redis has many uses. You can use it as a cache and as a session store, for example with Spring Session, so many app instances see the same session. You can also use it for rate limiting, for a distributed lock, for a leaderboard with a sorted set, for a queue with a list or a stream, for pub/sub, and for temporary data like an OTP, an OAuth state or a flag. The important ones are explained in the next sections. In Rendra, Redis is used in many places. It is the job queue, and it keeps project leases, which are locks with an expiry. It also keeps cancel flags, does rate limiting, stores the OAuth state, and sends events to WebSocket clients with pub/sub. In an earlier version, the queue was on Kafka. But I also needed locks with expiry, cancel flags and rate limits, and Redis gives all of these. At my scale, Kafka was extra setup, so I moved the queue to Redis and kept the setup simple.

---

### 6. Caching patterns

A cache keeps data that is asked again and again in a fast place, so the database gets less load and the response is faster. The most common way is cache-aside, which is also called lazy loading, and here the application manages the cache itself. On a read, the app checks the cache first. If the data is there, it is a hit and the app returns it. If not, it is a miss, so the app reads from the database, puts the result in the cache with a TTL and returns it. On a write, the app updates the database and then deletes the key from the cache, so the next read loads the fresh value. The first read after a miss is slow, which is why it is called lazy. There are two other patterns. In write-through, every write goes to the cache and the database together. The cache is always fresh, but every write is a little slower. In write-behind, which is also called write-back, the write goes only to the cache, and the database is updated later in batches. It is very fast, but the data can be lost if the cache crashes.

```
Read:  check cache -> hit: return
                   -> miss: read DB -> put in cache (with TTL) -> return
Write: update DB -> DELETE the key from cache
```

---

### 7. TTL, eviction, invalidation and consistency

Every cache entry should have a TTL. If old data stays by mistake, it goes away after the TTL, so the TTL is your safety net. Eviction is about what to remove when the memory is full. In Redis, the `maxmemory-policy` setting decides this. The default is `noeviction`, which just gives an error on new writes. For a cache, `allkeys-lru` is a common choice. LRU means least recently used, so the key that was not used for the longest time goes first. There is also `allkeys-lfu`, which removes the least frequently used key, and the `volatile` policies, which remove only the keys that have a TTL. Invalidation means removing the old value from the cache when the data changes. When the data changes, you should delete the cache key, not update it. If two updates happen at the same time, they can write to the cache in the wrong order and leave an old value there. If you delete, the next read loads the fresh value from the database. A cache and a database can still be different for a short time, and perfect consistency is not possible with a cache. So you decide how old the data is allowed to be. You update the database first and then delete the cache key, and you always keep a TTL. For data that must always be fresh, like a payment balance, you do not cache it, or you use a very short TTL.

---

### 8. Cache problems: stampede and penetration

A cache stampede happens when a very popular key expires. Thousands of requests miss the cache at the same moment and hit the database together, and the database can slow down or even go down. To prevent it, you use a lock, so only one request rebuilds the value and the others wait a little and read from the cache. You also add a random jitter to the TTL, like 600 seconds plus a random 0 to 60 seconds, so many keys do not expire together. Another way is to refresh hot keys in the background before they expire. A cache penetration is different. Here, somebody keeps asking for keys that do not exist in the database at all, like `id=-1`, or an attacker sends random IDs. Every request misses the cache and goes to the database. To fix it, you cache the "not found" result with a short TTL, you validate the input, or you use a Bloom filter, which can quickly tell you that a key surely does not exist.

---

### 9. Spring Cache

Spring has a caching feature where you only add annotations, and Spring manages the cache for you. Under it, the cache can be Redis, Caffeine or anything else. You add `@EnableCaching` on a config class. `@Cacheable` is for reads. If the value is in the cache, the method does not run at all. If not, the method runs and the result is stored. `@CachePut` is for updates. The method always runs, and its result is written to the cache. `@CacheEvict` removes entries, and with `allEntries = true` it clears the whole cache. The cache key comes from a SpEL expression like `#id` or `#user.email`, and if you do not give one, Spring builds it from the method parameters. With Redis, you add `spring-boot-starter-data-redis` and `spring-boot-starter-cache`, and Spring Boot creates a `RedisCacheManager` for you. You set the TTL with the property `spring.cache.redis.time-to-live=10m`, or with `RedisCacheConfiguration.defaultCacheConfig().entryTtl(Duration.ofMinutes(10))`. You can also give each cache its own TTL through `RedisCacheManager.builder().withCacheConfiguration(...)`. A JSON serializer is a good choice for the values, so the data stays readable in Redis. There is one trap. Spring caching works through a proxy, so if you call the method from inside the same class, the proxy is skipped and the cache does not work. The same problem happens with `@Transactional`, and the fix is to move the method to another bean. For direct Redis work, you use `RedisTemplate` or `StringRedisTemplate`.

```java
@EnableCaching                                    // on a config class

@Cacheable(value = "products", key = "#id", unless = "#result == null")
public Product getProduct(Long id) { ... }        // if found in cache, the method does not run

@CachePut(value = "products", key = "#product.id")
public Product update(Product product) { ... }    // always runs, result goes to cache

@CacheEvict(value = "products", key = "#id")
public void delete(Long id) { ... }
```

---

### 10. Distributed lock

The Java `synchronized` keyword works only inside one JVM. If you have many servers and you want a job to run in only one place, you need a distributed lock, and Redis can give you one. To take the lock, you use one command, `SET lock:project:42 <unique-owner-id> NX PX 30000`. The `NX` part means set the key only if it does not exist, so only one worker gets the lock and the others fail. The `PX 30000` part sets a 30 second expiry, so if the worker crashes, the lock is freed after that time and not stuck forever. The unique value, like a UUID or a worker ID, tells you who owns the lock. Because this is one command, it is atomic. You should never do `SETNX` and then a separate `EXPIRE`, because if a crash happens in between, the lock stays forever without an expiry. To release the lock, you must delete it only if it is still yours. Think about this case. Your work ran long, your lock expired, and another worker took it. If you now call a plain `DEL`, you remove his lock. So you must check the owner and then delete, and these are two steps. A Lua script runs atomically in Redis, so no other command can come in between.

```lua
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
end
return 0
```

The work can also take longer than the TTL, and then the lock expires and two workers may run the same work. To avoid this, the owner renews the lock from time to time with a heartbeat. The renew is also a Lua script that says, if the value is still mine, then call `PEXPIRE`. Redisson is a Java client for Redis that gives ready-made locks, like `redisson.getLock("x").lock()`. Its lock has a watchdog that keeps renewing the lock while you hold it, so you do not write the Lua scripts yourself. In Rendra, the lease on a project uses `SET NX` with a TTL, and a Lua script renews the lease only if this worker is still the owner. A heartbeat keeps the lease alive, and if a worker crashes, a recovery job puts its stuck runs back in the queue.

---

### 11. Rate limiting with Redis

Rate limiting stops abuse, protects the server, gives everyone a fair chance and controls cost. The simplest way is a fixed window, for example a maximum of 100 requests per minute for one user. You increase a counter in Redis with `INCR`. When the count is 1, you set an expiry of 60 seconds with `EXPIRE`. If the count goes over 100, you return HTTP 429, which means Too Many Requests. Because the counter is in Redis, all app instances share the same limit. When the window ends, the key expires and the count starts again.

```
count = INCR rate:user42
if count == 1:  EXPIRE rate:user42 60
if count > 100: reject (HTTP 429)
```

There is a problem here. `INCR` and `EXPIRE` are two separate commands, so together they are not atomic. If the app crashes after `INCR` and before `EXPIRE`, the key has no expiry. Then the counter never resets, and the user can be blocked forever. The fix is to do both in one Lua script. Or you can create the key first with `SET rate:user42 0 EX 60 NX`, which sets the key and the TTL together, and then use `INCR`. The same problem comes with a lock if you do `SETNX` and `EXPIRE` separately, so `SET` with `NX` and `PX` is better. Another question is what to do when Redis itself is down. Fail open means you allow all the requests. The users are not affected, but the limit is gone and abuse is possible. Fail closed means you block the requests. It is safer, especially for expensive work like LLM calls. The fixed window also allows a burst at the edge of two windows, so for a smoother limit you use a sliding window or a token bucket, which are explained in the System Design notes. In Rendra, the rate limiter has two gaps that I will fix. The increment and the expiry should be atomic, and the limiter should fail closed.

---

### 12. Redis vs Memcached

Memcached is a simple cache. It is multi-threaded, so it can use many CPU cores well, but it stores only strings. It has no persistence, no replication, no pub/sub, no Lua scripts and no transactions. Redis has many data types, like string, hash, list, set, sorted set and stream. It also has persistence with RDB and AOF, built-in replication, pub/sub, Lua scripts and transactions. Its commands run on one thread. So Memcached is only a cache, while Redis can also be a lock service, a queue, a rate limiter and more. For most apps, the Redis features matter more than the extra threads, and that is why I prefer Redis.

---

### 13. Local cache (Caffeine) vs distributed cache (Redis)

A local cache, like Caffeine, lives inside the memory of the app's JVM. It is the fastest, because there is no network call. But every instance has its own copy, so they can show different data, and invalidation is hard, because you must tell every instance. A distributed cache like Redis is a separate server. It is a bit slower because of the network call, but all instances see the same data, and you delete a key in only one place. So you use Caffeine for small data that rarely changes, like config or dropdown lists. You use Redis for shared data, like sessions and locks. Sometimes you use both together, in this order: local cache first, then Redis, then the database.

---

### 14. Real-time: polling, long polling, WebSocket and SSE

The problem is this. Something changed on the server, so how does the browser come to know? With short polling, the client calls the API every few seconds and asks if there is anything new. Most of the calls are wasted, and they put extra load on the server. With long polling, the client sends a request, and the server holds the response until there is new data or a timeout. As soon as the client gets the response, it sends a new request. In Spring, you can use `DeferredResult` for it. A WebSocket starts with one HTTP handshake and then uses one TCP connection where both sides can send messages at any time, and this is called full duplex. The server can push data whenever it wants. SSE, which means Server-Sent Events, is a one-way stream from the server to the client over normal HTTP. The browser's `EventSource` reconnects by itself, and in Spring you use `SseEmitter`. So the latency of polling is as big as the interval, while WebSocket and SSE are very fast, and they put less load on the server. For WebSocket and long polling, you write the reconnect code yourself, but SSE has it built in. You use WebSockets for chat and live dashboards, where both sides talk. You use SSE when only the server sends data, like notifications, a live feed or streaming AI text, because it is simpler. Long polling is mostly for old setups. A WebSocket starts as a normal HTTP `GET /ws` request with the `Upgrade: websocket` header. The server replies with `101 Switching Protocols`, and after that the same TCP connection becomes a WebSocket. This is why the load balancer and the proxies must allow the WebSocket upgrade, or the connection fails. In PLMS, the dashboards in the central UI used to call the API every few seconds, even when nothing had changed. I moved them to WebSockets, so now the server pushes an update only when the stage of a vehicle changes, and the backend load went down by about 30 percent.

---

### 15. WebSockets in Spring

In Spring, there are two ways to use WebSockets. The first is a raw `WebSocketHandler`. It is low level, so you manage the message format, the sessions and the routing yourself. You turn it on with `@EnableWebSocket`, and in a `WebSocketConfigurer` you call `registry.addHandler(new MyHandler(), "/ws")`, where `MyHandler` extends `TextWebSocketHandler`. You track the sessions yourself, for example in a `Map<userId, WebSocketSession>`, and you send with `session.sendMessage(...)`. The second way is STOMP, which is a small messaging protocol that runs on top of WebSocket. Spring gives you topics, subscriptions and routing. You use `@EnableWebSocketMessageBroker`. The client subscribes to a topic like `/topic/dashboard`, and a message sent to that topic reaches all its subscribers. The annotation `@MessageMapping("/chat")` handles the messages that a client sends to `/app/chat`. From any service, you can push a message with `SimpMessagingTemplate`. Its `convertAndSend` sends to a topic, so every subscriber gets it, and `convertAndSendToUser` sends to one specific user, which is useful for private updates. If you need a simple custom protocol, use the raw handler. If you have many topics and many users, like in chat, use STOMP.

```java
@Configuration @EnableWebSocketMessageBroker
public class StompConfig implements WebSocketMessageBrokerConfigurer {
  public void registerStompEndpoints(StompEndpointRegistry r) { r.addEndpoint("/ws"); }
  public void configureMessageBroker(MessageBrokerRegistry r) {
    r.enableSimpleBroker("/topic");                // server -> client
    r.setApplicationDestinationPrefixes("/app");   // client -> server, @MessageMapping
  }
}

messagingTemplate.convertAndSend("/topic/dashboard", update);
```

---

### 16. WebSocket authentication

You should check the token at the handshake, before the connection is created. If the token is wrong, the connection never starts. This is better than checking on every message later. There is a small problem. The browser's WebSocket API does not allow custom headers like `Authorization`. So the JWT usually comes in a query parameter, like `/ws?token=...`, or in a cookie. With STOMP, it can also come in the headers of the `CONNECT` frame. On the server, a `HandshakeInterceptor` or Spring Security verifies the JWT. If it is wrong, the connection is rejected. If it is right, you keep the user ID in the session attributes. A token in the query parameter can show up in the logs, so you use a short-lived token. In Rendra, the JWT of a WebSocket connection is checked at the handshake.

---

### 17. Scaling WebSockets across many servers

A WebSocket connection is tied to one specific server. User A is connected to server 1, but the event happened on server 2, and server 2 does not have the connection of A. The solution is a fan-out with Redis pub/sub. Every server subscribes to a Redis channel. When an event happens anywhere, it is published to Redis, and every server pushes it to those of its own connected clients who need it. Another option is the external broker relay of STOMP, with RabbitMQ or ActiveMQ. Remember that Redis pub/sub does not store messages, so a client that was disconnected misses the events. After it reconnects, the client should load the latest state again from an API. The load balancer must also allow the WebSocket upgrade. In Rendra, events are fanned out to all the WebSocket clients with Redis pub/sub.

```
Event on server 2 -> PUBLISH events
                         │
         ┌───────────────┼───────────────┐
     Server 1        Server 2        Server 3    (all SUBSCRIBEd)
         │               │               │
   push to its      push to its     push to its clients
     clients          clients
```

---

### 18. Heartbeat and reconnect with backoff

Proxies and load balancers close idle connections, for example Nginx does it after 60 seconds by default. Also, a connection can die silently, like when the Wi-Fi drops, and neither side knows it. So each side sends a small ping every few seconds, which is called a heartbeat. If there is no reply, the connection is treated as dead. When a connection breaks, the client should not retry again and again at once. It should wait longer each time, 1 second, then 2, then 4, then 8, up to a maximum. This is called exponential backoff. You also add a small random jitter, so after a server restart thousands of clients do not all come back at the same second. When the connection works again, the delay starts from the beginning, and the client loads the latest state because it may have missed some events. In Rendra, the React client waits from 1 second up to 30 seconds before it reconnects, and it sends a ping every 25 seconds.

---

### Quick revision

- Redis is in-memory, commands run on a single thread, and every command is atomic
- Types: string, hash, list, set, sorted set, stream. Pub/sub does not store messages
- RDB is a snapshot, AOF is a log of every write. In production, many teams use both
- Cache-aside: on a miss read the DB and fill the cache. On a write, update the DB and delete the cache key
- Put a TTL on every cache entry. For eviction, use `allkeys-lru`
- Stampede is a hot key expiring, so use a lock and jitter. Penetration is missing keys, so cache the null or use a Bloom filter
- `@Cacheable` skips the method, `@CachePut` always runs, `@CacheEvict` removes. They do not work on self-invocation
- Lock is `SET key uniqueValue NX PX`, and release and renew use Lua with an owner check
- `INCR` and `EXPIRE` are not atomic, so use Lua. For expensive work, fail closed
- Polling wastes calls, WebSocket is two-way, SSE is server to client only
- Check the WebSocket auth at the handshake. Scale with Redis pub/sub fan-out
- Heartbeat, exponential backoff with jitter, and reload the latest state after reconnect

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is Redis, and why is it so fast?**
Redis is an in-memory key-value data store. The data lives in RAM, so a read or write usually takes less than a millisecond.

It's fast for a few reasons. There's no disk wait. Commands run one by one on a single thread, so there's no locking. One thread can handle many connections. And its data structures are simple and optimized.

We use it as a cache, and also for locks, queues, counters and messaging.

**If they ask more:** Because commands run one by one, every single command is atomic. For many commands together, I use a Lua script.

**⭐ Q2. Redis is single-threaded. Isn't that slow?**
No. Each command is very fast, so one thread can handle a huge number of them. There's no locking and no thread switching. It also makes every single command atomic.

Since Redis 6, extra threads can handle network I/O. But commands still run on one thread.

The risk is that one slow command blocks everyone. For example, KEYS on a big data set. So we use SCAN instead.

**If they ask more:** Most of the time is spent on the network, not on the command. So one thread is enough for most apps. To scale more, we use many Redis nodes in a cluster.

**⭐ Q3. What data types does Redis support?**
Strings for simple values and counters. Hashes for objects, like a user profile. Lists for simple queues. Sets for unique values. Sorted sets for rankings. And streams for durable event logs.

Redis also has pub/sub for messaging, but it's a feature, not a data type.

For example, I'd use a sorted set for a leaderboard, and a string with INCR for a counter.

**If they ask more:** In my project, I use strings for OAuth state and cancel flags, and a list for the job queue.

**Q4. How do you set an expiry on a key?**
With SET key value EX seconds, or with EXPIRE on an existing key. The TTL command shows how many seconds are left. When the time is over, Redis deletes the key automatically.

One thing to remember is that a new SET on the key removes the old TTL. In my project, I store the Google OAuth state with a 180 second TTL.

**⭐ Q5. How does Redis persist data? What is RDB vs AOF?**
RDB takes a snapshot of all the data every some time. The file is small and loads fast on restart. But we can lose the writes after the last snapshot.

AOF logs every write command to a file. With fsync every second, we lose at most about one second of data. But the file is bigger, and the restart is slower.

In production, many teams turn on both. If Redis is only a cache, we may not need persistence at all.

**If they ask more:** AOF gets rewritten in the background, so the file doesn't grow forever.

**⭐ Q6. Where have you used Redis?**
In my AI app builder project, Rendra, I used Redis in many places. It's the job queue, and it keeps project leases, which are locks with expiry. It also keeps cancel flags and does rate limiting.

I also store the Google OAuth state with a TTL. And I use pub/sub to send events to WebSocket clients.

**If they ask more:** I picked Redis because one tool gave me the queue, the locks and the rate limits. That kept the setup simple.

**Q7. Why did you move your queue from Kafka to Redis?**
In an earlier version, the queue was on Kafka. But I also needed locks with expiry, cancel flags and rate limits. Redis does all of these.

At my scale, Kafka was extra setup. So keeping everything in Redis was simpler.

**⭐ Q8. What is the cache-aside pattern?**
The application manages the cache itself. On a read, it checks the cache first. On a hit, it returns the data. On a miss, it reads from the database, puts the result in the cache with a TTL, and returns it.

On a write, it updates the database and then deletes the cache key. The next read loads the fresh value.

It's the most common caching pattern, because it's simple.

**If they ask more:** The first read after a miss is slow, because it goes to the database. That's why it's also called lazy loading.

**Q9. What is the difference between write-through and write-behind?**
In write-through, every write goes to the cache and the database together. So the cache is always fresh, but writes are slower.

In write-behind, writes go only to the cache, and the database is updated later in batches. It's very fast, but the data can be lost if the cache crashes.

**⭐ Q10. How do you keep the cache and the database consistent?**
I update the database first, and then delete the cache key instead of updating it. If two updates write to the cache at the same time, they can leave an old value there. Deleting is safer, because the next read loads the fresh value.

Every entry also has a TTL, so old data goes away after some time. That's my safety net.

For data that must always be fresh, like a payment balance, I don't cache it, or I use a very short TTL.

**If they ask more:** The cache and the database can still be different for a short time. Perfect consistency is not possible with a cache. So we decide how old the data is allowed to be.

**⭐ Q11. What is cache eviction, and what is LRU?**
Eviction means removing keys when the memory is full. In Redis, the `maxmemory-policy` setting decides which keys to remove.

LRU means least recently used. The key that hasn't been used for the longest time goes first. For a cache, allkeys-lru is a common choice. The default is noeviction, which just returns an error on new writes.

**If they ask more:** There's also LFU, which removes the least frequently used key. And volatile policies remove only keys that have a TTL.

**⭐ Q12. What is a cache stampede, and how do you prevent it?**
It happens when a very popular key expires. Then thousands of requests miss the cache at the same time and hit the database together. The database can slow down or even go down.

To prevent it, I let only one request rebuild the value using a lock. The others wait a little and read from the cache. I also add a random jitter to TTLs, so keys don't expire together.

**If they ask more:** Another way is to refresh hot keys in the background before they expire.

**Q13. What is cache penetration?**
It's when requests ask for keys that don't exist in the database at all. So every request misses the cache and goes to the database.

The fix is to cache the "not found" result with a short TTL. I can also validate the input, or use a Bloom filter that quickly says a key doesn't exist.

**⭐ Q14. How do you use caching in Spring Boot?**
I add `@EnableCaching` and put annotations on service methods. `@Cacheable` returns the cached value if it exists. Otherwise it runs the method and stores the result.

`@CachePut` always runs the method and updates the cache. `@CacheEvict` removes entries. With the Redis starter, Spring Boot creates a RedisCacheManager for me.

```java
@Cacheable(value = "products", key = "#id")
public Product getProduct(Long id) { ... }
```

**If they ask more:** The cache key comes from a SpEL expression like `#id`. If I don't give one, Spring builds it from the method parameters.

**Q15. What is the difference between @Cacheable and @CachePut?**
With `@Cacheable`, if the value is in the cache, the method doesn't run at all. With `@CachePut`, the method always runs, and its result is written to the cache.

So `@Cacheable` is for reads, and `@CachePut` is for updates.

**Q16. How do you set a TTL in Spring Cache with Redis?**
I use the `spring.cache.redis.time-to-live` property. Or I create a RedisCacheConfiguration with `entryTtl` and pass it to the RedisCacheManager. We can also give each cache its own TTL.

**Q17. Why doesn't @Cacheable work when I call the method from the same class?**
Because Spring caching works through a proxy. A call from inside the same class doesn't go through the proxy, so the cache is skipped.

The same problem happens with `@Transactional`. The fix is to move the method to another bean.

**⭐ Q18. How do you build a distributed lock with Redis?**
I use one command: `SET key uniqueValue NX PX 30000`. NX means the key is set only if it doesn't exist. So only one worker gets the lock.

PX sets an expiry. If the worker crashes, the lock is freed after that time. The unique value tells us who owns the lock.

Because it's one command, it's atomic. I never do SETNX and then EXPIRE separately.

**If they ask more:** To release the lock safely, I use a Lua script that deletes the key only if the value is mine. Otherwise I could delete another worker's lock.

**⭐ Q19. Why do you release or renew the lock with a Lua script?**
Because I must only release or extend my own lock. If my work ran long, my lock may have expired, and another worker may own it now. A plain DEL would remove his lock.

So I must check the owner and then delete or extend. These are two steps. A Lua script runs both of them atomically, so no other command can come in between.

In my project, a Lua script renews the project lease only if the worker still owns it.

**If they ask more:** The same idea is used for renew. The script says: if the value is mine, then call PEXPIRE.

**Q20. What happens if the work takes longer than the lock's TTL?**
The lock expires, and another worker can take it. Then two workers might run the same work together.

To avoid this, the owner keeps renewing the lock with a heartbeat while it works. In my project, a heartbeat keeps the lease alive. If a worker crashes, a recovery job puts its stuck runs back in the queue.

**Q21. What is Redisson?**
Redisson is a Java client for Redis. It gives ready-made distributed objects, like locks. Its lock has a watchdog that keeps renewing the lock while we hold it. So we don't have to write the Lua scripts ourselves.

**⭐ Q22. How do you implement rate limiting with Redis?**
For a fixed window, I increase a counter for the user with INCR. When the count is 1, I set an expiry with EXPIRE, like 60 seconds. If the count goes over the limit, I return HTTP 429.

Because the counter is in Redis, all app instances share the same limit. After the window ends, the key expires and the count starts again.

**If they ask more:** A fixed window allows a burst at the edge of two windows. For a smoother limit, I use a sliding window or a token bucket.

**⭐ Q23. What is the problem with INCR followed by EXPIRE?**
They are two separate commands, so together they are not atomic. If the app crashes after INCR but before EXPIRE, the key has no expiry. Then the counter never resets, and the user can be blocked forever.

The fix is a Lua script that does both. Or I create the key first with `SET key 0 EX 60 NX` and then use INCR.

In my project, making this atomic is one of the gaps I want to fix.

**If they ask more:** The same problem comes with a lock if I do SETNX and EXPIRE separately. That's why SET with NX and PX is better.

**Q24. Should a rate limiter fail open or fail closed?**
Fail open means that if Redis is down, all requests are allowed. Users are not affected, but the limit is gone. Fail closed means the requests are blocked. It's safer, especially for expensive work like LLM calls.

In my project, the limiter should fail closed, and that's another gap I want to fix.

**Q25. How would you build a leaderboard?**
I'd use a sorted set. ZADD adds a member with its score, and Redis keeps them sorted by score. ZREVRANGE gives the top N, and ZREVRANK gives one player's rank. Both are very fast.

**Q26. How can Redis be used as a queue?**
A simple way is a list. Producers add jobs with LPUSH, and workers take them with BRPOP. BRPOP waits until a job is available.

If we need stored messages, acknowledgements and consumer groups, Redis Streams are better. In Rendra, I use Redis for the job queue.

**Q27. What is Redis pub/sub, and how is it different from Streams?**
With pub/sub, a publisher sends a message to a channel. Every subscriber connected at that moment gets it. Messages are not stored, so an offline subscriber misses them.

Streams store messages. They support consumer groups and acknowledgements, so a consumer can read them later.

**⭐ Q28. What is the difference between Redis and Memcached?**
Memcached is a simple multi-threaded cache for string values only. Redis has many data types, persistence, replication, pub/sub, Lua scripts and transactions.

So Memcached is only a cache. Redis can also be a lock service, a queue, a rate limiter and more. That's why I prefer Redis.

**If they ask more:** Memcached uses many threads, so it can use many CPU cores well. But Redis features matter more for most apps.

**Q29. When would you use a local cache like Caffeine instead of Redis?**
A local cache lives inside the app's JVM, so it's the fastest. There's no network call. But every instance has its own copy, and keeping them in sync is hard.

I'd use Caffeine for small data that rarely changes, like config. I'd use Redis for shared data like sessions and locks. Sometimes we use both: local first, then Redis, then the database.

**⭐ Q30. What is the difference between polling, long polling, WebSockets and SSE?**
With short polling, the client asks the server every few seconds. Most calls are wasted. With long polling, the server holds the request until there is new data, and then the client asks again.

A WebSocket is one long connection where both sides can send messages at any time. SSE is a one-way stream from server to client over normal HTTP, and the browser reconnects automatically.

I'd use WebSockets for chat and live dashboards, and SSE for notifications.

**If they ask more:** In my project, I moved dashboards from polling to WebSockets. Now the server pushes only when something changes, and the backend load went down by about 30 percent.

**⭐ Q31. How does a WebSocket connection start?**
It starts as a normal HTTP request with the `Upgrade: websocket` header. This is called the handshake. The server replies with `101 Switching Protocols`.

After that, the same TCP connection is used for two-way messages. No new HTTP request is needed for each message.

The handshake is also the right place for security. In my AI project, Rendra, I check the JWT during the handshake, so only logged-in users can open a connection.

**If they ask more:** That's why the load balancer and proxies must allow the WebSocket upgrade. Otherwise the connection fails.

**⭐ Q32. Why did you replace polling with WebSockets in your project?**
Earlier, every dashboard screen in PLMS called the API every few seconds, even when nothing had changed. That was a lot of wasted load on the backend.

I switched to WebSockets. Now the server pushes an update only when a vehicle's stage changes. The screens show the change right away, and it reduced the backend load by about 30 percent.

**If they ask more:** If a client reconnects, it should load the latest state once, because it may have missed some updates.

**Q33. When would you choose SSE over WebSockets?**
When only the server needs to send data, like notifications, a live feed or streaming AI text. SSE is simpler and works over normal HTTP. The browser also reconnects automatically.

If the client also sends messages often, like in chat, I'd use WebSockets.

**⭐ Q34. How do you implement WebSockets in Spring Boot?**
There are two ways. With a raw WebSocketHandler, I register the handler using `@EnableWebSocket`. Then I manage sessions and message formats myself.

With STOMP, I use `@EnableWebSocketMessageBroker`. Clients subscribe to topics like `/topic/dashboard`. From any service, I send messages with SimpMessagingTemplate.

STOMP is better when there are many topics or users. The raw handler is better for a simple custom protocol.

**If they ask more:** With `convertAndSendToUser`, I can send a message to only one user. That's useful for private updates.

**Q35. What is SimpMessagingTemplate?**
It's a Spring class for sending STOMP messages from anywhere in the code. `convertAndSend` sends to a topic, so every subscriber gets it. `convertAndSendToUser` sends to one specific user.

**⭐ Q36. How do you authenticate a WebSocket connection?**
I check the token at the handshake, before the connection is created. If the token is wrong, the connection never starts. This is better than checking on every message.

Browsers don't allow custom headers on WebSockets. So the JWT usually comes in a query parameter or a cookie. With STOMP, it can also come in the CONNECT headers. A HandshakeInterceptor or Spring Security verifies it.

In my project, the JWT is checked at the handshake.

**If they ask more:** A token in the query parameter can show up in logs. So I use a short-lived token.

**⭐ Q37. How do you scale WebSockets across many servers?**
A WebSocket connection is tied to one server. So an event on server 2 can't directly reach a user connected to server 1.

To fix this, every server subscribes to a Redis pub/sub channel. An event is published to Redis, and every server pushes it to its own connected clients.

In my project, I use Redis pub/sub this way to fan out events to WebSocket clients.

**If they ask more:** Redis pub/sub doesn't store messages. So a client that was disconnected misses events. After it reconnects, it loads the latest state from an API.

**Q38. Why do we need heartbeats on WebSockets?**
Proxies and load balancers close idle connections, for example Nginx after 60 seconds by default. A connection can also die silently, like when Wi-Fi drops.

A small ping every few seconds keeps the connection alive and helps us find dead ones. In my project, the client sends a ping every 25 seconds.

**Q39. How should a client reconnect after the connection drops?**
With exponential backoff. The client waits 1 second, then 2, then 4, and so on up to a maximum. I add some random jitter, so all clients don't reconnect at the same moment.

After reconnecting, the client should load the latest state, because it may have missed events. In my project, the React client backs off from 1 second up to 30 seconds.
