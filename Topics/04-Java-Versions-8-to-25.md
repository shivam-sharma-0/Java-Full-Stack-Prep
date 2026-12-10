# 04 — Java 8 to 25: which feature came when

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. How Java releases work

Until Java 9, a new Java version came every two or three years, and each one was very big. Since Java 10, a new version comes every six months, in March and September. The features are smaller, but they arrive faster. Some versions are called LTS, which means Long-Term Support. These versions get updates and security fixes for many years, so companies use only LTS versions in production. The LTS versions are 8, 11, 17, 21 and 25. Since Java 17, a new LTS comes every two years. Many features first come as a preview. A preview feature is almost ready but not final, so you must use the `--enable-preview` flag to try it. It can change in the next version, or even be removed. An incubator feature is even more experimental, and it comes in a separate module. So one feature often stays in preview for two or three versions, and then it becomes final. In an interview, always say the version where the feature became final. You can say, "Since Java 10, a new version comes every six months. Companies use the LTS versions in production: 8, 11, 17, 21 and now 25."

---

### 2. The LTS versions at a glance

Java 8 is the first LTS you need to know, and it came in March 2014. It brought lambdas, the Stream API, `Optional`, default methods and the new `java.time` API. Java 11 came in September 2018. It brought the HTTP Client, new String methods like `isBlank`, `strip` and `repeat`, and the ability to run a file with `java Hello.java`. Java 17 came in September 2021. It made sealed classes final, and it includes records and text blocks, which came in versions 16 and 15. It is also the minimum version for Spring Boot 3. Java 21 came in September 2023. It brought virtual threads, pattern matching for switch, record patterns and sequenced collections. Java 25 came in September 2025. It brought scoped values, compact source files with `void main()`, flexible constructor bodies and compact object headers.

---

### 3. Java 8 (March 2014, LTS): the biggest change

Java 8 gave Java a functional style, and many companies still run on it. Before Java 8, passing a small piece of behaviour meant writing a long anonymous class. Lambdas, like `(a, b) -> a + b`, made that one line. A lambda needs a type, so Java added functional interfaces, which have only one abstract method, like `Predicate` and `Function`. Method references like `String::toUpperCase` made lambdas even shorter. The Stream API, like `list.stream().filter().map().collect()`, fixed the problem of long and error-prone loops for processing data. `Optional` was added so a value can be present or missing, which helps with `NullPointerException` and the endless `if (x != null)` checks.

Java 8 also added default and static methods in interfaces. Before this, adding a new method to an old interface broke every class that used it, and now the new method can have a body. The new `java.time` API with `LocalDate`, `LocalDateTime` and `Instant` replaced the old `Date` and `Calendar`, which were mutable, not thread-safe, and counted months from 0. `CompletableFuture` came for chaining async work, because `Future.get()` blocked and could not be chained. And Metaspace replaced PermGen, which used to fill up and give `OutOfMemoryError: PermGen space`. In my company, PLMS and the bidding system run on Java 8, and in the bidding module I used streams, `computeIfAbsent`, `Optional` and `Instant`. For more detail, see 02-Java8-Features.md.

---

### 4. Java 9 (Sept 2017)

Java 9 brought the module system, called JPMS. With a file called `module-info.java`, a module says which packages it shows to others. This was needed because the JDK was huge, and anyone could use its internal classes. It also added factory methods like `List.of(1, 2)`, `Set.of()` and `Map.of()`, because making a small immutable list used to take three or four lines. `List.of()` is fully immutable and does not allow `null`, but `Arrays.asList()` has a fixed size and still lets you change items with `set()`. JShell let you try Java from the command line, so you no longer needed a full class to test one line. Interfaces got private methods, so default methods could share common code. Streams and `Optional` got small helpers like `takeWhile`, `dropWhile` and `ifPresentOrElse`. G1 became the default garbage collector, because long pauses on a big heap were a problem. And compact strings let Latin-1 text use 1 byte per character, so strings take about half the memory.

---

### 5. Java 10 (March 2018)

Java 10 brought `var`, which lets the compiler find the type of a local variable by itself. This saves you from writing a long type two times. It works only for local variables, not for fields or method parameters. Do not use it when the type is not clear, like `var x = service.get();`. Java 10 also added `List.copyOf()` and `Collectors.toUnmodifiableList()`. One more important change was container awareness. Before, the JVM looked at the memory of the whole machine to set the heap, so a Docker container could get killed. Now the JVM understands the memory and CPU limits of the container.

