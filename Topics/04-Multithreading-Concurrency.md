# 04 — Multithreading & Concurrency

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Process and thread

A process is a running program, like Chrome or your Spring Boot app. Every process has its own memory. A thread is a smaller unit of work inside a process. All the threads of one process share the same heap, but each thread has its own stack. So threads can share data easily, and this is also why you must be careful about thread safety. Threads are lighter than processes, because they are cheaper to create and switching between them is faster. We use many threads to do many jobs at the same time, to use all the CPU cores, and to let one thread work while another waits for a database or the network. A web server runs each request on a different thread. But the shared heap is the real problem. If two threads change the same object at the same time, the data can get damaged. Also, a crash in one thread can affect the whole process. Almost everything in this topic is about making this sharing safe.

---

### 2. Ways to create a thread

There are three main ways. In the first way, you extend the `Thread` class and override `run()`. In the second way, you write a `Runnable` and pass it to a `Thread`. In the third way, you write a `Callable` and submit it to an `ExecutorService`. The better ways are `Runnable` and `Callable`. Java allows only one parent class, so if you extend `Thread`, you cannot extend anything else. Also, with `Runnable`, the task stays separate from the thread that runs it, so you can give the same task to a thread pool. The two interfaces are different in a few ways. `Runnable` has the method `run()`. It returns nothing, and it cannot throw a checked exception. `Callable` has the method `call()`. It returns a value, and it can throw a checked exception. When you submit a `Callable`, you get a `Future`, and `future.get()` gives you the result. If the task threw an exception, `get()` throws an `ExecutionException`, and the real error is inside it. So use `Callable` when you need a result or an exception, and `Runnable` when you do not. Since `Runnable` is a functional interface, you can write it as a lambda. In real projects, you rarely create threads by hand, and you use an `ExecutorService`.

```java
new Thread(() -> work()).start();                 // Runnable as a lambda

Future<Integer> f = executor.submit(() -> 42);    // Callable, gives a result
Integer result = f.get();
```

---

### 3. Thread states

A thread has six states in its life. `NEW` means the thread is created but not started. `RUNNABLE` means it is running, or ready to run and waiting for the CPU. `BLOCKED` means it is waiting to get a `synchronized` lock that another thread holds. `WAITING` means it waits with no time limit, for example after `wait()` or `join()`. `TIMED_WAITING` is the same, but with a time limit, for example after `sleep(1000)`. `TERMINATED` means the thread has finished its work, and it cannot be started again. You can see the state with `thread.getState()`. In a thread dump, you can see these states too, and this helps to find deadlocks.

---

### 4. start and run

Calling `start()` creates a new thread, and that new thread calls `run()`. So the code runs in parallel. If you call `run()` directly, no new thread is created, and it runs like a normal method on the current thread. This is a common mistake. You can see it if you print `Thread.currentThread().getName()` inside `run()`. With `start()`, you see a new thread name, and with `run()`, you see `main`. Also, you can call `start()` only once. If you call it a second time on the same thread, you get an `IllegalThreadStateException`.

---

### 5. sleep, wait, notify, join and interrupt

The method `sleep()` is a static method of `Thread`. It pauses the current thread for some time, and it does not release the lock. The method `wait()` belongs to `Object`. You must call it inside a `synchronized` block, or you get an `IllegalMonitorStateException`. It releases the lock and the thread waits. A sleeping thread wakes up when the time ends, but a waiting thread wakes up on `notify()`, `notifyAll()` or a timeout. `notify()` wakes one waiting thread and `notifyAll()` wakes all of them, and `notifyAll()` is usually the safer choice. So you use `sleep()` to pause, and `wait()` for talking between threads. You may ask why `wait()` and `notify()` are in `Object` and not in `Thread`. The reason is that the lock belongs to an object, not to a thread. Any object can be used as a lock, so any object needs these methods. A thread waits on the lock of one object, and another thread calls `notify()` on the same object.

You should always call `wait()` inside a `while` loop and not an `if`. A thread can wake up without any notify, which is called a spurious wakeup. It is rare but it can happen. Also, the condition may change again before the thread gets the lock back, for example another thread may take the item first. So the thread must check the condition again after waking up, like `while (!condition) { wait(); }`. The method `t.join()` makes the current thread wait until the thread `t` finishes. The method `t.interrupt()` politely asks a thread to stop. It only sets a flag. If the thread is sleeping or waiting, it gets an `InterruptedException`. The thread itself decides how to stop. When you catch `InterruptedException`, do not ignore it. Either stop the work, or call `Thread.currentThread().interrupt()` to set the flag again. Today you rarely write wait and notify yourself, because ready tools like `BlockingQueue` and `CountDownLatch` are better.

---

### 6. Race condition and synchronized

A race condition is when two threads change the same data at the same time, and the result depends on which thread runs first. So the result is not predictable. For example, `count++` looks like one step, but it is three steps, which are read, add one and write. Two threads can both read 5, and both write 6. Two increments happened, but the count went up only once. These bugs are hard to find, because they show up only sometimes. The best way is to avoid shared data that can change, by using immutable objects when you can.

The fix is to let only one thread run that code at a time. Every object has a lock, also called a monitor. When a thread enters a `synchronized` code, it must take that lock first, and only one thread can hold it at a time. It also makes the changes visible to other threads after the lock is released. You can use `synchronized` on a whole method or on a block. A block is usually better, because it locks only the lines that need it, so threads wait less, and you can choose the lock object. Use a private final object as the lock, because if the lock is public, the outside code can lock it too. There are two kinds of locks. A synchronized instance method locks the current object, `this`, so two threads using different objects do not block each other. A static synchronized method locks the class object, like `MyClass.class`, so there is one lock for the whole class. These two locks are separate, and a thread holding one does not block a thread that needs the other. `synchronized` is also reentrant, which means a thread that holds the lock can take it again without blocking itself. It works only inside one JVM, so if you run many instances of your app, you need a distributed lock, for example with Redis. In my Rendra project, the project lease uses Redis `SET NX` with a time limit, which works like a distributed lock, and a Lua script lets only the owner renew it.

