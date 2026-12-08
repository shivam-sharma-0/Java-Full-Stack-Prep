# 11 — Kafka

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What is Kafka and why do we use it

Kafka is a distributed event streaming platform. In simple words, it is a very fast and safe message register. A producer, which is the program that sends data, writes a message into Kafka. Kafka saves it on disk. A consumer, which is the program that reads data, picks it up later at its own speed. Think of a post box. The sender drops the letter and goes away, and he does not wait to see if the reader is at home. This gives you a few big benefits. The producer does not know who reads the message, so you can add a new consumer without touching the producer's code. The producer does not wait for the consumer, so the work is asynchronous. If traffic suddenly goes up or a consumer is down, the messages just wait safely in Kafka. You can add more consumers to share the work, using something called partitions, which we will see soon. And Kafka does not delete a message after it is read, so you can read old messages again, and this is called replay. Because many different apps can read the same data, Kafka is more than a simple queue. It is a log of events. In PLMS, there is a two-way real-time sync between the central server on Azure and the local servers of about 30 plants, and everything from central to local goes only through Kafka.

---

### 2. Broker, cluster, topic, partition and offset

A broker is one Kafka server. It stores the messages and gives them to producers and consumers. A cluster is a group of brokers working together, so if one broker fails, the others keep the system running. Messages are kept in a topic, which is a category of messages, like a table in a database. For example, you can have a topic called `orders` and another called `payments`. A topic is split into smaller parts called partitions. Each partition is an append-only log, which means a new message is always added at the end and old messages are never changed. Partitions are spread across different brokers, so the load is shared and many consumers can read at the same time. Every message in a partition gets a number called an offset, which starts from 0 and keeps going up. The offset is the position of the message in that partition. It is unique only inside one partition, so offset 2 in partition 0 and offset 2 in partition 1 are two different messages. A consumer remembers the offset up to which it has read, so it knows where to continue.

```
Topic "orders"
 Partition 0: [0][1][2][3][4]  <- new message goes here
 Partition 1: [0][1][2]
 Partition 2: [0][1][2][3]
```

---

### 3. Replication: leader, follower and ISR

A broker can crash, and you do not want to lose data. So Kafka keeps copies of every partition on different brokers. The number of copies is called the replication factor, and in production it is usually 3. One copy is the leader, and producers and consumers talk to the leader. The other copies are followers, and they keep copying data from the leader. The followers that are fully caught up with the leader are called the in-sync replicas, or ISR, and the leader is also counted in it. If a follower falls too far behind, Kafka removes it from the ISR. When the broker with the leader fails, one follower from the ISR becomes the new leader. Because it is in the ISR, it has all the committed data. So no data is lost and the system keeps working. With a replication factor of 3, you can lose 2 brokers and the data is still safe.

---

### 4. The producer: keys, acks, retries and batching

First, how does the producer choose a partition? If the message has a key, for example the `orderId`, Kafka takes a hash of the key and picks a partition from it. So the same key always goes to the same partition, as long as the number of partitions does not change. If there is no key, Kafka spreads the messages over the partitions. Next, the setting called `acks` decides when the producer thinks the message is saved. With `acks=0`, the producer does not wait at all. It is the fastest, but the message can be lost. With `acks=1`, it waits only for the leader. If the leader fails right at that moment, the message can be lost. With `acks=all`, it waits for all the in-sync replicas. This is the safest, but a little slower, and in Kafka 3 it is the default. For important data, you use `acks=all` together with `min.insync.replicas=2`. This setting is the minimum number of in-sync replicas that must have the message, and if fewer are available, the broker rejects the write. A common safe setup is replication factor 3, `min.insync.replicas` 2 and `acks=all`. With this, one broker can fail and you still do not lose data.

When a network error happens, the producer retries by itself. But maybe the first message was already saved and only the acknowledgement was lost, so the retry creates a duplicate. The idempotent producer fixes this. You turn it on with `enable.idempotence=true`, and in Kafka 3 it is on by default. The broker gives the producer an ID, and the producer puts a sequence number on every message. If the same sequence comes again, the broker ignores it. This protects you only from duplicates caused by the producer's own retries. Duplicates on the consumer side are a different problem, and we will see that later. Finally, the producer does not send each message alone. It groups the messages for one partition into a batch. The setting `batch.size` is the maximum size of a batch, and `linger.ms` is how long the producer waits to fill it, like a bus that waits a little for more passengers. Bigger batches mean fewer network calls and more throughput, but a little more delay. Compression, like `lz4` or `zstd`, also works well on batches.