```java
var map = new HashMap<String, List<Order>>();   // no need to repeat the type
```

---

### 6. Java 11 (Sept 2018, LTS)

Java 11 is an LTS version. It added a new HTTP Client in `java.net.http`, with HTTP/2 and async support, because the old `HttpURLConnection` was very hard to use. It added String methods like `isBlank()`, `strip()`, `lines()` and `repeat(n)`, so you do not need a utility library for small jobs. `strip()` is better than `trim()` because `trim()` removes only normal spaces, while `strip()` also removes Unicode whitespace. `Files.readString()` and `writeString()` let you read or write a file in one line. You can run a small program with `java Hello.java`, without running `javac` first. `var` can also be used in lambda parameters, so you can put annotations on them. ZGC and Epsilon came as experimental garbage collectors, and ZGC is made for very short pauses. Java 11 also removed some things. The Java EE modules, like JAXB and JAX-WS, and CORBA were removed, and JavaFX was separated from the JDK. So when you move from Java 8 to 11, code that uses JAXB needs a separate dependency.

---

### 7. Java 12 to 16 (2019–2021): new language features

These versions are not LTS, but many useful features came in them, and you get all of them in Java 17. Switch expressions became final in Java 14. A `switch` can now return a value with `->`, and this removes the bug where you forget `break` and the code falls through. Helpful NullPointerException also became final in 14 and is on by default from 15. The error now tells you which variable was null, so in `a.b().c()` you no longer have to guess. Text blocks became final in 15. With `"""` you can write a multi-line string, and you no longer need a jungle of `\n` and `+` in SQL or JSON. ZGC and Shenandoah became production-ready in 15, and they are low-pause collectors for big heaps. Records became final in 16. A line like `record User(String name, int age) {}` gives you the constructor, getters, `equals`, `hashCode` and `toString`, so a DTO needs no boilerplate. Pattern matching for `instanceof` also became final in 16, so after `if (obj instanceof String s)` you do not need to cast again. Also in 16, `Stream.toList()` replaced the longer `.collect(Collectors.toList())`. There were small extras too, like `Collectors.teeing` and `String.indent()` in 12. The Nashorn JavaScript engine was removed in 15.

```java
String type = switch (day) {
    case SATURDAY, SUNDAY -> "Weekend";
    default -> "Weekday";
};
```

```java
String sql = """
    SELECT * FROM bids
    WHERE status = 'A'
    """;
```

---

### 8. Java 17 (Sept 2021, LTS)

Java 17 is an LTS version, and it is one of the most important. Sealed classes became final in it. With `sealed interface Shape permits Circle, Square`, you decide exactly which classes can extend a type. Before this, either anyone could extend a class or nobody could. Strong encapsulation also came in. The internal classes of the JDK, like `sun.misc`, are now closed to reflection. Before this, libraries used these internal APIs and broke when you upgraded. A new `RandomGenerator` interface gave one common way to use different random algorithms. Pattern matching for switch was only a preview in 17, and it became final in 21. The biggest reason Java 17 matters is that Spring Boot 3 needs Java 17 as the minimum, so many companies moved from 8 or 11 straight to 17. It also includes records (16), text blocks (15), switch expressions (14) and helpful NPE (14).

---

### 9. Java 18 to 20 (2022–2023)

These versions are not LTS, but a few things are good to know. In Java 18, UTF-8 became the default encoding. Before this, Windows used a different encoding, and reading files with special characters could break. Java 18 also added a simple web server called `jwebserver`, and `finalize()` was deprecated for removal. In Java 19, virtual threads came for the first time as a preview, and `HashMap.newHashMap(n)` was added. Java 20 mostly gave the next round of previews, like virtual threads, record patterns and scoped values.

---

### 10. Java 21 (Sept 2023, LTS): the biggest release after Java 8

Java 21 is an LTS version, and the most important feature is virtual threads. A normal thread is an operating system thread, and it is heavy, with about 1 MB of stack. So a server can create only a few thousand of them, and with thousands of requests, the threads run out. A virtual thread is made and managed by the JVM, and it is very cheap, so you can create hundreds of thousands of them. When a virtual thread waits for a network or database call, the JVM runs another virtual thread in its place. So you can write simple blocking code and still handle many requests at the same time, without reactive code. In Spring Boot 3.2 and above, you turn it on with `spring.threads.virtual.enabled=true`. Remember that virtual threads do not make CPU-heavy work faster. They help only when a thread spends most of its time waiting, for network, database or files.