```java
public synchronized void increment() { count++; }    // locks "this"

public void update() {
    synchronized (lock) { count++; }                 // locks only the needed lines
}
```

---

### 7. volatile

Each thread can keep its own cached copy of a variable. So thread A may change the value, but thread B may keep seeing the old one. This is the visibility problem. A `volatile` variable is always read from and written to main memory, so a change by one thread is seen by all threads at once. It also stops some reordering of instructions. It has no lock, so a thread never blocks on it. It is good for simple flags, where one thread writes and the others only read. But `volatile` does not make `count++` thread-safe. That is still three steps, so two threads can lose an update. `volatile` gives visibility, but not atomicity. For counters, use `AtomicInteger` or `synchronized`.

```java
private volatile boolean running = true;
public void run()  { while (running) { work(); } }
public void stop() { running = false; }   // the other thread sees this at once
```

---

### 8. Atomic classes and CAS

Atomic classes like `AtomicInteger`, `AtomicLong` and `AtomicBoolean` give thread-safe operations without locks. They use CAS, which means compare-and-swap. CAS is one CPU instruction that says, "If the value is still what I expect, change it to the new one. If another thread changed it, tell me it failed." When it fails, the code reads the new value and tries again. So no thread blocks, and it is fast when many threads do not fight for the same variable. The downside is that if many threads keep failing and retrying, the CPU is wasted. For a counter with very high contention, `LongAdder` is faster than `AtomicLong`. In my Rendra project, the LLM streaming client has an `AtomicBoolean` flag. After the output has reached the user, the flag becomes true, and the call never retries, so the user does not get the output twice.

```java
AtomicInteger count = new AtomicInteger();
count.incrementAndGet();       // thread-safe count++
count.compareAndSet(5, 6);     // if it is 5 now, make it 6, returns true or false
```

---

### 9. ReentrantLock

`ReentrantLock` is a more flexible version of `synchronized`. `synchronized` is simple, because it locks and unlocks by itself, even when an exception happens. But with `ReentrantLock`, you must call `unlock()` yourself, and you must put it in a `finally` block, or an exception will keep the lock forever. In return, you get more features. With `tryLock()`, you take the lock only if it is free, and otherwise it returns false at once, and `tryLock(2, TimeUnit.SECONDS)` waits for up to 2 seconds. This helps to avoid deadlocks. With `lockInterruptibly()`, a thread can be interrupted while it waits for the lock. You can ask for a fair lock with `new ReentrantLock(true)`, which gives the lock to the thread that waited the longest, but it is a bit slower. It also supports many conditions on one lock, with `await()` and `signal()`. There is also `ReentrantReadWriteLock`, which allows many readers at once and only one writer. So use `synchronized` for simple cases, and `ReentrantLock` when you need these features.

```java
lock.lock();
try {
    count++;
} finally {
    lock.unlock();   // always in finally
}
```

---

### 10. Deadlock, starvation and livelock

A deadlock is when two threads wait for each other forever. For example, thread 1 holds lock A and wants lock B, and thread 2 holds lock B and wants lock A. Both are stuck. It happens only when four things are true together. They are mutual exclusion, hold and wait, no preemption and circular wait. Mutual exclusion means only one thread can hold a lock. Hold and wait means a thread holds one lock while it asks for another. No preemption means you cannot take a lock away from a thread. Circular wait means the threads wait for each other in a circle. If you break any one of them, a deadlock cannot happen. The best fix is lock ordering, which means all threads take the locks in the same order, always A first and then B. This breaks the circular wait. You can also use `tryLock()` with a timeout, so a thread gives up its locks and tries later. Also keep locks short, and avoid nested locks. To find a deadlock, take a thread dump with `jstack`, and the JVM will write "Found one Java-level deadlock" with the threads involved.

Starvation is when a thread never gets the lock or the CPU, because other threads keep taking it. A fair lock helps. Livelock is when the threads are not blocked, and they keep running and reacting to each other, but no real work is done. It is like two people in a corridor who both keep stepping aside in the same direction.

```java
// Thread 1                    // Thread 2
synchronized (a) {             synchronized (b) {
    synchronized (b) { }           synchronized (a) { }
}                              }
```

---

### 11. ExecutorService and thread pools

Creating a thread for every task is costly. Each thread uses memory for its stack, and 10,000 threads can use all your memory, and the CPU wastes time on switching between them. A thread pool fixes this. It keeps a set of threads and reuses them. New tasks wait in a queue, and a free thread takes the next one. So you save the creation cost, and you also control the number of threads. In Spring Boot, the web server and `@Async` already use thread pools. The `Executors` class gives some ready types. A fixed thread pool has a set number of threads. A cached thread pool creates new threads when needed and removes idle ones. A single thread executor runs tasks one by one in order. A scheduled thread pool runs delayed or repeated tasks. Java 21 adds `newVirtualThreadPerTaskExecutor()`, which makes a virtual thread for each task. But in production, it is better to make a `ThreadPoolExecutor` yourself with a bounded queue. The fixed pool has an unlimited queue, and the cached pool has no limit on threads, so both can cause memory problems. Also give your threads clear names with a `ThreadFactory`, so logs and thread dumps are easy to read.