---

### 5. Consumer, consumer group and rebalancing

A consumer pulls data from Kafka by itself. It runs a loop. It calls `poll()` to get a batch of records, processes them, commits the offset and then polls again. Consumers that share the same `groupId` form a consumer group, and they share the work. The partitions of the topic are divided among the consumers of the group. Each partition is given to only one consumer of that group, so one message is processed once by the group, and the order inside the partition stays the same. One consumer can read many partitions, but one partition is never read by two consumers of the same group. So if you have more consumers than partitions, the extra consumers sit idle. This means the number of partitions is the limit for parallel work. For example, with 4 partitions, at most 4 consumers of a group are active. The idle ones are not wasted fully, because if an active one crashes, an idle one takes its partitions. A different group gets all the messages again, separately, like one newspaper going to two different houses. So a billing group and an analytics group can both read the same topic, and each gets every message.

```
Topic: 4 partitions, group "billing" has 2 consumers
 Consumer A <- P0, P1
 Consumer B <- P2, P3
Group "analytics" is separate, so it also gets all messages of P0 to P3
```

When a consumer joins, leaves or crashes, or when partitions are added, Kafka gives out the partitions again among the consumers. This is called rebalancing, and consumption pauses for a short time during it. A consumer keeps sending heartbeats to show it is alive. If the heartbeats stop, or if too much time passes between two `poll()` calls, which is `max.poll.interval.ms` and is 5 minutes by default, Kafka thinks the consumer is dead and rebalances. So you should not keep the work of one poll too long. If the work inside the loop is very slow, make it smaller or raise the timeout.

---

### 6. Offset commit and auto.offset.reset

The consumer tells Kafka "I have read up to here". This is called an offset commit. Kafka stores it in an internal topic named `__consumer_offsets`, separately for each consumer group. So after a restart, the consumer continues from its last committed offset and does not start from zero. With auto commit, which is `enable.auto.commit=true`, the consumer commits every few seconds on its own. It is easy, but it has a risk. If the commit happens and then the processing fails, the message is lost. If the app crashes after processing but before the next commit, the message comes again. With manual commit, you commit only after the processing is done, so you have full control. Spring Kafka keeps auto commit off by default, and it commits after your listener has processed the records. If you want even more control, you use `AckMode.MANUAL` and call `acknowledge()` yourself. A different setting, `auto.offset.reset`, decides where a group starts when it has no committed offset at all, like a new group. The value `latest` is the default, and it reads only the new messages that come after now. The value `earliest` reads from the oldest message still in Kafka. If a committed offset already exists, this setting is not used. In PLMS, when a local server is down, Kafka keeps its messages, and when the server comes back, its consumer continues from the last committed offset, which also protects us during our night deployments.

---

### 7. Ordering

Kafka keeps the order only inside one partition. Across the whole topic, there is no order guarantee, because different partitions are read separately. So if the order of some messages matters, give them the same key. Then they all go to the same partition, and one consumer reads them in the same order. For example, if you use the order ID as the key, the events created, paid and shipped of one order all go to the same partition and are read in that order. One warning: if you add partitions later, the partition for a key can change. So plan the number of partitions in the beginning. In PLMS, one improvement I would make is to use the loader ID as the key for bag count updates, so the updates of one loader always stay in order.

---

### 8. Delivery guarantees and the idempotent consumer

There are three kinds of delivery. In at-most-once, you commit first and then process. A message can be lost, but it is never repeated. In at-least-once, you process first and then commit. Nothing is lost, but a duplicate can happen, for example if the app crashes after processing and before the commit. In exactly-once, the effect of each message happens only one time. Kafka does this with the idempotent producer and Kafka transactions, and the consumer must use `isolation.level=read_committed`. But it fully works only when you read from Kafka and write back to Kafka. If your consumer updates a database or sends an email, that work is outside the Kafka transaction. So most real systems use at-least-once, and they make the consumer idempotent. Idempotent means that processing the same message twice has the same effect as processing it once. To do this, every message carries a unique ID, like an event ID or a correlation ID. Before processing, you check if this ID was already handled, using a unique constraint in a database table or a key in Redis. You can also choose operations that are safe to repeat. Setting a status to DONE is safe, but adding 1 to a count is not. This is simpler than exactly-once and works with any outside system. In PLMS, I would add this on the local server using the correlation ID, so the same command never runs the hardware twice.