Java 21 also made pattern matching for switch final, so you can write `case Integer i when i > 0 ->` instead of a long `if-else instanceof` chain. Record patterns let you take the values out of a record in one step, like `o instanceof Point(int x, int y)`. Sequenced collections added `getFirst()`, `getLast()` and `reversed()`, because every collection used to have a different way to get the first or last item. And generational ZGC keeps young and old objects apart, which gives better performance with less memory and short pauses. My AI project, Rendra, runs on Java 21, and its LLM stream watchdog runs on a virtual thread, because it spends most of its time waiting.

```java
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    executor.submit(() -> callApi());
}
```

```java
String describe(Object o) {
    return switch (o) {
        case Integer i when i > 0 -> "positive number";
        case String s -> "text: " + s;
        case null -> "null value";
        default -> "something else";
    };
}
```

---

### 11. Java 22 to 24 (2024–2025)

Java 22 made unnamed variables final. If you must declare a variable but you do not use it, you can name it `_`, like `catch (Exception _)` or `case Point(int x, _)`. Java 22 also made the Foreign Function and Memory API final, which lets Java call C libraries safely, because JNI was hard and unsafe. And you can launch a program made of several source files with `java Main.java`, so small projects do not need a build tool. Java 23 added Markdown in Javadoc comments with `///`, because HTML tags made Javadoc hard to read. Generational ZGC also became the default mode of ZGC in 23. Java 24 made Stream Gatherers final. With `stream.gather(...)`, you can write your own intermediate step, like windows of three, which was not possible with only `filter` and `map`. Java 24 also fixed an important problem with virtual threads. In Java 21, a virtual thread that blocked inside `synchronized` got pinned to its carrier thread, and now it can release the carrier thread. Java 24 started ahead-of-time class loading, which makes big apps start faster. It also added post-quantum crypto algorithms, ML-KEM and ML-DSA, to protect against future quantum computers. String templates were a preview in 21 and 22 but were removed in 23, so if someone asks, say that they never became final.

```java
List<List<Integer>> groups = Stream.of(1, 2, 3, 4, 5, 6)
        .gather(Gatherers.windowFixed(3))
        .toList();   // [[1, 2, 3], [4, 5, 6]]
```

---

### 12. Java 25 (Sept 2025, LTS): the new LTS

Java 25 is the newest LTS. Compact source files and instance main methods let a beginner write just `void main() { IO.println("Hi"); }`, without a class, because `public static void main(String[] args)` was hard to understand at the start. Flexible constructor bodies let you do validation or a calculation before `super(...)`, while before this, `super()` had to be the first line. Scoped values are a better version of `ThreadLocal`. A `ThreadLocal` is mutable, it can leak, and it is costly with millions of virtual threads. Module import declarations, like `import module java.base;`, bring many imports in one line. Compact object headers make the header of every object smaller, which saves memory, especially for small objects. Generational Shenandoah became a production feature. AOT method profiling uses the profile of an earlier run, so the JIT warms up faster after startup. A Key Derivation Function API was added for making secure keys from passwords or other keys. Structured concurrency, primitive types in patterns and stable values are still in preview, and the 32-bit x86 port was removed.

```java
void main() {
    IO.println("Hello from Java 25");
}
```

```java
public Employee(String name, int salary) {
    if (salary < 0) throw new IllegalArgumentException("salary");   // validation before super
    super(name);
}
```

```java
static final ScopedValue<String> USER = ScopedValue.newInstance();

ScopedValue.where(USER, "shivam").run(() -> service.process());   // inside, USER.get() = "shivam"
```

---

### 13. The journey of the garbage collector

In Java 8, the default collector was Parallel GC, and Metaspace replaced PermGen. In Java 9, G1 became the default. In Java 11, ZGC came as experimental, and so did Epsilon, a collector that does nothing and is used for testing. In Java 14, the old CMS collector was removed. In Java 15, ZGC and Shenandoah became production-ready. In Java 21, generational ZGC came, and in Java 23 it became the default mode of ZGC. In Java 24, the non-generational ZGC was removed. In Java 25, generational Shenandoah became a production feature, and compact object headers came. The simple rule is that for normal apps, the default G1 is fine. If you need a very big heap with very short pauses, use ZGC.