When a new task comes to a `ThreadPoolExecutor`, it follows a clear order. First it goes to a core thread, if one is free or the core size is not reached. If all core threads are busy, the task goes to the queue. If the queue is full, the pool creates extra threads, up to the maximum size. If the maximum is also reached, the task is rejected. The default policy throws a `RejectedExecutionException`. `CallerRunsPolicy` runs the task on the caller's own thread, which slows down the caller. Other options are `DiscardPolicy` and `DiscardOldestPolicy`. If the queue is unbounded, it never gets full, so the pool never goes above the core size, and the maximum has no effect.

---

### 12. Submit, execute and shutdown

There are two ways to give a task to the pool. `execute()` takes a `Runnable` and returns nothing. If the task fails, the exception becomes an uncaught exception on that thread, and you see it in the logs. `submit()` takes a `Runnable` or a `Callable` and returns a `Future`. If the task fails, the exception is kept inside the Future, and you see it only when you call `get()`, as an `ExecutionException`. So if you use `submit()` and never call `get()`, the error is silently lost. To be safe, catch and log inside the task. When you finish, `shutdown()` stops taking new tasks but finishes the tasks that are running or in the queue. `shutdownNow()` tries to stop right now, interrupts the running tasks and returns the tasks that never started. A good way is to call `shutdown()`, then `awaitTermination()` with a timeout, and if it times out, call `shutdownNow()`. If you never shut down a pool, its threads can keep the JVM alive.

---

### 13. How big should a thread pool be

It depends on the type of work. For CPU-bound work, like calculations or encryption, use about the same number of threads as the CPU cores. More threads do not help, because they only add switching cost. For I/O-bound work, like DB, API or Kafka calls, the threads spend most of the time waiting, so you use more threads than cores. A common formula is cores times (1 + wait time / compute time). For example, with 8 cores, if the wait time is 4 times the compute time, you start with 8 times 5, which is about 40 threads. You get the number of cores from `Runtime.getRuntime().availableProcessors()`. In the end, you tune the number with a load test. Also match your pool with other limits. If your pool has 100 threads but the DB connection pool has only 10 connections, the threads just wait. And keep an eye on the queue size and the rejected tasks.

---

### 14. Future and CompletableFuture

A plain `Future` is limited. Its `get()` blocks the thread, and you cannot chain steps, combine futures, add an error callback, or complete it by hand. `CompletableFuture`, from Java 8, can do all of that, like a non-blocking pipeline similar to streams. You start work with `supplyAsync()`, which returns a value, or `runAsync()`, which does not. By default, it uses the common ForkJoinPool, so for I/O tasks you should pass your own executor as the second argument. To chain steps, you have two methods that are easy to mix up. `thenApply` is for a function that returns a normal value, and it is like `map` in streams. `thenCompose` is for a function that itself returns a `CompletableFuture`, and it is like `flatMap`. If you used `thenApply` there, you would get a nested `CompletableFuture<CompletableFuture<T>>`. For example, getting a user and then calling another async method with the user id needs `thenCompose`. There are also `thenAccept`, which uses the result and returns nothing, and `thenRun`, which does not use the result. The versions that end with `Async`, like `thenApplyAsync`, run the step on another thread.

To join futures, `thenCombine` joins the results of two independent futures into one result, for example a user and an order that you loaded in parallel. `allOf` waits for many futures to finish, but it returns `CompletableFuture<Void>`, so it has no results, and you read each result from its own future with `join()`. `anyOf` completes when the first future finishes. For errors, `exceptionally` runs only when there is an error, and it returns a fallback value. `handle` always runs and gets both the result and the exception, and one of them is null. `whenComplete` is similar, but it does not change the result. If a stage fails, the exception comes wrapped in a `CompletionException`. For timeouts, from Java 9, `orTimeout()` fails the future with a `TimeoutException` after the given time, and `completeOnTimeout()` gives a default value instead. In Java 8, you use `future.get(10, TimeUnit.SECONDS)` and catch `TimeoutException`. You can also finish a future by hand from outside with `complete(value)` or `completeExceptionally(ex)`.

---

### 15. A real example: request and reply over Kafka

In my PLMS project, the central server had to return the real hardware result in the API, but it could reach the local server only through Kafka. So the central server sends a command on Kafka with a unique correlation ID, and it keeps a `CompletableFuture` in a `ConcurrentHashMap` with the same ID as the key. The local server reads the command, sends it to the hardware, and sends the result back on Kafka with the same ID. The Kafka consumer of the central server finds the future by the ID and completes it with success or failure, so the API returns the real result. If no reply comes in 10 seconds, the future times out and is removed from the map, and replies normally take 5 to 7 seconds. I used a `ConcurrentHashMap`, because the API thread puts the future and the Kafka consumer thread completes it. Removing the entry on timeout is important, or the map keeps growing like a memory leak. The central server runs as a single instance, so an in-memory map is enough. With many instances, the reply could reach a different instance, so each instance would need its own reply topic, or the state would go to a shared store like Redis. The map is lost on restart, which is fine here, because the requests live for only 10 seconds.

```java
CompletableFuture<Invoice> invoiceF = orderF
        .thenCombine(userF, (order, user) -> new Invoice(order, user))   // join two futures
        .orTimeout(5, TimeUnit.SECONDS)
        .exceptionally(ex -> Invoice.empty());                           // fallback on error
```

---

### 16. CountDownLatch, CyclicBarrier and Semaphore

These three tools help threads work together. With `CountDownLatch(n)`, one or more threads wait until a count reaches zero. Other threads call `countDown()` to reduce the count, and the waiting thread calls `await()`. It can be used only once, because the count cannot be reset. For example, the main thread can wait for 3 services to start. With `CyclicBarrier(n)`, a group of threads wait for each other at one point, and when all have arrived, they all go on together. It can be reused, so it is called cyclic. It fits work that happens in rounds. A `Semaphore(n)` limits how many threads can use something at the same time. It holds a number of permits. A thread takes a permit with `acquire()` and gives it back with `release()`, and if no permit is free, it waits. For example, `new Semaphore(5)` allows only 5 parallel calls to an external API. Always call `release()` in a `finally` block.