---

### 9. Retention

Kafka does not delete a message after it is read. A message stays until the retention limit is reached. The setting `retention.ms` is the time to keep it, and the default is 7 days. The setting `retention.bytes` is the maximum size of a partition. After the limit, old messages are deleted, whether anyone read them or not. This is the reason replay is possible. But it also means that if a consumer is down for longer than the retention time, it loses those messages.

---

### 10. Retry topic and dead letter topic

Sometimes a consumer fails to process a message, because the database is down or the data is bad. First, you retry a few times with a small delay, because many errors are temporary, like a network problem. If it still fails, you send the message to a separate retry topic, which tries again after some time. This way the main consumer is not blocked and the other messages keep moving. If it fails again after all the retries, the message goes to a dead letter topic, or DLT. From there, you get an alert, you fix the problem and you replay the message. This also protects you from a poison message, which is a message that can never be processed, like a broken JSON. Without a DLT, the consumer would fail on it again and again, and the partition would be stuck.

---

### 11. Consumer lag

Consumer lag is the latest offset of a partition minus the committed offset of the group. It tells you how many messages are still waiting to be read. If the lag is small and stable, everything is fine. If it keeps growing, the consumer is slow or down. You can check it with the `kafka-consumer-groups.sh --describe --group <name>` tool, or with Prometheus and Grafana, and you set an alert for it. To reduce lag, you add more consumers, up to the number of partitions, or you make the processing faster, for example by batching database writes. In PLMS, every plant has its own topic, so I would like to monitor the lag of each plant's consumer and add alerts, so we know at once if any of the 30 plants falls behind.

---

### 12. Kafka vs RabbitMQ

Kafka is a distributed log. The messages stay after they are read, the consumers pull them, and you can replay them by moving the offset back. It handles a very high volume, and its routing is simple, just a topic and a key. RabbitMQ is a traditional queue. It pushes messages to the consumers and removes them after the ack, so normally you cannot replay. Its throughput is good but lower than Kafka. Its routing is flexible, with exchanges like direct, topic and fanout. So you pick Kafka for event streaming, high volume, replay, and many consumers reading the same data. You pick RabbitMQ for task queues, complex routing and per-message acknowledgements. The big difference to remember is replay.

---

### 13. Spring Kafka

To use Kafka in Spring Boot, you add the `spring-kafka` dependency and set the bootstrap servers and the serializers in `application.yml`. Spring Boot does the rest of the setup. To send a message, you call the `send` method of `KafkaTemplate` with a topic, a key and a value. In Spring Kafka 3, it returns a `CompletableFuture`, so you can check if it succeeded or failed. To receive messages, you put `@KafkaListener` on a method. The `groupId` tells Kafka which consumer group the listener belongs to, so all instances with the same group ID share the partitions, and each message is processed once by the group. With `concurrency = "3"`, one app starts 3 consumer threads, but it cannot be more than the number of partitions.

```java
kafkaTemplate.send("orders", order.getId(), order);   // topic, key, value

@KafkaListener(topics = "Trip", groupId = "InterfaceGroup")
public void onTrip(String message) { ... }
```

When the listener throws an exception, the `DefaultErrorHandler` handles it. It retries the record with a back-off, like `FixedBackOff` or `ExponentialBackOff`. When the retries are over, it calls a recoverer. With `DeadLetterPublishingRecoverer`, the failed record goes to a topic named `<topic>.DLT`. You can mark some exceptions, like bad data, as not retryable, so they go straight to the DLT. If you want separate retry topics, there is `@RetryableTopic`. In PLMS, one service consumes the `Trip` topic in exactly this way, with `@KafkaListener(topics = "Trip", groupId = "InterfaceGroup")`.

---

### 14. KRaft and ZooKeeper

In the past, Kafka kept its cluster information, like which broker is alive and who leads which partition, in a separate system called ZooKeeper. So you had to run two systems. With KRaft, which stands for Kafka Raft, Kafka manages this information by itself. Some nodes work as controllers, and they agree with each other using the Raft protocol. It is simpler to run, the failover is faster and it supports more partitions. KRaft is ready for production since Kafka 3.3, and Kafka 4.0 removed ZooKeeper completely.

---

### 15. JSON and Avro