---

### 14. Upgrading from Java 8 to 17 or 21: what problems come

The first problem is the removed Java EE modules in Java 11. If you used JAXB or JAX-WS, you must add them as separate dependencies. The second is strong encapsulation in 16 and 17. Old libraries that use JDK internals through reflection can break, like old versions of Lombok or Mockito, so you must use newer versions of the libraries. The third is Spring Boot 3. It needs Java 17, and you must also change the `javax.*` packages to `jakarta.*`, for example `javax.persistence` to `jakarta.persistence`. The fourth is that build tools and plugins, like the Maven compiler plugin and Lombok, need newer versions. The fifth is that old JVM flags, like the CMS ones, are gone, so check your startup scripts. The last one is the default encoding, which changed to UTF-8 in Java 18, so the way files are read can change. The best way is to go step by step. First update the libraries and run all tests, then change the Java version, then move to Spring Boot 3 and jakarta, and test after every step. PLMS runs in 30 plants and works with hardware, so an upgrade of a system like that must be done carefully, step by step, with full testing.

---

### 15. Which version for a new project today?

For a new project, choose Java 21 or Java 25, because both are LTS. Java 25 is the newest LTS, so use it if your team's libraries and tools are ready. If not, use Java 21, which is very stable and common. Spring Boot 3 runs on Java 17 and above, and Spring Boot 4 also keeps Java 17 as the minimum, but both work best with newer Java versions. Java 8 should stay only in old systems, and you should not use it in a new project.

---

### Quick revision

- LTS: 8 (2014), 11 (2018), 17 (2021), 21 (2023), 25 (2025). A new version every six months since Java 10.
- Java 8: lambda, streams, Optional, default methods, java.time, CompletableFuture.
- Java 9: modules, `List.of()`, JShell, G1 default.
- Java 10: `var`, container awareness.
- Java 11: HTTP Client, String methods, `java Hello.java`, JAXB removed.
- Java 14: switch expressions, helpful NPE. Java 15: text blocks.
- Java 16: records, `instanceof` pattern, `toList()`.
- Java 17: sealed classes, strong encapsulation, Spring Boot 3 minimum.
- Java 21: virtual threads, switch patterns, record patterns, sequenced collections.
- Java 22: `_` unnamed variables, FFM API.
- Java 24: stream gatherers, virtual threads without pinning.
- Java 25: `void main()`, code before `super()`, scoped values, compact object headers.
- A preview feature needs `--enable-preview`. Always say the final version.

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What are the LTS versions of Java, and why do they matter?**
LTS means Long-Term Support. These versions get security fixes and updates for many years. So companies use only LTS versions in production. The LTS versions are 8, 11, 17, 21 and 25.

Since Java 10, a new version comes every six months, in March and September. The non-LTS versions get support only for six months, until the next one comes. Since Java 17, there's a new LTS every two years.

So when a company plans an upgrade, it usually goes from one LTS to the next. For example, from 8 to 17, or from 17 to 21.

**If they ask more:** Non-LTS versions are still useful to try new features early. Many features start as previews there and become final in a later version.

**⭐ Q2. What are the main features of Java 8?**
Java 8 was a big change. It brought a functional style to Java. The main features are lambda expressions, functional interfaces, the Stream API and method references.

It also added `Optional` to handle missing values, default and static methods in interfaces, and the new `java.time` API with `LocalDate` and `Instant`. `CompletableFuture` came for async programming. And Metaspace replaced PermGen.

In my company, PLMS and the bidding system run on Java 8. I use streams, `Optional` and `Instant` there every day.

**If they ask more:** Default methods were added so the Java team could add methods like `forEach` and `stream` to old interfaces, without breaking every class that implements them.

**⭐ Q3. Why were lambdas and streams added? What problem did they solve?**
Before Java 8, passing behaviour meant writing an anonymous class. Even for a small comparator, it took five or six lines. Lambdas made it one line.

Streams solved the problem of processing collections with loops. With a loop, I write how to do it step by step, and it's easy to make mistakes. With a stream, I just say what I want: filter, map, group, collect.

For example, `orders.stream().filter(o -> o.isActive()).map(Order::getId).toList()`. It's short and easy to read. Streams can also run in parallel with very little change.

**If they ask more:** Streams are lazy. Nothing runs until a terminal operation like `collect` or `count` is called.