---

### 17. ThreadLocal

`ThreadLocal` gives each thread its own copy of a variable, with `set()`, `get()` and `remove()`. One thread cannot see the value of another, so no lock is needed. You use it for request data, like the current user or a request id. Spring Security uses it to hold the security context. The risk is with thread pools, because the threads are reused. If you do not call `remove()` after the request, the next request on the same thread can see the old data, which is a data leak, and it can also cause a memory leak. So always call `remove()` in a `finally` block. Also, a `ThreadLocal` value is not passed to child threads or to other threads in async code. With virtual threads, avoid keeping heavy data in a `ThreadLocal`.

---

### 18. Producer-consumer with BlockingQueue

In this pattern, one thread makes data, which is the producer, and another thread uses it, which is the consumer, and a queue sits between them. If the queue is full, the producer must wait, and if it is empty, the consumer must wait. Writing this with `wait()` and `notify()` is easy to get wrong. A `BlockingQueue`, like `ArrayBlockingQueue`, does all the waiting and locking for you. The producer calls `put()`, which waits if the queue is full. The consumer calls `take()`, which waits if the queue is empty. So the code is safe and simple. The fixed size also gives back pressure, which means a fast producer cannot fill all the memory. A Kafka topic works in the same way at a bigger scale, where the producer and the consumer are separate and the topic is in the middle. In my PLMS project, the bag counts go to the central server in batches through Kafka, and this is the same pattern, with a Kafka topic as the queue.

```java
BlockingQueue<Order> queue = new ArrayBlockingQueue<>(100);
// Producer: queue.put(readOrder());      waits if the queue is full
// Consumer: process(queue.take());       waits if the queue is empty
```

---

### 19. Virtual threads

Virtual threads came in Java 21. A normal thread, called a platform thread, is tied to an operating system thread. It is heavy, so you can have only a few thousand. A virtual thread is a light thread managed by the JVM, and you can have millions. Virtual threads run on top of a few platform threads, which are called carrier threads. When a virtual thread blocks on I/O, like a DB call, an HTTP call or a sleep, the JVM takes it off the carrier, and the carrier runs another virtual thread. So you can write simple blocking code and still handle a huge number of tasks. They are good for I/O-heavy work, like many API calls. They do not make CPU-heavy work faster. Virtual threads are cheap, so do not pool them. Create a new one for each task, and if you need a limit, use a `Semaphore`. In Java 21, a virtual thread can get pinned to its carrier if it blocks inside a `synchronized` block, so for long blocking code, prefer `ReentrantLock`. In Spring Boot 3.2 and above, you can turn them on with `spring.threads.virtual.enabled=true`. In my Rendra project, the idle watchdog of the LLM streaming client runs on a virtual thread, because it mostly just waits.

```java
Thread.startVirtualThread(() -> callApi());
try (var ex = Executors.newVirtualThreadPerTaskExecutor()) { ex.submit(() -> callApi()); }
```

---

### 20. Spring: @Async

The `@Async` annotation makes a method run on another thread, so the caller does not wait. You need `@EnableAsync` on a config class, and the method should return `void` or a `CompletableFuture`. It works through a Spring proxy, so if you call the method from the same class, it will not be async. The method must also be public. An exception from a `void` method does not reach the caller, so you need an `AsyncUncaughtExceptionHandler` to log it. Spring Boot gives a default executor, but it is better to define your own `ThreadPoolTaskExecutor` with clear limits. Also, `@Async` runs on another thread, so it does not share the same transaction, and thread data like the security context is not passed by default.

```java
@Bean
public ThreadPoolTaskExecutor mailExecutor() {
    ThreadPoolTaskExecutor ex = new ThreadPoolTaskExecutor();
    ex.setCorePoolSize(5); ex.setMaxPoolSize(10); ex.setQueueCapacity(100);
    ex.setThreadNamePrefix("mail-");
    return ex;
}
// use it with: @Async("mailExecutor")
```

---

### 21. Spring: @Scheduled

The `@Scheduled` annotation runs a method on a timer, and you need `@EnableScheduling`. With `fixedRate`, the time is counted from the start of the last run, so the job starts every N milliseconds. With `fixedDelay`, the time is counted from the end of the last run, so there is always a fixed gap between two runs. For example, with a job that takes 3 seconds and a rate of 10 seconds, the next run starts 7 seconds after the first ends. With a delay of 10 seconds, it starts 10 seconds after the first ends. With `cron = "0 0 9 * * *"`, it runs every day at 9 in the morning, and Spring cron has 6 fields, where the first one is seconds. The default scheduler of Spring Boot has only one thread, so a long job can delay the others. You can increase it with `spring.task.scheduling.pool.size` or define your own `TaskScheduler`. When the time is decided at runtime, like "10 minutes before this bid starts", you use a `ThreadPoolTaskScheduler` and call `scheduler.schedule(task, instant)`. It gives a `ScheduledFuture` that you can cancel. In an app with many instances, a `@Scheduled` job runs on every instance, so you need a lock, like ShedLock or a Redis lock. In my bidding module, invitation emails go with `@Async`, so the API does not wait for the email. A `@Scheduled` job runs every 10 minutes, and it uses a `ThreadPoolTaskScheduler` with a pool size of 10 to schedule each reminder email 10 minutes before the bid starts. Scheduled tasks live in memory, so they are lost when the app restarts, and that is why the same logic also runs at startup with `@PostConstruct`. For a bigger system, it is better to keep the jobs in a database with a tool like Quartz.