Kafka only sees bytes. A serializer on the producer side turns an object into bytes, and a deserializer on the consumer side turns the bytes back into an object. JSON is a text format, so it is easy to read. But it is bigger, because every message carries the field names, and it has no fixed schema, so a field change can break the consumers. Avro is a compact binary format. Its schema is kept in a Schema Registry, which also checks that a schema change is safe. For small projects, JSON is fine, and Spring has `JsonSerializer` and `JsonDeserializer` for it. When many teams share the same topics, Avro with a Schema Registry is safer.

---

### 16. Request-reply over Kafka

Kafka is normally fire and forget. But sometimes the caller needs an answer. In PLMS, an operator gives a command to the hardware from the central UI, and the API must return the real result from the hardware. The problem is that from central to local, only Kafka can be used. So I built a request-reply flow using a correlation ID. The central server creates a unique correlation ID and a `CompletableFuture`. It puts them in a `ConcurrentHashMap`, with the ID as the key. Then it sends the command to the topic of that plant. The local server consumes the command and sends it to the hardware. Then it produces the result back on a reply topic with the same ID. The central server consumes the reply, finds the future by the ID and completes it. So the API gets the real result and returns it.

```
Central (API)                          Kafka                 Local server (plant)
1. correlationId = unique ID
2. map.put(id, CompletableFuture)
3. produce command (with id) ──► plant topic ──────────► 4. consume
                                                          5. send to hardware
6. consume reply ◄──────────────── reply topic ◄─────── produce result (same id)
7. take future from map, complete(result)
8. API returns the real result (or times out at 10 s)
```

There are a few things the interviewer may ask. The timeout is 10 seconds, and a reply usually takes 5 to 7 seconds. Most of that time is the network trip between Azure and the plant, plus the hardware's own work. If no reply comes, we remove the future from the map, or the map would keep growing and cause a memory leak. We use a `ConcurrentHashMap` because many API threads add futures and the Kafka listener thread removes them at the same time, and a normal `HashMap` is not safe for that. The central server is a single instance today, so an in-memory map works. If there were many instances, the reply could reach an instance that does not have the future. The fix is to give each instance its own reply topic and send that topic name with the request. Spring's `ReplyingKafkaTemplate` gives the same idea built in. It adds the correlation ID and the reply topic in the headers, and its `sendAndReceive()` returns a future with a timeout, while the other side replies with `@KafkaListener` and `@SendTo`. Another way is to keep the pending requests in Redis, but the reply topic per instance is simpler. For improvements, I would add idempotency on the local side using the correlation ID, so the same command never runs the hardware twice.

---

### 17. The full Kafka picture in PLMS

Central is on Azure. It has the data of all plants and the only UI, and the Kafka bootstrap server also runs there. Each plant has a local server with no UI, and it keeps only its own plant's data. The hardware, like the RFID reader, weighbridge, bag counter and printer, is connected to the local server. The local servers cannot be reached from outside the plant network, so central cannot call them with REST. But every local server connects out to the bootstrap server on central, and outgoing connections are allowed. That is why central sends everything to the plants through Kafka. The topic name is the plant code, so each local server subscribes only to its own plant's topic and gets only its own data. It also isolates the plants, because if one plant is very busy, the others are not affected. In the other direction, central is reachable, so the rule is simple. If the local server needs an immediate confirmation, like a vehicle stage update, it uses REST. If it does not need to wait, like a weighment slip, it uses Kafka. Bag counts are sent in batches, not one by one, because 30 plants with many loaders would create thousands of messages. In manual mode, the operator gives the bag counter command from the central UI, and it goes through Kafka to the local server and then to the hardware. In auto mode, it starts as soon as the RFID is read at Packing In.

```
          Central server (Azure): all plants' data + the only UI
          Kafka bootstrap server also runs here
                  ▲                              │
  REST: stage     │                              │ Kafka: topic = plant code
  update          │  Kafka: weighment slip,      ▼
                  │  bag count batches
          Local server (each plant, no UI, only its own plant's data)
                                  │
          RFID reader, weighbridge, bag counter, MRP/bag printer
```

---

### Quick revision