**Q4. What problem did the new Date/Time API solve?**
The old `Date` and `Calendar` classes were mutable, so they weren't thread-safe. `SimpleDateFormat` was also not thread-safe. And months started from 0, which caused bugs.

Java 8 added `java.time`. `LocalDate`, `LocalDateTime`, `Instant` and `ZonedDateTime` are immutable and thread-safe, and the API is much clearer. In my bidding module, bid start and end times are stored as `Instant`.

**Q5. What did Java 9 add?**
The biggest change was the module system. With `module-info.java`, a module says which packages it exports and what it needs. It also helped split the huge JDK into modules.

Java 9 also added factory methods like `List.of()` and `Map.of()`, JShell for trying code from the command line, and private methods in interfaces. G1 became the default garbage collector.

**Q6. How is List.of() different from Arrays.asList()?**
`List.of()` creates a fully immutable list. I can't add, remove or change any element, and it doesn't allow null. `Arrays.asList()` creates a fixed-size list. I can't add or remove, but I can change elements with `set()`, and it's backed by the array.

So for a constant list, I use `List.of()`.

**⭐ Q7. What is var, and when should you not use it?**
`var` came in Java 10. It lets the compiler find the type of a local variable from the right side. For example, `var map = new HashMap<String, List<Order>>()`. I don't have to repeat the long type.

It works only for local variables. I can't use it for fields, method parameters or return types. And Java is still statically typed. The type is fixed at compile time.

I don't use `var` when the type isn't clear from the right side. For example, `var result = service.process()` hides what `result` is, so it makes the code harder to read.

**If they ask more:** From Java 11, `var` can also be used in lambda parameters, mainly so we can put annotations on them.

**⭐ Q8. What's new in Java 11?**
Java 11 is an LTS version. It added a new HTTP Client in `java.net.http`, with HTTP/2 and async support. The old `HttpURLConnection` was hard to use.

It added useful String methods like `isBlank()`, `strip()`, `lines()` and `repeat()`. `Files.readString()` reads a whole file in one line. And I can run a single file directly with `java Hello.java`, without compiling it first.

It also removed some modules, like JAXB and JAX-WS. So when moving from Java 8 to 11, code that used JAXB needs a separate dependency.

**If they ask more:** `strip()` is better than `trim()` because it also removes Unicode whitespace, not just normal spaces.

**Q9. What is the HTTP Client in Java 11?**
It's a modern HTTP client built into the JDK, in `java.net.http`. It supports HTTP/2, and it can send requests both in a blocking way and asynchronously, with `CompletableFuture`.

Before this, we used `HttpURLConnection`, which needed a lot of code, or an outside library. In Spring apps, I still mostly use RestTemplate, WebClient or Feign.

**⭐ Q10. What are switch expressions?**
Switch expressions became final in Java 14. Now a `switch` can return a value, and I use the arrow `->` syntax.

```java
String type = switch (day) {
    case SATURDAY, SUNDAY -> "Weekend";
    default -> "Weekday";
};
```

With the arrow, there's no fall-through, so I don't need `break`. In the old switch, forgetting `break` was a common bug. Also, if I switch over an enum and cover every value, the compiler checks it, so I don't miss a case.

**If they ask more:** If a case needs more than one line, I use a block and return the value with `yield`.

**⭐ Q11. What are text blocks?**
Text blocks became final in Java 15. They let me write a multi-line string between three double quotes, `"""`.

Before this, a long SQL query or a JSON string needed `\n` and `+` on every line. It was hard to read and easy to break. With a text block, I write it exactly as it looks.

```java
String sql = """
    SELECT * FROM bids
    WHERE status = 'A'
    """;
```

**If they ask more:** Java removes the common indentation automatically, based on the closing `"""`.

**Q12. What are helpful NullPointerExceptions?**
They came in Java 14 and are on by default from Java 15. The error message now tells exactly which part was null. For example, it says `Cannot invoke "Address.getCity()" because the return value of "User.getAddress()" is null`.

Before this, in a chain like `user.getAddress().getCity()`, I had to guess which call returned null.

**⭐ Q13. What are records, and why were they added?**
Records became final in Java 16. A record is a short way to write an immutable data class. I write `record User(String name, int age) {}`, and Java creates the constructor, the accessors, `equals`, `hashCode` and `toString`.

Before records, a simple DTO needed private fields, a constructor, getters, `equals`, `hashCode` and `toString`. That was a lot of boilerplate, or we used Lombok.