---

### Quick revision

- Threads share the heap. Each thread has its own stack.
- Runnable is better than extending Thread. Callable gives a value and can throw a checked exception.
- `start()` makes a new thread. `run()` uses the same thread.
- `sleep` keeps the lock. `wait` releases it, and it goes inside `synchronized` and a `while` loop.
- `count++` is three steps, so it is a race condition.
- `synchronized` gives atomicity and visibility. A block is better than a method.
- `volatile` gives only visibility. Atomic classes use CAS and no lock.
- Deadlock fix: the same lock order, or `tryLock` with a timeout.
- Pool size: CPU work is about the number of cores. I/O work needs more threads.
- A `submit` exception is hidden inside the Future.
- `thenApply` is like map. `thenCompose` is like flatMap. `thenCombine` joins two futures.
- Virtual threads are for I/O work. Do not pool them.

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is the difference between a process and a thread?**
A process is a running program. It has its own memory space. A thread is a smaller unit of work inside a process.

All threads of one process share the same heap memory. But each thread has its own stack. So threads can share data easily, and that's also why we need to be careful about thread safety.

Threads are lighter than processes. They're cheaper to create, and switching between them is faster. Two processes don't share memory by default. For example, my Spring Boot app is one process, and it runs many threads to handle many requests.

**If they ask more:** Because threads share the heap, two threads can change the same object at the same time. That causes race conditions. A crash in one thread can also affect the whole process, while processes are isolated from each other.

**⭐ Q2. What are the ways to create a thread? Which one is better?**
There are three main ways. First, I extend the `Thread` class and override `run()`. Second, I implement `Runnable` and pass it to a `Thread`. Third, I implement `Callable` and submit it to an `ExecutorService`.

I prefer `Runnable` or `Callable`. The class can still extend another class, because Java has single inheritance. Also, the task stays separate from the thread that runs it. So I can run the same task in a thread pool.

In real projects, I don't create threads by hand. I use an `ExecutorService`.

**If they ask more:** Since Runnable is a functional interface, I can write it as a lambda, like `new Thread(() -> doWork())`. In Java 21, I can also use `Thread.ofVirtual().start(task)`.

**⭐ Q3. What is the difference between Runnable and Callable?**
Both are interfaces for a task. `Runnable` has the method `run()`. It returns nothing, and it can't throw a checked exception.

`Callable` has the method `call()`. It returns a value, and it can throw a checked exception. We submit a `Callable` to an `ExecutorService`, and we get a `Future`. Then I call `future.get()` to get the result.

So if I need a result or an exception from the task, I use `Callable`. If not, `Runnable` is enough.

**If they ask more:** `Callable` is a generic interface, like `Callable<Integer>`. If the task throws an exception, `future.get()` throws an `ExecutionException`, and the real error is inside it.

**⭐ Q4. What is the difference between start() and run()?**
`start()` creates a new thread. Then that new thread calls `run()`. So the code runs in parallel.

If I call `run()` directly, no new thread is created. It runs like a normal method call, on the current thread. This is a common mistake.

Also, I can call `start()` only once. If I call it twice on the same thread, it throws `IllegalThreadStateException`.

**If they ask more:** To see this, I can print `Thread.currentThread().getName()` inside `run()`. With `start()`, I see a new thread name. With `run()`, I see `main`.

**⭐ Q5. What are the states of a thread?**
A thread has six states. They are NEW, RUNNABLE, BLOCKED, WAITING, TIMED_WAITING and TERMINATED.

NEW means the thread is created but not started. RUNNABLE means it's running, or ready to run. BLOCKED means it's waiting to get a synchronized lock. WAITING means it waits with no time limit, like after `wait()` or `join()`. TIMED_WAITING is the same but with a time limit, like after `sleep()`. TERMINATED means it has finished.

**If they ask more:** A terminated thread can't be started again. I can see the state with `thread.getState()`. In a thread dump, I can see these states, and that helps to find deadlocks.

**⭐ Q6. What is the difference between sleep() and wait()?**
`sleep()` is a static method of `Thread`. It pauses the current thread for some time. It doesn't release the lock.

`wait()` is a method of `Object`. I must call it inside a synchronized block. It releases the lock, and the thread waits. A sleeping thread wakes up after the time ends. A waiting thread wakes up on `notify()`, `notifyAll()` or a timeout.

So I use `sleep()` to pause, and `wait()` for communication between threads.

**If they ask more:** If I call `wait()` outside a synchronized block, it throws `IllegalMonitorStateException`. Both methods throw `InterruptedException`, so I must handle it.

**Q7. Why are wait() and notify() in the Object class and not in Thread?**
Because the lock belongs to an object, not to a thread. In Java, any object can be used as a lock. So any object needs its own `wait()` and `notify()` methods.

A thread waits on a particular object's lock. Another thread then calls `notify()` on the same object. If these methods were in `Thread`, this would not make sense.

**Q8. Why should wait() be called inside a while loop?**
Because a thread can wake up without any notify. This is called a spurious wakeup. It's rare, but it can happen.

Also, the condition may change again before the thread gets the lock back. For example, another thread may take the item first. So the thread should check the condition again after waking up. That's why I write `while (!condition) { wait(); }`, and not an `if`.

**Q9. What do join() and interrupt() do?**
`join()` makes the current thread wait until another thread finishes. For example, if the main thread calls `t1.join()`, it waits until `t1` is done.

`interrupt()` politely asks a thread to stop. It only sets a flag. If that thread is sleeping or waiting, it gets an `InterruptedException`. The thread itself decides how to stop. So the code inside should check `isInterrupted()`, or handle the exception.