- Topic is split into partitions, each partition is an append-only log, and every message has an offset
- Replication factor 3, you talk to the leader, ISR means up-to-date copies
- Same key goes to the same partition, and order is guaranteed only inside a partition
- acks: 0 is fast but unsafe, 1 is the leader, all is the safest. Kafka 3 default is all plus idempotence
- In a group, one partition goes to one consumer, so partitions are the limit for parallel work
- Rebalance happens when a consumer joins, leaves, crashes or is too slow in poll
- Process first, then commit is at-least-once, so make the consumer idempotent
- `auto.offset.reset` is used only when there is no committed offset
- A message is not deleted after reading, it stays until retention (default 7 days)
- When a message fails: retry, then retry topic, then DLT
- Lag is the latest offset minus the committed offset
- KRaft is Kafka without ZooKeeper, and Kafka 4.0 removed ZooKeeper
- Request-reply is a correlation ID, a future in a map and a timeout

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is Kafka, and why do we use it?**
Kafka is a distributed event streaming platform. Producers write messages to topics. Kafka stores them on disk, and consumers read them at their own speed.

The producer doesn't wait for the consumer, so the two sides are independent. If traffic suddenly goes up, or a consumer is down, the messages just wait safely in Kafka. We can add more consumers by using partitions. And Kafka doesn't delete a message after it's read, so we can replay old messages.

It's like a post box. The sender drops the letter and leaves. He doesn't wait for the reader.

**If they ask more:** Kafka is not just a queue, it's a log. Many consumer groups can read the same data, each at its own pace. That's why it's good for event streaming.

**⭐ Q2. How did you use Kafka in your project?**
In PLMS, we have a central server on Azure and a local server in each of about 30 plants. The local servers can't be reached from outside the plant network. But they all connect out to the Kafka server on central.

So central sends everything to a plant through Kafka, on a topic named after the plant code. Each local server listens only to its own plant's topic. Local servers also send weighment slips and bag count batches back to central through Kafka.

I also built a request-reply flow on top of Kafka, so the API can return the real hardware result.

**If they ask more:** If a local server is down, Kafka keeps its messages. When it comes back, it continues from its last committed offset. So nothing is missed, even during our night deployments.

**Q3. What are a broker and a cluster?**
A broker is one Kafka server. It stores messages and serves them to producers and consumers. A cluster is a group of brokers working together.

If one broker fails, the other brokers keep the system running. That's why we always run more than one broker in production.

**⭐ Q4. What are topics and partitions?**
A topic is a category of messages, like a table in a database. For example, `orders` or `payments`. A topic is split into partitions.

Each partition is an ordered, append-only log. New messages always go to the end. Partitions are spread across brokers, so the load is shared and many consumers can read in parallel.

For example, an `orders` topic with 3 partitions can be read by 3 consumers at the same time.

**If they ask more:** Order is guaranteed only inside one partition, not across the whole topic. And more partitions means more parallelism.

**⭐ Q5. What is an offset?**
An offset is the position number of a message inside a partition. It starts at 0 and keeps increasing. Offset 2 in partition 0 and offset 2 in partition 1 are two different messages.

A consumer commits its offset to tell Kafka how far it has read. Kafka stores this in an internal topic called `__consumer_offsets`. So after a restart, the consumer continues from the last committed offset.

That's how a consumer never starts from zero after a crash. It also lets us replay by moving the offset back.

**If they ask more:** The offset is unique only inside one partition. And the committed offset is saved per consumer group.

**⭐ Q6. What are the replication factor, leader and follower?**
The replication factor is how many copies of each partition Kafka keeps. In production it's usually 3. The copies are kept on different brokers.

One copy is the leader. Producers and consumers talk to the leader. The other copies are followers. They keep copying data from the leader.

If the leader's broker fails, an in-sync follower becomes the new leader. So no data is lost and the system keeps working. With a factor of 3, we can lose 2 brokers and the data is still safe.

**If they ask more:** The in-sync followers are called the ISR. Only a replica from the ISR can become the new leader.

**Q7. What is ISR?**
ISR means in-sync replicas. These are the replicas that are fully caught up with the leader, and the leader itself is also counted. If a follower falls too far behind, Kafka removes it from the ISR.

When the leader fails, the new leader is chosen from the ISR. So the new leader always has all the committed data.

**⭐ Q8. How does the producer decide which partition a message goes to?**
If the message has a key, Kafka takes a hash of the key and picks a partition from it. So the same key always goes to the same partition. This holds as long as the number of partitions doesn't change.

If there is no key, Kafka spreads the messages across the partitions.

For example, if I use the order ID as the key, all events of one order go to the same partition. That's how we keep their order.

**If they ask more:** If we add partitions later, the same key may go to a different partition. So we should plan the partition count in the beginning.

