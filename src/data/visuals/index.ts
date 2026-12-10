import { hashMapPut } from './hashmap';
import { concurrentHashMap, lruCache } from './collections';
import { transactionalProxy, requestFlow, nPlusOne, dirtyChecking, jwtFlow } from './spring';
import { stringPool, jvmMemory, gcGenerations, streamLazy, raceCondition, threadPool, virtualThreads, singletonDcl } from './java';
import { circuitBreaker, saga, kafkaGroup, requestReply, cacheAside, tokenBucket, ragPipeline } from './distributed';
import { sqlIndex, sqlJoin, idempotencyKey, rollingUpdate, useEffectLife, bfs, twoPointers } from './misc';
import type { PageExtras } from './types';

const step = 'Step through it below, or press Play to watch it run.';

export const pageExtras: Record<string, PageExtras> = {
  'collections/how-hashmap-works-inside': {
    intro: 'Step through one put() below. The numbers are real: they come from running this exact code on Java 25.',
    stepper: hashMapPut,
    predict: {
      question: 'Two different keys give the same bucket, and equals() between them is false. What does HashMap do?',
      options: [
        'The second put() overwrites the first value.',
        'Both entries stay in the same bucket, and get() uses equals() to find the right one.',
        'HashMap throws an exception because of the collision.',
        'The second key moves to the next empty bucket.',
      ],
      correct: 1,
      explain: 'Java\'s HashMap keeps colliding keys together in one bucket, as a short linked list, or as a tree when the bucket gets big. It never moves a key to another bucket and never overwrites a different key. Overwriting happens only when equals() says the keys are the same.',
    },
  },
  'collections/hashmap-hashtable-synchronizedmap-and-concurrenthashmap': {
    intro: `Here is what really happens when two threads write to a ConcurrentHashMap at the same time. ${step}`,
    stepper: concurrentHashMap,
    predict: {
      question: 'Thread A writes to bucket 3 and Thread B writes to bucket 9 of the same ConcurrentHashMap, at the same time. What happens?',
      options: [
        'Thread B waits, because the map is locked while Thread A writes.',
        'Both writes run in parallel, because each one locks at most its own bucket.',
        'One of the writes is lost.',
        'It throws ConcurrentModificationException.',
      ],
      correct: 1,
      explain: 'In Java 8 and later, ConcurrentHashMap uses CAS for an empty bucket and locks only the first node of a non-empty bucket. Writes to different buckets do not wait for each other, and no write is lost.',
    },
  },
  'collections/linkedhashmap-and-the-lru-cache': {
    intro: `Watch an LRU cache with room for 3 entries decide what to throw out. ${step}`,
    stepper: lruCache,
  },
  'spring-core-and-boot/transactional': {
    intro: `@Transactional is not magic. A proxy wraps your bean and does the begin, commit and rollback. ${step}`,
    stepper: transactionalProxy,
    predict: {
      question: 'place() is @Transactional and calls this.saveAudit(), which is marked @Transactional(REQUIRES_NEW). place() then throws a RuntimeException. Is the audit row saved?',
      options: [
        'Yes, REQUIRES_NEW gives saveAudit its own transaction, so it commits.',
        'No, the call does not go through the proxy, so the audit joins the outer transaction and rolls back with it.',
        'It depends on the isolation level.',
        'Spring throws an error at startup.',
      ],
      correct: 1,
      explain: 'this.saveAudit() is a plain Java call inside the same object, so the proxy never sees it and REQUIRES_NEW is ignored. The audit row is part of the outer transaction and is rolled back. Put saveAudit() in another bean to get a real new transaction.',
    },
  },
  'spring-core-and-boot/how-a-request-flows-in-spring-boot': {
    intro: `Follow one GET request from the browser to the database and back. ${step}`,
    stepper: requestFlow,
  },
  'jpa-hibernate/lazy-and-eager-loading-and-the-n-1-problem': {
    intro: `Watch the SQL log fill up while one innocent loop runs. ${step}`,
    stepper: nPlusOne,
  },
  'jpa-hibernate/entity-states-persistence-context-and-caches': {
    intro: `See the persistence context, the snapshot and dirty checking at work. ${step}`,
    stepper: dirtyChecking,
  },
  'spring-security-jwt/the-jwt-flow-from-start-to-end': {
    intro: `Follow the token from the login call to a protected endpoint. ${step}`,
    stepper: jwtFlow,
  },
  'core-java/string': {
    intro: `See where each String object lives and why == surprises people. ${step}`,
    stepper: stringPool,
    predict: {
      question: 'String s = "supriya"; then s = "shivam"; String is immutable, so what does System.out.println(s) print?',
      options: ['supriya', 'shivam', 'It does not compile', 'supriyashivam'],
      correct: 1,
      explain: 'Immutable means the String object cannot change. The variable can still point to another object. s = "shivam" moves the reference to a new object, and "supriya" stays unchanged in the pool. Stopping the variable from changing is the job of final.',
    },
  },
  'core-java/jdk-jre-jvm-and-memory': {
    intro: `Watch frames come and go on the stack while objects stay on the heap. ${step}`,
    stepper: jvmMemory,
  },
  'core-java/garbage-collection': {
    intro: `Follow a batch of objects from Eden to the old generation. ${step}`,
    stepper: gcGenerations,
  },
  'java8-features/stream-api-basics': {
    intro: `This is what laziness really means: one element at a time, and only when a terminal operation asks. ${step}`,
    stepper: streamLazy,
  },
  'multithreading-concurrency/race-condition-and-synchronized': {
    intro: `Watch two threads lose an update, then see how synchronized fixes it. ${step}`,
    stepper: raceCondition,
    predict: {
      question: 'Two threads each run count++ 1,000 times on a shared int field with no locking. What is the final value?',
      options: ['Always 2,000', 'Usually less than 2,000, and different on each run', 'Always 1,000', 'It throws ConcurrentModificationException'],
      correct: 1,
      explain: 'count++ is read, add, write. When the threads interleave, both read the same value and one update is lost. How many are lost depends on timing, so the result changes from run to run. synchronized or AtomicInteger fixes it.',
    },
  },
  'multithreading-concurrency/executorservice-and-thread-pools': {
    intro: `Send 8 tasks to a pool with 2 core threads, a queue of 3 and a maximum of 4. ${step}`,
    stepper: threadPool,
    predict: {
      question: 'A ThreadPoolExecutor has core 2, max 4 and a queue of 3. Both core threads are busy and a 3rd task arrives. What happens?',
      options: ['A 3rd thread is created at once', 'The task waits in the queue', 'The task is rejected', 'The task runs on the caller\'s thread'],
      correct: 1,
      explain: 'The pool fills the queue before it creates threads beyond the core size. Extra threads are made only when the queue is full, and tasks are rejected only when the maximum is also reached.',
    },
  },
  'multithreading-concurrency/virtual-threads': {
    intro: `See how a few carrier threads run many virtual threads that block on I/O. ${step}`,
    stepper: virtualThreads,
  },
  'solid-design-patterns/singleton': {
    intro: `Two threads call getInstance() at the same time. Watch both checks do their job. ${step}`,
    stepper: singletonDcl,
  },
  'microservices/resilience-surviving-failures': {
    intro: `Watch a circuit breaker protect the order service from a failing payment service. ${step}`,
    stepper: circuitBreaker,
  },
  'microservices/transactions-across-services-2pc-and-saga': {
    intro: `Follow one order through three services, and see how a failure is undone without a rollback. ${step}`,
    stepper: saga,
  },
  'kafka/consumer-consumer-group-and-rebalancing': {
    intro: `Add consumers, crash one, and add a second group, and see where every partition goes. ${step}`,
    stepper: kafkaGroup,
    predict: {
      question: 'A topic has 3 partitions. A consumer group has 5 consumers. How many consumers in that group receive messages?',
      options: ['5, the messages are split five ways', '3, and 2 consumers sit idle', '1, only the leader consumer', 'All 5 get every message'],
      correct: 1,
      explain: 'Inside a group, each partition goes to exactly one consumer. With 3 partitions, at most 3 consumers are active, and the other 2 stay idle until a rebalance gives them a partition.',
    },
  },
  'kafka/request-reply-over-kafka': {
    intro: `This is the PLMS flow: an API call that waits for the plant hardware's answer over Kafka. ${step}`,
    stepper: requestReply,
  },
  'redis-caching-realtime/caching-patterns': {
    intro: `Follow two reads and an update through Redis and MySQL. ${step}`,
    stepper: cacheAside,
  },
  'system-design-basics/rate-limiting-algorithms': {
    intro: `Watch a token bucket allow a burst and then push back. ${step}`,
    stepper: tokenBucket,
  },
  'spring-ai-rag/rag-retrieval-augmented-generation': {
    intro: `Follow a policy document from upload to a grounded answer. ${step}`,
    stepper: ragPipeline,
  },
  'sql-database/index': {
    intro: `Look up one email in a million rows, with and without an index. ${step}`,
    stepper: sqlIndex,
  },
  'sql-database/joins': {
    intro: `Run four kinds of join on the same two small tables. ${step}`,
    stepper: sqlJoin,
  },
  'rest-api/idempotency-key': {
    intro: `See how one header stops a retried payment from charging twice. ${step}`,
    stepper: idempotencyKey,
  },
  'docker-kubernetes-git-linux/rolling-update-rollback-and-hpa': {
    intro: `Watch Kubernetes swap v1 for v2 one pod at a time, with no downtime. ${step}`,
    stepper: rollingUpdate,
  },
  'react/useeffect': {
    intro: `Follow one chat component through mount, update and unmount. ${step}`,
    stepper: useEffectLife,
  },
  'dsa-patterns-advanced/tree-basics-bfs-and-dfs': {
    intro: `Run BFS on a small tree and watch the queue. ${step}`,
    stepper: bfs,
  },
  'coding-problems/pattern-2-two-pointers': {
    intro: `Find a pair with sum 10 in a sorted array, one move at a time. ${step}`,
    stepper: twoPointers,
  },
};