**If they ask more:** When I catch `InterruptedException`, I shouldn't ignore it. Either I stop the work, or I call `Thread.currentThread().interrupt()` to set the flag again.

**⭐ Q10. What is a race condition?**
A race condition is when two threads change the same data at the same time. The result depends on which thread runs first. So it's not predictable.

For example, `count++` looks like one step, but it's three steps. Read, add one, and write. Two threads can read the same value. Then both write the same new value, and one update is lost.

To fix it, I use `synchronized`, a lock, or an atomic class like `AtomicInteger`.

**If they ask more:** Race conditions are hard to find, because the bug shows up only sometimes. The best way is to avoid shared mutable data. I use immutable objects or thread-safe classes when I can.

**⭐ Q11. What does synchronized do? Which is better, a synchronized method or a block?**
`synchronized` makes sure only one thread at a time runs that code. It uses the object's lock. It also makes the changes visible to other threads, after the lock is released.

I can use it on a method, or on a block. A synchronized block is usually better. It locks only the lines that need it, so threads wait less. I can also choose the lock object, like a private final object.

`synchronized (lock) { count++; }`

**If they ask more:** A synchronized method locks the whole method, and it uses `this` as the lock. A public lock object is risky, because outside code can lock it too. So I use a private lock object.

**Q12. What is the difference between an object lock and a class lock?**
A synchronized instance method locks the current object, `this`. So two threads using different objects don't block each other.

A static synchronized method locks the class object, like `MyClass.class`. So there's only one lock for the whole class. Instance locks and class locks are separate. A thread holding one doesn't block a thread that needs the other.

**⭐ Q13. What is volatile? Does it make count++ thread-safe?**
`volatile` makes sure every thread reads the latest value from main memory. So a change by one thread is visible to all other threads. It also stops some reordering of instructions.

But it doesn't make `count++` thread-safe. That's still three steps, so two threads can still lose an update. `volatile` gives visibility, but not atomicity.

I use `volatile` for simple flags, like `volatile boolean running`. For counters, I use `AtomicInteger` or `synchronized`.

**If they ask more:** A volatile variable has no lock, so threads never block. It's good when one thread writes and others only read. If the new value depends on the old value, like `count++`, I need an atomic class.

**⭐ Q14. What are atomic classes and how do they work?**
Atomic classes, like `AtomicInteger`, `AtomicLong` and `AtomicBoolean`, give thread-safe operations without locks. They use CAS, which means compare-and-swap.

CAS updates the value only if it's still the expected value. If another thread changed it, the update fails. Then the code reads the new value and tries again. So no thread blocks, and it's fast when contention is low.

In my AI project, I used an `AtomicBoolean` flag, so the LLM call never retries after the output has reached the user.

**If they ask more:** For a counter with very high contention, `LongAdder` is faster than `AtomicLong`. CAS has a downside too. If many threads keep failing and retrying, the CPU is wasted.

**⭐ Q15. What is the difference between synchronized and ReentrantLock?**
`synchronized` is simple. It locks and unlocks by itself, even when an exception happens. `ReentrantLock` needs a manual `unlock()`, and I must put it in a `finally` block.

But `ReentrantLock` gives more features. I can use `tryLock()` with a timeout. I can interrupt a waiting thread. I can ask for a fair lock, which gives the lock to the thread that waited the longest. It also supports many conditions. A fair lock is a bit slower.

So I use `synchronized` for simple cases, and `ReentrantLock` when I need these features.

**If they ask more:** Both are reentrant. This means a thread that holds the lock can take it again without blocking itself. Also, `ReentrantReadWriteLock` allows many readers at once, and only one writer.

**⭐ Q16. What is a deadlock and how do you prevent it?**
A deadlock is when two threads wait for each other forever. For example, thread 1 holds lock A and wants lock B. Thread 2 holds lock B and wants lock A. Both are stuck.

To prevent it, I make all threads take locks in the same order. I can use `tryLock()` with a timeout, so a thread gives up. I also keep the locks short, and I avoid nested locks.

To find a deadlock, I take a thread dump with `jstack`. It shows the deadlock and the threads involved.

**If they ask more:** The four conditions of a deadlock are mutual exclusion, hold and wait, no preemption and circular wait. If I break any one of them, the deadlock can't happen. Taking locks in a fixed order breaks the circular wait.

**Q17. What are starvation and livelock?**
Starvation is when a thread never gets the lock or the CPU time, because other threads keep taking it. For example, low priority threads in a busy system. A fair lock helps to avoid it.

Livelock is when threads are not blocked. They keep running and keep reacting to each other. But no real work gets done. It's like two people in a corridor, who both keep stepping aside in the same direction.

**⭐ Q18. Why should we use a thread pool instead of creating new threads?**
Creating a thread is costly. Each thread uses memory for its stack. Too many threads can use all the memory, and the CPU wastes time on context switching.

A thread pool keeps a fixed set of threads and reuses them. New tasks wait in a queue, and a free thread takes the next one. So we save the creation cost, and we also control the number of threads.

In Spring Boot, the web server and `@Async` already use thread pools.

**If they ask more:** A pool also gives a place to handle limits. When the queue is full, I can reject tasks, or slow down the caller. Without a pool, a spike of requests can crash the app.

**Q19. What types of thread pools does Executors provide?**
The `Executors` class gives a few types. A fixed thread pool has a set number of threads. A cached thread pool creates new threads when needed, and removes idle ones. A single thread executor runs tasks one by one, in order. A scheduled thread pool runs delayed or repeated tasks.

Java 21 also adds `newVirtualThreadPerTaskExecutor()`, which creates a virtual thread for each task.