**⭐ Q9. What does acks mean in the producer?**
It decides when the producer treats a message as saved. With acks=0, the producer doesn't wait at all, so messages can be lost. With acks=1, it waits only for the leader. If the leader fails right then, the message can be lost.

With acks=all, it waits for all the in-sync replicas. This is the safest, but a little slower. In Kafka 3, acks=all is the default.

For important data, I use acks=all.

**If they ask more:** I use it together with min.insync.replicas=2. Then a write is rejected if fewer than 2 replicas are in sync.

**Q10. What is min.insync.replicas?**
It's the minimum number of in-sync replicas that must have the message when acks=all is used. If fewer replicas are in sync, the broker rejects the write.

A common safe setup is replication factor 3, min.insync.replicas 2 and acks=all. With this, one broker can fail and we still don't lose data.

**⭐ Q11. What is an idempotent producer?**
When a producer retries after a network error, the first message may already be saved. Only the acknowledgement was lost. So the retry can create a duplicate.

With idempotence on, the broker gives the producer an ID, and each message gets a sequence number. If the same sequence comes again, the broker ignores it. So there are no duplicates from producer retries.

It's on by default in Kafka 3.

**If they ask more:** It protects only against duplicates from the producer's own retries. For duplicates on the consumer side, I still need an idempotent consumer.

**Q12. How does producer batching work?**
The producer doesn't send each message separately. It groups the messages for the same partition into a batch. `batch.size` is the maximum size of a batch. `linger.ms` is how long the producer waits to fill it.

Bigger batches mean fewer network calls and higher throughput. But there's a little more latency. Compression, like lz4, also works well on batches.

**⭐ Q13. What is a consumer group?**
Consumers with the same group ID form a group and share the work. Each partition is given to only one consumer in the group. So one message is processed once by the group.

A different group gets all the messages again, separately. For example, a billing group and an analytics group can both read the same topic. Each one gets every message.

That's how we scale reading and also let many apps use the same data.

**If they ask more:** One consumer can read many partitions. But one partition is never read by two consumers of the same group.

**⭐ Q14. What happens if a group has more consumers than partitions?**
The extra consumers sit idle. One partition can be read by only one consumer in a group. So the extra ones have nothing to read.

This means the number of partitions is the limit for parallel consumers. For example, with 4 partitions, we can use at most 4 active consumers in a group.

To scale further, we need to add more partitions.

**If they ask more:** The idle consumers are not wasted completely. If an active consumer crashes, an idle one takes over its partitions.

**⭐ Q15. What is rebalancing?**
Rebalancing means Kafka gives out the partitions again among the consumers of a group. It happens when a consumer joins, leaves or crashes. It also happens when partitions are added.

A consumer is also treated as dead if it stops sending heartbeats. Or if it takes longer than `max.poll.interval.ms` between two polls. The default is 5 minutes.

During a rebalance, consumption pauses for a short time. So I don't keep the work of one poll too long.

**If they ask more:** If a consumer does very slow work inside the poll loop, Kafka thinks it's dead and rebalances. I fix that by making the work smaller or by raising the timeout.

**⭐ Q16. What is the difference between auto commit and manual commit?**
With auto commit, the consumer commits offsets every few seconds on its own. It's easy. But a message can be lost if processing fails after the commit. Or it can come again if the app crashes before the next commit.

With manual commit, I commit only after processing is done. So I have full control. This gives at-least-once delivery.

Spring Kafka turns auto commit off by default. It commits after the listener has processed the records.

**If they ask more:** If I want full control in Spring, I use AckMode.MANUAL and call `acknowledge()` myself.

**Q17. What is auto.offset.reset?**
It decides where a consumer group starts when it has no committed offset yet, like a new group. `latest` is the default. It reads only new messages that come after now.

`earliest` reads from the oldest message still in Kafka. If a committed offset already exists, this setting is not used.

**⭐ Q18. How does Kafka guarantee message ordering?**
Kafka keeps order only inside one partition, not across the whole topic. So if the order of some messages matters, I give them the same key.

For example, I use the order ID as the key. Then created, paid and shipped events of one order go to the same partition. One consumer reads them in the same order.

**If they ask more:** In my project, I'd use the loader ID as the key for bag count updates. Then one loader's updates always stay in order.

**⭐ Q19. Explain at-most-once, at-least-once and exactly-once.**
At-most-once means we commit first and then process. So a message can be lost, but it's never repeated. At-least-once means we process first and then commit. So nothing is lost, but a duplicate can happen.