The fields are final, so the object can't change. I use records for DTOs and for values I pass between layers.

**If they ask more:** A record can't extend another class, but it can implement interfaces. The accessors are named `name()`, not `getName()`.

**⭐ Q14. What is pattern matching for instanceof?**
It became final in Java 16. Earlier, after an `instanceof` check, I had to cast the object again.

```java
if (obj instanceof String s) {
    System.out.println(s.length());
}
```

Now the check and the cast happen together, and `s` is ready to use. It removes repeated code and the risk of a wrong cast.

**If they ask more:** Java 21 extended this idea to `switch`, so I can match many types in one clean switch.

**⭐ Q15. What are sealed classes, and what problem do they solve?**
Sealed classes became final in Java 17. A sealed class or interface decides exactly which classes are allowed to extend it, using `permits`.

```java
sealed interface Payment permits Card, Upi, Cash {}
```

Before this, either anyone could extend a class, or nobody could, with `final`. There was nothing in between. With sealed classes, I control the hierarchy.

It also helps with switch. If I switch over a sealed type and cover all the permitted classes, the compiler knows nothing is missing, so I don't need a `default`.

**If they ask more:** Each permitted class must be `final`, `sealed` or `non-sealed`.

**⭐ Q16. What's new in Java 17, and why is it important?**
Java 17 is an LTS version. It made sealed classes final, and it strongly encapsulated the JDK internals, so libraries can't use internal classes through reflection anymore. It also includes everything from 12 to 16, like records, text blocks, switch expressions and pattern matching for `instanceof`.

It's very important because Spring Boot 3 needs Java 17 as the minimum. So many companies moved straight from Java 8 or 11 to 17.

**If they ask more:** Moving to Spring Boot 3 also means changing `javax.*` packages to `jakarta.*`, for example `javax.persistence` to `jakarta.persistence`.

**⭐ Q17. What's new in Java 21?**
Java 21 is an LTS version, and it's the biggest release after Java 8. The most important feature is virtual threads. They're lightweight threads managed by the JVM, so we can handle a huge number of requests with simple blocking code.

It also made pattern matching for switch final, and record patterns, which let me take values out of a record directly. Sequenced collections added `getFirst()`, `getLast()` and `reversed()` to lists, sets and maps that have an order. And ZGC became generational.

My AI project, Rendra, is on Java 21, and I use a virtual thread for the LLM stream watchdog.

**If they ask more:** In Spring Boot 3.2 and above, I can turn on virtual threads with `spring.threads.virtual.enabled=true`.

**⭐ Q18. What problem do virtual threads solve?**
A normal Java thread is an operating system thread. It's heavy, with about 1 MB of stack, so a server can have only a few thousand. In a thread-per-request server, if many requests wait for the database or an API, all threads get busy and new requests wait.

A virtual thread is managed by the JVM and is very cheap, so we can create millions. When a virtual thread waits for I/O, the JVM takes it off the real thread and runs another one. So the real threads are never wasted on waiting.

The big benefit is that I can write simple blocking code and still get high throughput, without complex reactive code.

**If they ask more:** They don't help CPU-heavy work. And in Java 21, a virtual thread blocked inside `synchronized` could get pinned. Java 24 fixed that.

**Q19. What are sequenced collections?**
They came in Java 21. Before this, every collection had its own way to get the first or last element. For a List it was `list.get(list.size() - 1)`, and for a LinkedHashSet there was no easy way at all.

Now collections with an order, like List, Deque, LinkedHashSet and LinkedHashMap, share common methods: `getFirst()`, `getLast()`, `addFirst()`, `addLast()` and `reversed()`.

**Q20. What are record patterns and pattern matching for switch?**
Both became final in Java 21. Pattern matching for switch lets me switch on the type of an object, with conditions using `when`. For example, `case Integer i when i > 0 -> "positive"`. It replaces a long chain of `if-else instanceof`.

Record patterns let me take the values out of a record in the same step, like `case Point(int x, int y) -> x + y`.

**Q21. What are unnamed variables?**
They became final in Java 22. If I must declare a variable but I don't use it, I can name it `_`. For example, `catch (NumberFormatException _)` or `case Point(int x, _)`.

It makes it clear that the value is ignored on purpose, and it removes unused variable warnings.

**Q22. What are stream gatherers?**
They became final in Java 24. Before this, I could only use the fixed intermediate operations, like `filter`, `map` and `sorted`. If I needed something custom, like grouping elements into windows of three, it was hard.