In production, I prefer `ThreadPoolExecutor` with a bounded queue. A fixed pool has an unlimited queue, and a cached pool has no limit on threads. Both can cause memory problems.

**If they ask more:** I also give the threads a clear name with a `ThreadFactory`. It makes the logs and the thread dumps easy to read. And I choose a rejection policy on purpose.

**⭐ Q20. What is the difference between submit() and execute()?**
`execute()` takes a `Runnable` and returns nothing. If the task fails, the exception becomes an uncaught exception on that thread. It's printed in the logs.

`submit()` takes a `Runnable` or a `Callable`, and it returns a `Future`. If the task fails, the exception is kept inside the Future. I see it only when I call `get()`. It comes as an `ExecutionException`.

So if I use `submit()` and never call `get()`, the error is silently lost. That's a common mistake.

**If they ask more:** To be safe, I catch and log exceptions inside the task itself. Or I use `CompletableFuture` with `exceptionally`, so errors are always handled.

**Q21. What is the difference between shutdown() and shutdownNow()?**
`shutdown()` stops taking new tasks. But it finishes the tasks that are already running or in the queue. It doesn't wait by itself.

`shutdownNow()` tries to stop right now. It interrupts the running tasks, and it returns the list of tasks that never started.

I usually call `shutdown()`, then `awaitTermination()` with a timeout. If it times out, I call `shutdownNow()`.

**⭐ Q22. How do you decide the size of a thread pool?**
It depends on the type of work. For CPU-bound work, I use about the number of CPU cores. More threads don't help, because they only add context switching.

For I/O-bound work, like DB or API calls, I use more threads. They spend most of the time waiting. A common formula is cores times (1 + wait time / compute time).

For example, with 8 cores, where the wait time is 4 times the compute time, I'd start with about 40 threads. Then I tune it with a load test.

**If they ask more:** The size of the connection pool also matters. If my pool has 100 threads, but the DB pool has only 10 connections, the threads just wait. So I match them. Also, I monitor the queue size and the rejected tasks.

**Q23. What happens when a ThreadPoolExecutor is full?**
`ThreadPoolExecutor` follows a clear order. A new task first goes to a core thread, if one is free or the core size isn't reached. If all core threads are busy, the task goes to the queue.

If the queue is full, the pool creates extra threads, up to the max size. If the max is also reached, the task is rejected.

The default policy throws a `RejectedExecutionException`. `CallerRunsPolicy` runs the task on the caller's thread, and this slows down the caller. Other options are `DiscardPolicy` and `DiscardOldestPolicy`.

**If they ask more:** If the queue is unbounded, it never gets full. So the pool never goes above the core size, and the max size has no effect. That's why I use a bounded queue.

**⭐ Q24. What is the difference between Future and CompletableFuture?**
A `Future` is limited. `get()` blocks the thread. I can't chain steps, combine futures, add an error callback, or complete it manually.

`CompletableFuture` can do all of that. I can chain steps with `thenApply`. I can combine futures with `thenCombine`. I can handle errors with `exceptionally`. And I can complete it myself with `complete()`. It can also run without blocking.

I use `CompletableFuture` for async work, like calling many services in parallel.

**If they ask more:** `supplyAsync()` runs a task in the background, and it uses the common ForkJoinPool by default. For I/O tasks, I pass my own executor as the second argument.

**⭐ Q25. What is the difference between thenApply and thenCompose?**
Both are used to chain steps. `thenApply` is used when the function returns a normal value. It's like `map` in streams.

`thenCompose` is used when the function itself returns a `CompletableFuture`. It's like `flatMap`. If I use `thenApply` in that case, I get a nested future, `CompletableFuture<CompletableFuture<T>>`. With `thenCompose`, it's flattened.

For example, getting a user, and then calling another async method with the user id, needs `thenCompose`.

**If they ask more:** There are also `thenAccept`, which takes the result and returns nothing, and `thenRun`, which doesn't use the result. The `Async` versions, like `thenApplyAsync`, run the step on another thread.

**Q26. What is the difference between thenCombine and allOf?**
`thenCombine` joins the results of two independent futures into one result. For example, I get a user and an order in parallel, and then I combine them.

`allOf` waits for many futures to finish. But it returns `CompletableFuture<Void>`, so it has no results. After it completes, I read each result from its own future, with `join()`. `anyOf` is similar, but it completes when the first future finishes.

**Q27. How do you handle exceptions and timeouts in CompletableFuture?**
`exceptionally` runs only when there's an error. It gets the exception, and it returns a fallback value.

`handle` always runs. It gets both the result and the exception, and one of them is null. `whenComplete` is similar, but it doesn't change the result.

For timeouts, from Java 9, `orTimeout()` fails the future with a `TimeoutException` after the given time. `completeOnTimeout()` completes it with a default value instead.

**If they ask more:** In Java 8, there's no built-in timeout. I'd use `future.get(10, TimeUnit.SECONDS)` and catch `TimeoutException`. Also, if a stage fails, the exception comes wrapped in a `CompletionException`.

**⭐ Q28. Have you used CompletableFuture in a real project?**
Yes. In the plant logistics project, I built a request-reply over Kafka. The central server sends a command with a unique correlation ID. It stores a `CompletableFuture` in a `ConcurrentHashMap`, with that ID as the key.

The plant server sends the command to the hardware. Then it replies with the same ID. The central Kafka consumer finds the future in the map and completes it with success or failure. So the API returns the real hardware result.

If no reply comes in 10 seconds, the future times out, and it's removed from the map. Replies usually take 5 to 7 seconds.

**If they ask more:** The API thread puts the future, and the Kafka consumer thread completes it. That's why I used a `ConcurrentHashMap`. Removing the entry on timeout is important. Otherwise, the map keeps growing, and it's a memory leak.