Exactly-once uses the idempotent producer and Kafka transactions. It fully works when we read from Kafka and write back to Kafka. If the consumer updates a database or sends an email, that work is outside the Kafka transaction.

So most systems use at-least-once with an idempotent consumer.

**If they ask more:** For exactly-once, the consumer must also use `isolation.level=read_committed`. But I prefer the idempotent consumer, because it's simpler and works with any outside system.

**⭐ Q20. How do you handle duplicate messages?**
I make the consumer idempotent. That means processing a message twice has the same effect as once. Every message carries a unique ID. Before processing, I check if that ID was already handled.

For this check, I use a unique constraint in the database or a key in Redis. I also prefer operations that are safe to repeat. For example, setting a status to DONE is safe, but adding 1 to a count is not.

In my project, I'd add this on the local server using the correlation ID, so the same command never runs the hardware twice.

**If they ask more:** Duplicates can come from a producer retry or from a consumer that crashed before commit. At-least-once delivery means duplicates are normal, so the consumer must handle them.

**Q21. Is a message deleted after it is consumed?**
No. Kafka keeps messages until the retention time or size limit is reached, whether anyone read them or not. The default retention is 7 days.

That's why we can replay messages. But it also means a consumer that is down longer than the retention time loses those messages.

**⭐ Q22. How do you handle a message that keeps failing?**
First I retry a few times with a small delay, because many errors are temporary, like a network problem. If it still fails, I send it to a retry topic, so the main consumer isn't blocked.

If it fails again, it goes to a dead letter topic. From there, we get an alert, fix the problem and replay the message.

This also protects us from poison messages. A poison message is one that can never be processed, like a bad JSON. Without a dead letter topic, it would block the partition.

**If they ask more:** In Spring Kafka, I use DefaultErrorHandler with a back-off and a DeadLetterPublishingRecoverer. For separate retry topics, there is `@RetryableTopic`.

**Q23. What is DefaultErrorHandler in Spring Kafka?**
It's Spring Kafka's default error handler for listeners. When the listener throws an exception, it retries the record with a back-off, like FixedBackOff or ExponentialBackOff.

When the retries are over, it calls a recoverer. With DeadLetterPublishingRecoverer, the record goes to a topic named topic.DLT. We can mark some exceptions as not retryable, so they go straight to the DLT.

**⭐ Q24. What is consumer lag, and how do you monitor it?**
Consumer lag is the latest offset in a partition minus the group's committed offset. It tells us how many messages are still waiting to be read.

If lag is small and stable, everything is fine. If it keeps growing, the consumer is slow or down.

We can check it with the kafka-consumer-groups tool, or with Prometheus and Grafana, and set an alert. In my project, I'd like to add lag alerts for each of the 30 plants.

**If they ask more:** To reduce lag, I add more consumers, up to the number of partitions. I can also make the processing faster, for example by batching database writes.

**⭐ Q25. What is the difference between Kafka and RabbitMQ?**
Kafka is a distributed log. Messages stay after they are read, consumers pull them, and we can replay them. It handles very high volume.

RabbitMQ is a traditional queue. It pushes messages to consumers and deletes them after the ack. It has flexible routing with exchanges, like direct, topic and fanout.

I'd pick Kafka for event streaming, high volume, and many consumers reading the same data. I'd pick RabbitMQ for task queues with complex routing.

**If they ask more:** Replay is the big difference. In Kafka, I can move the offset back and read again. In RabbitMQ, a message is normally gone after the ack.

**⭐ Q26. How do you produce and consume messages in Spring Boot?**
I add the `spring-kafka` dependency. Then I set the bootstrap servers and serializers in `application.yml`. Spring Boot does the rest of the setup.

To send, I call KafkaTemplate's send method with a topic, key and value. In Spring Kafka 3, it returns a CompletableFuture, so I can check success or failure. To consume, I put `@KafkaListener` with the topic and group ID on a method.

```java
@KafkaListener(topics = "Trip", groupId = "InterfaceGroup")
public void onTrip(String message) { ... }
```

**If they ask more:** With `concurrency = "3"`, one app starts 3 consumer threads. But it can't be more than the number of partitions.

**Q27. What is the groupId in @KafkaListener?**
It tells Kafka which consumer group this listener belongs to. All instances with the same group ID share the partitions. So each message is processed once by the group.