With `stream.gather()`, I can add my own intermediate step. Java also gives ready ones, like `Gatherers.windowFixed(3)`, which turns 1 to 6 into `[[1, 2, 3], [4, 5, 6]]`.

**Q23. What changed for virtual threads in Java 24?**
In Java 21, if a virtual thread blocked inside a `synchronized` block, it got pinned to its carrier thread. The real thread stayed busy, so the benefit was lost. People had to replace `synchronized` with `ReentrantLock`.

Java 24 fixed this. Now a virtual thread can release its carrier thread even inside `synchronized`. So old code works well with virtual threads.

**⭐ Q24. What's new in Java 25?**
Java 25 is the newest LTS, released in September 2025. It made several features final.

Compact source files let me write a simple program with just `void main()` and `IO.println()`, without a class. Flexible constructor bodies let me run validation before calling `super()`. Before this, `super()` had to be the very first line. Scoped values became final. They're a safer and cheaper replacement for `ThreadLocal`, especially with virtual threads.

It also made compact object headers a normal feature, which saves memory. And it added ahead-of-time method profiling, so apps warm up faster after startup.

**If they ask more:** Structured concurrency is still a preview in Java 25. It's for running related tasks together and cancelling the rest if one fails.

**Q25. What is a preview feature?**
A preview feature is complete but not final yet. The Java team adds it so developers can try it and give feedback. To use it, I must compile and run with `--enable-preview`.

It can change, or even be removed, in later versions. For example, string templates were a preview in 21 and 22, and then they were removed in 23. So I don't use preview features in production code.

**Q26. What are scoped values, and how are they better than ThreadLocal?**
Scoped values became final in Java 25. They let me share a value, like the current user, with all the methods called inside a block, without passing it as a parameter.

`ThreadLocal` can do this too, but it's mutable, and if I forget to clear it, it leaks, especially with thread pools. A scoped value is immutable and is available only inside the block, so it can't leak. It's also cheap with millions of virtual threads.

**Q27. How has garbage collection changed from Java 8 to 25?**
In Java 8, the default was Parallel GC, and Metaspace replaced PermGen. In Java 9, G1 became the default. ZGC and Shenandoah came for very low pause times, and they became production-ready in Java 15. The old CMS collector was removed in Java 14.

Java 21 added generational ZGC, which became the default ZGC mode in 23. For most apps, I keep the default G1. I'd use ZGC for a very large heap that needs very short pauses.

**⭐ Q28. What problems do you face when upgrading from Java 8 to 17 or 21?**
The first problem is removed modules. JAXB and JAX-WS were removed in Java 11, so I have to add them as separate dependencies.

The second is strong encapsulation. Old libraries that used JDK internals through reflection, like old versions of Lombok or Mockito, can break. So I upgrade those libraries first. If we also move to Spring Boot 3, all `javax.*` imports change to `jakarta.*`. Old JVM flags, like CMS GC flags, also have to be removed from startup scripts.

I'd do it step by step: update libraries, run all tests, change the Java version, then the Spring Boot version, and test after every step.

**If they ask more:** From Java 18, UTF-8 is the default encoding. So code that reads files on Windows can behave differently, and that needs a test too.

**⭐ Q29. Your projects at work are on Java 8. Why, and what do you know about newer versions?**
Yes, PLMS and the bidding system run on Java 8. PLMS is a big system that runs in about 30 plants and talks to hardware. For a system like that, an upgrade needs careful testing of every module, so it isn't done quickly.

But I keep up with newer versions. My personal project, Rendra, is on Java 21. There I use a virtual thread for the LLM stream watchdog. I also know records, text blocks, switch expressions, pattern matching and sequenced collections.

So I'm comfortable on both sides: old production code on Java 8, and modern Java 21 code.

**If they ask more:** If we upgraded PLMS, I'd go to Java 17 or 21 step by step, starting with the libraries, then the Java version, then Spring Boot 3, with full testing after each step.

**Q30. Which Java version would you choose for a new project today?**
I'd choose an LTS version, Java 21 or Java 25. Java 25 is the newest LTS. If our libraries and tools fully support it, I'd use 25. Otherwise, I'd use 21, which is very stable and widely used.

Both work with Spring Boot 3 and Spring Boot 4, and both have virtual threads. I wouldn't start a new project on Java 8 or 11 today.