**Q29. Why did you use an in-memory map for pending requests? What if there are many instances?**
The central server runs as a single instance. So the reply always comes back to the same instance that holds the future. An in-memory map is simple and fast, and it's enough for this case.

If we had many instances, the reply could reach a different instance. That instance wouldn't have the future. Then I'd use a separate reply topic for each instance. Or I'd add the instance id to the message. The other way is to keep the state in a shared store like Redis.

**If they ask more:** The in-memory map is lost on restart. That's fine here, because the pending requests are short, only 10 seconds. The caller just gets a timeout and can try again.

**Q30. What is the difference between CountDownLatch and CyclicBarrier?**
With `CountDownLatch`, one or more threads wait until a count reaches zero. Other threads call `countDown()` to reduce the count. It can be used only once. The count can't be reset.

With `CyclicBarrier`, a group of threads wait for each other at one point. When all have arrived, they all continue together. It can be reused, so it's called cyclic.

For example, I use a `CountDownLatch` to wait for 3 services to start. I use a `CyclicBarrier` when threads work in rounds.

**Q31. What is a Semaphore?**
A `Semaphore` limits how many threads can use something at the same time. It holds a number of permits. A thread takes a permit with `acquire()`. It gives it back with `release()`. If no permit is free, the thread waits.

For example, I can allow only 5 parallel calls to an external API, with `new Semaphore(5)`. I always call `release()` in a `finally` block.

**⭐ Q32. What is ThreadLocal? What is the risk?**
`ThreadLocal` gives each thread its own copy of a variable. So no lock is needed. I use it for request data, like the current user or a request id. Spring Security uses it to hold the security context.

The risk is with thread pools. The threads are reused. If I don't call `remove()` after the request, the next request on the same thread can see the old data. It can also cause a memory leak.

So I always call `remove()` in a `finally` block.

**If they ask more:** `ThreadLocal` doesn't pass the value to child threads or to other threads in async code. For that, there are `InheritableThreadLocal` and, in Java 21, scoped values as a preview feature. With virtual threads, I should avoid heavy `ThreadLocal` data.

**⭐ Q33. How do you implement producer-consumer in Java?**
I use a `BlockingQueue`, like `ArrayBlockingQueue`. The producer calls `put()`. It waits if the queue is full. The consumer calls `take()`. It waits if the queue is empty.

The queue handles all the waiting and the locking. So I don't need `wait()` and `notify()`. It's safe and simple. The bounded size also gives back pressure, so a fast producer can't fill the memory.

**If they ask more:** Before this, we used `wait()` and `notify()` with a `while` loop. It's easy to get wrong. A Kafka topic works in the same way at a larger scale. The producer and the consumer are separate, and the topic is in the middle.

**⭐ Q34. What are virtual threads? When should you use them?**
Virtual threads came in Java 21. They're lightweight threads, managed by the JVM, not by the operating system. A normal thread is heavy, so we can have only a few thousand. We can have millions of virtual threads.

When a virtual thread blocks on I/O, the JVM frees its carrier thread to run other work. So they're good for I/O-heavy tasks, like many API calls. They're not good for CPU-heavy work. We also don't pool them. We create a new one for each task.

In my AI project, the LLM stream watchdog runs on a virtual thread.

**If they ask more:** In Java 21, a virtual thread can get pinned to its carrier thread, if it blocks inside a `synchronized` block. So for long blocking code, I prefer `ReentrantLock`. In Spring Boot 3.2 and above, I can turn them on with `spring.threads.virtual.enabled=true`.

**⭐ Q35. How does @Async work in Spring? What are the common mistakes?**
With `@EnableAsync` on a config class, a method marked `@Async` runs on a thread from a task executor. So the caller doesn't wait. The method should return void or a `CompletableFuture`.

It works through a Spring proxy. So if I call the method from the same class, it won't be async. Also, the method must be public. Exceptions from void methods don't reach the caller. I need an `AsyncUncaughtExceptionHandler` to log them.

I also define my own `ThreadPoolTaskExecutor` with clear limits. In my bidding module, invitation emails are sent with `@Async`, so the API doesn't wait for the email.

**If they ask more:** `@Transactional` and `@Async` don't share the same transaction, because the async method runs on another thread. Also, `ThreadLocal` data like the security context is not passed by default.

**Q36. What is the difference between fixedRate and fixedDelay in @Scheduled?**
`fixedRate` counts the time from the start of the last run. So the job starts every N milliseconds. `fixedDelay` counts the time from the end of the last run. So there's always a fixed gap between two runs.

For example, with `fixedRate = 10000` and a job that takes 3 seconds, the next run starts 7 seconds after the first ends. With `fixedDelay = 10000`, it starts 10 seconds after the first ends.

Also, Spring Boot's default scheduler has only one thread. So a long job can delay the others.

**If they ask more:** I can increase the pool with `spring.task.scheduling.pool.size`. Or I can define my own `TaskScheduler`. In an app with many instances, a `@Scheduled` job runs in every instance. So I need a lock, like ShedLock or a Redis lock.

**⭐ Q37. How did you schedule reminder emails in your bidding module?**
A `@Scheduled` job runs every 10 minutes. It uses a `ThreadPoolTaskScheduler` with a pool size of 10. It schedules each reminder email to be sent 10 minutes before the bid starts.

Scheduled tasks live in memory. So they're lost when the app restarts. That's why the same logic also runs at startup, with `@PostConstruct`. It schedules the pending reminders again.

So the reminders are not lost after a restart or a deploy.

**If they ask more:** A better design for a bigger system is to keep the jobs in a database, with a tool like Quartz. Then a restart or many instances are handled properly. For our load, the in-memory scheduler with the startup re-schedule was simple and enough.