In my project, a service consumes the Trip topic with groupId InterfaceGroup.

**Q28. What is KRaft, and how is it different from ZooKeeper?**
Earlier, Kafka kept its cluster metadata, like which broker leads which partition, in a separate system called ZooKeeper. So we had to run two systems.

With KRaft, Kafka manages this itself, using controller nodes and the Raft protocol. It's simpler to run, failover is faster, and it supports more partitions. KRaft is production ready since Kafka 3.3, and Kafka 4.0 removed ZooKeeper completely.

**Q29. JSON or Avro, which one would you use?**
JSON is easy and readable. But it's bigger, and it has no fixed schema, so a field change can break consumers.

Avro is a compact binary format. Its schema is kept in a Schema Registry, which checks that a schema change is safe. For small projects JSON is fine. When many teams share topics, Avro is safer.

**⭐ Q30. How did you implement request-reply over Kafka?**
Normally Kafka is fire and forget. But our API needed the real hardware result. So the central server creates a unique correlation ID. It stores a CompletableFuture in a ConcurrentHashMap with that ID. Then it sends the command to the plant's topic.

The local server sends the command to the hardware. Then it produces the result back with the same ID. The central server consumes the reply, finds the future by ID and completes it with success or failure.

So the API returns the real hardware result. There is a 10 second timeout, and on timeout we remove the future from the map.

**If they ask more:** Spring's ReplyingKafkaTemplate gives the same idea built in. And if central had many instances, each instance would use its own reply topic.

**Q31. Why a 10 second timeout, and how long do replies take?**
Replies usually take 5 to 7 seconds. Most of that is the network round trip between Azure and the plant, plus the hardware's own time. The 10 second timeout gives enough room for that.

On timeout, we remove the future from the map. Otherwise the map would keep growing and cause a memory leak.

**Q32. Why did you use a ConcurrentHashMap there?**
Many API threads add futures to the map. At the same time, the Kafka listener thread finds and removes them. ConcurrentHashMap is thread-safe and fast for this. A normal HashMap is not safe here.

**⭐ Q33. What if the central server runs more than one instance?**
Then the in-memory map breaks. The reply might reach an instance that doesn't have the future in its map.

The fix is to give each instance its own reply topic, and send that topic name with the request. Then the local server replies to the right instance. Spring's ReplyingKafkaTemplate follows the same idea.

Today our central server is a single instance, so the in-memory map works fine.

**If they ask more:** Another way is to keep the pending requests in a shared place like Redis. But the reply topic per instance is simpler.

**⭐ Q34. Why didn't the central server call the local servers with REST?**
Because the local servers' IPs can't be reached from outside the plant network. Central can't open a connection into the plant.

But the Kafka bootstrap server runs on central, and every local server connects out to it. Outgoing connections from the plant are allowed. So Kafka is the path from central to the plants.

Local to central is different. Central is on Azure and reachable, so the local server can call it with REST, for example for stage updates.

**If they ask more:** If a plant's connection drops for some time, Kafka keeps the messages. When the local server connects again, the consumer continues from its last committed offset, so nothing is lost.

**Q35. Why is the plant code used as the topic name?**
So each local server subscribes only to its own plant's topic and gets only its own data. It also isolates the plants. If one plant is very busy, the others are not affected.

**⭐ Q36. When do you use REST and when Kafka?**
I use REST when the caller needs an immediate confirmation. I use Kafka when it doesn't need to wait.

In my project, a local server sends vehicle stage updates to central with REST, because it needs the confirmation. Weighment slips go through Kafka, because there is no need to wait. If the local server is down, Kafka keeps them safe anyway.

**If they ask more:** For commands from central to the plant, REST is not possible because of the network. So we use Kafka with request-reply when we need a result.

**Q37. Why did you send bag counts in batches?**
With about 30 plants and many loaders, sending every count as its own message would create thousands of messages. So the counts go to central in batches through Kafka. That means far fewer messages and less load.

**Q38. What happens if a local server goes down?**
Kafka keeps its messages safely. When the server comes back, its consumer continues from the last committed offset. So nothing is missed, as long as it's back within the retention period.

The same thing protects us during our night deployments.

**Q39. What would you improve in your Kafka setup?**
Three things. First, idempotency on the local server using the correlation ID, so a repeated command doesn't run the hardware twice. Second, consumer lag monitoring with alerts for all 30 plants.

Third, the loader ID as the message key, so count updates for a loader always stay in order.
