# 02 — Java 8 Features

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Why Java 8 matters

Before Java 8, you had to write every step by hand. You ran a loop, added an if, and put items in a new list. This is called the imperative style. Java 8 brought the functional style, where you say what you want, and Java does the steps for you. The code becomes shorter and easier to read. The main features are lambda expressions, functional interfaces, method references, default and static methods in interfaces, the Stream API, Optional and the new Date and Time API. `CompletableFuture` also came in Java 8, and it is explained in the multithreading notes. The most useful ones in daily work are the Stream API with lambdas, and Optional, because it makes missing values clear. In my bidding module, I used streams to group supplier rows.

```java
// names of employees with salary above 50000, with no loop and no if
List<String> names = employees.stream()
        .filter(e -> e.getSalary() > 50000)
        .map(Employee::getName)
        .collect(Collectors.toList());
```

---

### 2. Lambda expression

A lambda is a short function without a name. You can pass it to a method like data. It is written as parameters, an arrow and a body, like `x -> x * 2`. A lambda can be used only where a functional interface is expected, which is an interface with one abstract method, like `Runnable` or `Comparator`. The lambda gives the body of that one method, and the compiler finds the parameter types by itself. For example, `list.forEach(x -> System.out.println(x))` is short, and before lambdas you had to write a whole anonymous class for this. A lambda can use a local variable from the outer method, but that variable must be effectively final. It means you never change it after you give it a value. The reason is that the lambda copies the value, and it may run later or on another thread. If the variable could change, the lambda and the method would see different values, and that would be confusing and unsafe. If you really need a changing value, use an array with one element or an `AtomicInteger`. Fields of a class are fine, because they are not local variables.

A lambda is different from an anonymous class in a few ways. A lambda is shorter and works only with functional interfaces. An anonymous class is longer, but it can implement an interface with many methods, and it can also extend a class. Inside a lambda, `this` means the outer class. Inside an anonymous class, `this` means the anonymous object itself. Also, an anonymous class creates its own class file, but a lambda does not.

```java
() -> System.out.println("Hi")           // no parameter
x -> x * 2                               // one parameter
(a, b) -> { int s = a + b; return s; }   // many statements need braces and return
```

---

### 3. Functional interface

A functional interface is an interface with exactly one abstract method. It can still have any number of default and static methods. Methods of `Object`, like `equals`, do not count. A lambda gives the body of that one method, and the compiler matches the lambda to the interface by itself. The `@FunctionalInterface` annotation is optional, but it is good to write it. It protects the interface, because if someone adds a second abstract method by mistake, the code will not compile. You can make your own functional interface too. Old interfaces like `Runnable`, `Callable` and `Comparator` are functional interfaces as well.

```java
@FunctionalInterface
interface Calculator { int calculate(int a, int b); }

Calculator add = (a, b) -> a + b;   // add.calculate(2, 3) gives 5
```

---

### 4. Predicate, Function, Consumer and Supplier

Java gives you ready-made functional interfaces in the package `java.util.function`, and four of them are the most important. `Predicate<T>` takes a value and returns true or false, so you use it for checks, like in `filter`. `Function<T, R>` takes a value and returns another value, so you use it to convert, like in `map`. `Consumer<T>` takes a value and returns nothing, so you use it for things like printing, like in `forEach`. `Supplier<T>` takes nothing and gives a value, so you use it to create something, like `() -> new ArrayList<>()`. There are two-input versions too, like `BiFunction` and `BiPredicate`. `UnaryOperator<T>` is a `Function` where the input and the output have the same type, like making a String uppercase. `BinaryOperator<T>` takes two values of the same type and returns the same type, like adding two numbers, and it is often used with `reduce`. These two are just shortcuts, so you do not write the type twice. You can also join them. A `Predicate` has `and`, `or` and `negate` to join checks, and a `Function` has `andThen` and `compose` to chain steps.

---

### 5. Method reference

When a lambda only calls one existing method, you can write it even shorter with the `::` symbol. For example, `list.forEach(System.out::println)` means the same as `x -> System.out.println(x)`. There are four types. The first one is a static method, like `Integer::parseInt`. The second one is a method of one particular object, like `System.out::println`. The third one is a method of any object of a type, like `String::toUpperCase`. The fourth one is a constructor, like `ArrayList::new`. The third type is the confusing one. In `String::toUpperCase`, the stream element itself becomes the object that calls the method, so it is the same as `s -> s.toUpperCase()`. Use a method reference when the lambda only passes its arguments to a method, because it makes the code clean.

---

### 6. Default and static methods in interfaces

Java 8 wanted to add new methods like `stream()` and `forEach()` to old interfaces like `Collection` and `Iterable`. If those methods were abstract, every class in the world that implements them would break. So Java added the default method, which is a method with a body inside the interface. Old classes get it for free, and they can still override it. This is called backward compatibility. A default method cannot use instance state, because an interface has no instance fields. A static method in an interface is a helper method that belongs to the interface, and you call it with the interface name, like `Comparator.naturalOrder()`. The classes that implement the interface do not inherit it. Since Java 9, an interface can also have private methods, so default methods can share common code.

Now think about a conflict. If a class implements two interfaces that have the same default method, the compiler gives an error, because Java does not know which one to use. This is the diamond problem. To fix it, the class must override the method, and inside it, you can call one version with `InterfaceName.super.methodName()`. There are two more rules. A method from a class always wins over an interface default method. And if one interface extends the other, the more specific one wins. So the error comes only when both are equal.

```java
interface A { default void hello() { System.out.println("A"); } }
interface B { default void hello() { System.out.println("B"); } }

class C implements A, B {
    public void hello() { A.super.hello(); }   // we choose the version of A
}
```

---

### 7. Stream API basics

A stream is a pipeline to process data, like a conveyor belt in a factory. At one station you remove the bad items (filter), at the next you paint them (map), and at the end you pack them in a box (collect). A stream is different from a collection. A collection stores data, but a stream does not store anything and only processes it. It does not change the source, and it gives a new result. A stream can be used only once. If you use it again after the terminal operation, you get an `IllegalStateException`. If you need it again, you make a new stream from the source, or you keep a `Supplier<Stream<T>>` and call `get()` each time. You can make a stream from a collection with `list.stream()`, from values with `Stream.of("a", "b")`, from an array with `Arrays.stream(arr)`, or from numbers with `IntStream.range(1, 5)`.

A pipeline has a source, then zero or more intermediate operations, and then one terminal operation. Intermediate operations, like `filter`, `map` and `sorted`, return a new stream, and they are lazy. Lazy means they do not run by themselves. Writing `filter` or `map` only builds a plan. Terminal operations, like `collect`, `forEach`, `count` and `reduce`, give the final result and really start the work. So without a terminal operation, nothing happens. Also, the elements go through the pipeline one by one, and each element passes all the steps before the next one starts. Because of this, operations like `findFirst`, `limit` and `anyMatch` can stop early, as soon as they have the answer. They are called short-circuit operations. For example, if you want the first match from a million items, Java stops at the first one. The exception is `sorted()`, which needs all the elements before it can start.

---

### 8. Intermediate operations

The `filter` operation keeps only the elements that pass a condition. The `map` operation changes each element into exactly one new element, so the number of elements stays the same. The `flatMap` operation changes each element into a stream, and then joins all those streams into one flat stream. For example, if you have a list of orders and each order has a list of items, `flatMap` gives you one flat list of all items, like `orders.stream().flatMap(o -> o.getItems().stream())`. If you use `map` here, you get a stream of lists, and not a stream of items. `flatMap` also helps with Optional, to avoid an `Optional<Optional<T>>`. The `distinct` operation removes duplicates using `equals()`. The `sorted` operation sorts by natural order or by a Comparator. The `limit(n)` and `skip(n)` operations take the first n items or skip them, and together they give you pagination, like `skip(page * size).limit(size)`. The `peek` operation lets you look in the middle of the pipeline, but use it only for debugging.

A classic question is the second highest salary. You take the salaries with `map`, call `distinct` so the same top salary is not counted twice, sort in reverse order, skip one, and take `findFirst`. The result is an Optional, because there may be no second salary if the list is small or all salaries are the same.

```javakjh
Optional<Double> second = employees.stream().map(Employee::getSalary)
        .distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst();
```

---

### 9. Terminal operations

The `forEach` operation runs an action on each element, and `count` gives the number of elements as a `long`. The `collect` operation puts the result into a List, Set or Map, and it is explained in the next section. The `min` and `max` operations return an Optional, because the stream may be empty. The `reduce` operation joins all the elements into one value, like a sum or a maximum. With an identity value, which is the starting value, like `reduce(0, Integer::sum)`, you get a plain value, and an empty stream gives the identity. Without an identity, like `reduce(Integer::max)`, you get an Optional, because there may be no result.

Both `findFirst` and `findAny` return an Optional. `findFirst` always gives the first element in the order. `findAny` can give any element. In a normal stream they usually give the same result, but in a parallel stream, `findAny` is faster, because it does not need to keep the order. Then there are `anyMatch`, `allMatch` and `noneMatch`, which return true or false and stop as soon as the answer is known. There is a famous trap with an empty stream. On an empty stream, `anyMatch` returns false, but `allMatch` and `noneMatch` return true. For `allMatch`, no element fails the check, so the answer is true.

```java
int sum = numbers.stream().reduce(0, Integer::sum);             // 0 is the starting value
Optional<Integer> max = numbers.stream().reduce(Integer::max);  // no starting value, so Optional
```

---

### 10. Collectors

A collector tells `collect` how to build the final result. The simplest are `Collectors.toList()` and `Collectors.toSet()`. `Collectors.joining(", ")` joins Strings into one, like "Amit, Ravi". With `toMap(keyFunction, valueFunction)`, you build a Map. But if two elements have the same key, you get an `IllegalStateException` for the duplicate key. To fix it, you pass a third argument, a merge function, which decides which value to keep or how to join them, like `(a, b) -> a + b`. A fourth argument can set the type of the map, like `LinkedHashMap::new` if you want to keep the order. Also, `toMap` throws a `NullPointerException` if a value is null.

The `groupingBy` collector groups the elements by a key, like `GROUP BY` in SQL. By default, it gives a `Map<Key, List<Element>>`. You can pass a second argument, called a downstream collector, to say what each group should hold. For example, `counting()` gives the count of each group, `averagingDouble()` gives the average, and `mapping()` converts the elements first. You can also pass a map factory like `TreeMap::new` before the downstream collector, to get sorted keys. The `partitioningBy` collector is different, because it always makes exactly two groups, true and false, from a condition. Both keys are always in the map, even if one list is empty. With `groupingBy`, a key appears only if some element has it. A common question is counting how many times each word appears. You use `groupingBy` with `counting()`, and the word itself is the key. You can write `Function.identity()` instead of `w -> w`.

```java
// number of employees in each department
employees.stream().collect(groupingBy(Employee::getDept, counting()));

// how many times each word appears, gives Map<String, Long>
words.stream().collect(Collectors.groupingBy(w -> w, Collectors.counting()));
```

---

### 11. Primitive streams

A `Stream<Integer>` holds objects, so there is boxing and unboxing, and this costs time and memory. For this reason, Java has `IntStream`, `LongStream` and `DoubleStream`, which work with plain numbers and are faster. You get one with `mapToInt()` or `mapToDouble()`, and you can go back with `boxed()`. They also give direct methods like `sum()`, `average()`, `max()` and `summaryStatistics()`, which a normal `Stream` does not have. The `average()` method returns an `OptionalDouble`, because the stream may be empty.

```java
int totalAge = employees.stream().mapToInt(Employee::getAge).sum();
double avg = IntStream.of(10, 20, 30).average().orElse(0);   // 20.0
```

---

### 12. Parallel streams

A parallel stream splits the data into parts and processes them on many threads at the same time. You make one with `parallelStream()` or `.parallel()`. It uses the common ForkJoinPool, which is shared by the whole JVM. It sounds great, but it is useful only in some cases. Do not use it for small data, because the cost of splitting is more than the gain. Do not use it for work like DB or API calls, because these block the threads of the shared pool and slow down other parallel streams. Do not use it if the code changes shared variables, like adding to an outside list, because it causes a race condition. And do not use it if the order matters. It helps only for big data with heavy CPU work, where each element is independent. Always measure before you use it. In a web app, it is usually better to avoid it and use your own executor.

---

### 13. Optional

Optional is a container that may or may not hold a value. It was added in Java 8. Instead of returning null, a method returns `Optional<User>`, so the caller clearly sees that the result can be missing, and must handle it. This avoids a `NullPointerException`. You create one with `Optional.of(value)`, which needs a non-null value and throws a `NullPointerException` right away if you pass null. You can use `Optional.ofNullable(value)` when the value may be null, and it gives an empty Optional in that case. And `Optional.empty()` gives an empty one. To use it, you have `orElse`, `orElseThrow`, `ifPresent` and `map`. Never call `get()` without checking, because it throws an exception when the Optional is empty. Spring Data JPA returns an Optional from `findById`, so you write `repo.findById(id).orElseThrow(() -> new NotFoundException())`.

An important question is the difference between `orElse` and `orElseGet`. With `orElse(x)`, the argument `x` is always evaluated, even when the value is present. With `orElseGet(supplier)`, the supplier runs only when the Optional is empty. So if the default is costly, like a DB call or a big object, use `orElseGet`. For a simple constant, like `orElse("N/A")`, both are fine. Optional is meant for return types only. Do not use it as a class field, because it is not Serializable and it adds an extra object. Do not use it as a method parameter, because the call becomes awkward. And do not use it for collections, because an empty list is better than an `Optional<List>`.

```java
opt.orElse(createDefaultUser())             // createDefaultUser() ALWAYS runs
opt.orElseGet(() -> createDefaultUser())    // runs only when empty
opt.orElseThrow(() -> new UserNotFoundException(id))
```

---

### 14. The new Date and Time API

The old `Date` class is mutable, so someone can change it by mistake. The old `SimpleDateFormat` is not thread-safe, which causes bugs when many threads share it. The design was confusing too, because months started from 0 and years from 1900. The new `java.time` classes are all immutable and thread-safe, and every change like `plusDays()` returns a new object. `DateTimeFormatter` is thread-safe as well. There are separate classes for each need. `LocalDate` and `LocalTime` hold only a date or only a time. `LocalDateTime` holds a date and a time but no time zone, so it is fine when the zone does not matter. `ZonedDateTime` holds the date, the time and the time zone, so use it to show time to users in their own zone. `Instant` is one exact point on the timeline in UTC, with no zone, so it is the best choice for saving timestamps, because it means the same moment everywhere.

For gaps of time, `Duration` measures hours, minutes and seconds, like how long a bid runs. `Period` measures years, months and days, like the age of a person. You can convert from the old class with `date.toInstant()` and `Date.from(instant)`. In my bidding module, I saved the bid times as `Instant`.

```java
LocalDate nextWeek = LocalDate.now().plusDays(7);   // a new object
int age = Period.between(LocalDate.of(2000, 1, 15), LocalDate.now()).getYears();
long mins = Duration.between(start, end).toMinutes();
```

---

### 15. New helper methods for Map and Collection

Java 8 added small helper methods that save a lot of code. On a list, `forEach` runs an action on each element, `removeIf` removes the elements that match a condition (and it is the safe way to remove inside a loop), and `replaceAll` changes each element. On a map, `getOrDefault(k, 0)` gives a default value when the key is missing, and `putIfAbsent(k, v)` adds only when the key is missing. The `computeIfAbsent` method adds a value only if the key is missing, and then it returns the value, so it is great for grouping into a `Map<K, List<V>>`. The `merge` method adds a value if the key is missing, and if the key exists, it joins the old and new values with a function, so it is great for counting. If the function in `merge` returns null, the key is removed. In a `ConcurrentHashMap`, both methods are atomic, so they are safe for counting with many threads. In my bidding module, I used `computeIfAbsent` with a `LinkedHashMap` to group the supplier rows and keep their order.

```java
byCity.computeIfAbsent(u.getCity(), k -> new ArrayList<>()).add(u.getName());   // grouping
counts.merge(word, 1, Integer::sum);                                            // counting
```

---

### 16. Stream.toList()

Since Java 16, you can write `.toList()` at the end of a stream, instead of `collect(Collectors.toList())`. But they are not the same. `Collectors.toList()` gives a list that you can change, and it is usually an ArrayList, but Java does not promise that. `Stream.toList()` gives an unmodifiable list, so `add` throws an `UnsupportedOperationException`. Both allow null elements. So use `Stream.toList()` when you only need to read the result, and use `Collectors.toList()` or `toCollection(ArrayList::new)` when you need to change the list later. There is also `Collectors.toUnmodifiableList()`. It is unmodifiable too, but it throws a `NullPointerException` for null elements, and this is the difference from `Stream.toList()`.

---

### Quick revision

- Java 8 gave lambda, functional interface, method reference, default methods, Stream, Optional and `java.time`.
- A lambda works only with a functional interface, which has one abstract method.
- Local variables used in a lambda must be effectively final.
- Default methods keep old code working. Same default in two interfaces means you must override.
- A stream does not store data, does not change the source and can be used once.
- Intermediate operations are lazy. A terminal operation starts the work.
- `map` is one to one. `flatMap` is one to many and flattens.
- `toMap` with a duplicate key throws an exception. Give a merge function.
- `groupingBy` is like GROUP BY. `partitioningBy` gives only true and false.
- On an empty stream, `anyMatch` is false and `allMatch` is true.
- `orElse` always runs. `orElseGet` runs only when needed.
- `java.time` is immutable. `Instant` is a UTC timestamp.

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What are the main features of Java 8?**
Java 8 was a big release. It brought lambda expressions, functional interfaces and method references. It also added default and static methods in interfaces. The Stream API, Optional and the new Date and Time API came in Java 8 too. CompletableFuture also came with it.

Together, these gave Java a functional style. Now I can write short code to filter, convert and group data. Before Java 8, I needed long loops for that.

In my projects, I use streams, lambdas and Optional almost every day. In my bidding module, I used streams to group supplier rows.

**If they ask more:** If they ask which one is the most useful, I say the Stream API with lambdas. It makes data processing short and clear. I also like Optional, because it makes missing values clear.

**⭐ Q2. What is a lambda expression?**
A lambda is a short function without a name. I can pass it to a method like data. It's written as parameters, an arrow and a body. For example, `x -> x * 2`.

A lambda can be used only where a functional interface is expected. That's an interface with one abstract method, like `Runnable` or `Comparator`. The lambda gives the body of that one method.

For example, `list.forEach(x -> System.out.println(x))`. It makes the code short. Before lambdas, I had to write a whole anonymous class for this.

**If they ask more:** Behind the scenes, a lambda is not a normal anonymous class. The JVM creates it at runtime, using `invokedynamic`. It can also use the variables of the outer method, but only if they're effectively final.

**Q3. Why must local variables used inside a lambda be effectively final?**
A lambda can use a local variable from the outer method. But that variable must be effectively final. That means I never change it after assigning it.

The reason is that the lambda copies the value. The lambda may run later, or on another thread. If the variable could change, the lambda and the method would see different values. That would be confusing and unsafe.

If I need a changing value, I use an array with one element or an `AtomicInteger`. Instance fields and static fields are fine, because they're not local variables.

**Q4. What is the difference between a lambda and an anonymous class?**
A lambda is shorter, and it works only with functional interfaces. An anonymous class is longer, but it can implement an interface with many methods. It can also extend a class.

There's one more difference. Inside a lambda, `this` means the outer class. Inside an anonymous class, `this` means the anonymous object itself. Also, an anonymous class creates a separate class file, but a lambda doesn't.

**⭐ Q5. What is a functional interface? Why use @FunctionalInterface?**
A functional interface is an interface with exactly one abstract method. It can still have default and static methods. Examples are `Runnable`, `Comparator` and `Predicate`.

It's important because a lambda needs it. The lambda gives the body of that one abstract method. The compiler matches the lambda to the interface by itself.

The `@FunctionalInterface` annotation is optional. But I use it, because it protects the interface. If someone adds a second abstract method by mistake, the code won't compile.

**If they ask more:** I can create my own functional interface, for example `interface Validator { boolean check(String s); }`. A functional interface can also redeclare methods of `Object`, like `equals`. They don't count as abstract methods.

**⭐ Q6. Explain Predicate, Function, Consumer and Supplier.**
These are the four main functional interfaces in `java.util.function`. `Predicate<T>` takes a value and returns a boolean. I use it for checks, like in `filter`.

`Function<T, R>` takes a value and returns another value. I use it to convert, like in `map`. `Consumer<T>` takes a value and returns nothing. I use it for things like printing, like in `forEach`.

`Supplier<T>` takes nothing and returns a value. I use it to create or get something, like a new object. For example, `() -> new ArrayList<>()`.

**If they ask more:** There are also `BiFunction` and `BiPredicate` for two inputs. `Predicate` has `and`, `or` and `negate` to join checks. `Function` has `andThen` and `compose` to chain them.

**Q7. What are UnaryOperator and BinaryOperator?**
`UnaryOperator<T>` is a `Function` where the input and the output have the same type. For example, making a String uppercase.

`BinaryOperator<T>` takes two values of the same type and returns the same type. For example, adding two numbers. It's often used with `reduce`, like `reduce(0, (a, b) -> a + b)`. Both are just shortcuts, so I don't have to write the type twice.

**⭐ Q8. What is a method reference? What are its types?**
A method reference is a shorter way to write a lambda that only calls an existing method. I use the `::` symbol. For example, `list.forEach(System.out::println)`, instead of `x -> System.out.println(x)`.

There are four types. First, a static method, like `Integer::parseInt`. Second, a method of a particular object, like `System.out::println`. Third, a method of any object of a type, like `String::toUpperCase`. Fourth, a constructor, like `ArrayList::new`.

I use it when the lambda only passes its arguments to a method. It makes the code clean.

**If they ask more:** The third type is the confusing one. In `String::toUpperCase`, the stream element becomes the object that calls the method. So it's the same as `s -> s.toUpperCase()`.

**⭐ Q9. Why were default methods added to interfaces?**
Default methods were added for backward compatibility. Java 8 wanted to add new methods like `stream()` and `forEach()` to old interfaces, like `Collection` and `Iterable`.

If those methods were abstract, every class that implements those interfaces would break. So Java added the default method. It has a body inside the interface. Old classes get it for free, and they can still override it.

So we can add new methods to an interface without breaking old code. I can also use it in my own interfaces to add a common behaviour.

**If they ask more:** Default methods can't use instance state, because an interface has no instance fields. They also can't override methods of `Object`, like `equals` or `hashCode`.

**⭐ Q10. What happens if a class implements two interfaces with the same default method?**
If a class implements two interfaces with the same default method, the compiler gives an error. Java doesn't know which one to use. This is the diamond problem.

To fix it, the class must override that method. Inside the override, I can call a specific one with `InterfaceName.super.methodName()`. For example, `A.super.hello()`.

If one interface extends the other, then the more specific one wins. A class method also wins over any interface default method. So the error comes only when both are equal.

**If they ask more:** The order is easy to remember. First, the class wins. Then, the more specific interface wins. If it's still a tie, I must override the method myself.

**Q11. What is a static method in an interface?**
A static method in an interface is a helper method that belongs to the interface. I call it with the interface name, like `Comparator.naturalOrder()`.

The implementing classes don't inherit it, and I can't call it from an object. It's useful to keep utility methods near the interface. Before Java 8, we needed a separate utility class for this, like `Collections`.

**⭐ Q12. What is the Stream API? How is a stream different from a collection?**
The Stream API is a way to process data in a functional style, like a pipeline. I take data from a source, like a list. Then I apply operations like filter and map. At the end, I use a terminal operation like collect.

A stream is different from a collection. A collection stores data. A stream doesn't store anything. It only processes the data. It doesn't change the source, and it can be used only once.

In my bidding module, I used streams to group supplier rows into a map.

**If they ask more:** A stream can come from a collection, an array or a file. It can be sequential or parallel. Streams also use lazy evaluation, so the work starts only when a terminal operation is called.

**⭐ Q13. What is the difference between intermediate and terminal operations?**
Intermediate operations return a new stream. Examples are `filter`, `map` and `sorted`. They are lazy, which means they don't run by themselves.

Terminal operations give the final result, like `collect`, `forEach`, `count` and `reduce`. They actually start the processing. After a terminal operation, the stream is closed.

So a pipeline can have many intermediate operations, but only one terminal operation. Without a terminal operation, nothing happens.

**If they ask more:** A common mistake is to write a pipeline with `filter` and `map` but no terminal operation. Then nothing runs. Also, `peek` is an intermediate operation, so it won't print anything without a terminal one.

**⭐ Q14. What does it mean that streams are lazy?**
Lazy means the intermediate operations don't run until a terminal operation is called. Writing `filter` or `map` only builds the plan.

Also, the elements go through the pipeline one by one. Each element goes through all the steps, before the next element starts. So Java doesn't create a full list after every step.

Because of this, short-circuit operations like `findFirst` and `limit` can stop early. For example, if I want the first match from a million items, Java stops as soon as it finds one. So it does only the work that's needed.

**If they ask more:** I can see this with `peek`. If I print inside `filter` and then call `findFirst`, I see that only a few elements are processed, not all of them.

**⭐ Q15. What is the difference between map and flatMap?**
`map` converts each element into exactly one new element. So the number of elements stays the same.

`flatMap` converts each element into a stream. Then it joins all those streams into one flat stream. For example, I have a list of orders, and each order has a list of items. With `flatMap`, I get one flat list of all the items.

`orders.stream().flatMap(o -> o.getItems().stream())`. If I use `map` here, I'd get a stream of lists, not a stream of items.

**If they ask more:** I also use `flatMap` with Optional. It avoids a nested Optional like `Optional<Optional<T>>`. For primitives, there are `flatMapToInt` and similar methods.

**Q16. Can we reuse a stream?**
No, we can't reuse a stream. After a terminal operation, the stream is closed. If I use it again, it throws an `IllegalStateException`. The message says the stream has already been operated upon or closed.

If I need it again, I create a new stream from the source. A stream is like a one-time pipeline. If I need to reuse the logic, I can keep a `Supplier<Stream<T>>` and call `get()` each time.

**Q17. What does reduce do?**
`reduce` combines all the elements of a stream into one value. For example, a sum, a product or a maximum.

With an identity value, like `reduce(0, Integer::sum)`, it returns a plain value. If the stream is empty, it returns the identity. Without an identity, like `reduce(Integer::sum)`, it returns an Optional. That's because the stream may be empty, so there may be no result.

**⭐ Q18. What is the difference between findFirst and findAny?**
Both return an Optional. `findFirst` always returns the first element in the stream order. `findAny` can return any element.

In a normal sequential stream, they usually give the same result. In a parallel stream, `findAny` is faster, because it doesn't need to keep the order. So if I don't care which element, I use `findAny` with parallel streams.

For example, `list.stream().filter(x -> x > 10).findFirst()`. It gives the first number bigger than 10.

**If they ask more:** Both are short-circuit operations, so they stop as soon as they find an element. If the stream is empty, both return an empty Optional.

**Q19. What do anyMatch, allMatch and noneMatch return on an empty stream?**
On an empty stream, `anyMatch` returns false. `allMatch` and `noneMatch` return true.

For `allMatch`, there's no element that fails the check, so the answer is true. This is a common interview trick. All three are short-circuit operations. They stop as soon as the answer is known. For example, `anyMatch` stops at the first match.

**⭐ Q20. What happens in toMap if two elements have the same key?**
If two elements have the same key, `toMap` throws an `IllegalStateException` for the duplicate key. This is a common mistake.

To fix it, I pass a third argument. It's a merge function. It decides which value to keep, or how to combine them. For example, `(oldV, newV) -> newV` keeps the new one.

`Collectors.toMap(Employee::getId, e -> e, (a, b) -> a)`. A fourth argument can set the type of map. For example, `LinkedHashMap::new`, if I want to keep the order. By default, I get a HashMap.

**If they ask more:** `toMap` also throws a NullPointerException if a value is null. In that case, I use `groupingBy`, or I filter out the nulls first.

**⭐ Q21. How does groupingBy work?**
`groupingBy` groups the elements by a key, like `GROUP BY` in SQL. I give it a function that returns the key. By default, it returns a `Map<Key, List<Element>>`.

I can pass a second argument, a downstream collector, to change what each group holds. For example, `counting()` gives the count of each group. `averagingDouble()` gives the average. `mapping()` converts the elements.

For example, `employees.stream().collect(groupingBy(Employee::getDept, counting()))` gives the number of employees in each department.

**If they ask more:** The result is a HashMap by default. I can pass a map factory as the second argument, like `TreeMap::new`, to change it. In my bidding module, I used `computeIfAbsent` for grouping, so I could keep the order with a LinkedHashMap.

**Q22. What is the difference between groupingBy and partitioningBy?**
`groupingBy` can make any number of groups, based on a key. `partitioningBy` always makes exactly two groups. It uses a condition that gives true or false.

With `partitioningBy`, the map always has both keys, true and false. Even if one of the lists is empty. With `groupingBy`, a key appears only if some element has it.

For example, I can use `partitioningBy(x -> x > 50)` to split marks into pass and fail.

**⭐ Q23. How do you count how many times each word appears in a list?**
I use `groupingBy` with `counting()`. It's one line of code.

`words.stream().collect(Collectors.groupingBy(w -> w, Collectors.counting()))`

The first argument tells how to make the key. Here the word itself is the key. The `counting()` collector counts the elements in each group. The result is a `Map<String, Long>`, where the key is the word and the value is the count.

**If they ask more:** I can use `Function.identity()` instead of `w -> w`. If I need to keep the order, I pass `LinkedHashMap::new` as the second argument. Another way is `merge`, in a loop, with `Integer::sum`.

**⭐ Q24. How do you find the second highest salary using streams?**
I take the salary from each employee with `map`. Then I call `distinct`, so the same top salary isn't counted twice. Then I sort in reverse order, skip one, and call `findFirst`.

`employees.stream().map(Employee::getSalary).distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst()`

The result is an Optional. That's because there may be no second salary, if the list is small or all salaries are the same.

**If they ask more:** If I need the whole employee, not only the salary, I group by salary into a `TreeMap`. Then I take the second key from the end. Sorting the whole list is O(n log n), and it's fine for normal data.

**Q25. Why use primitive streams like IntStream?**
A `Stream<Integer>` holds objects. So there's boxing and unboxing, and that costs time and memory. `IntStream` works with plain `int` values. So it's faster.

It also gives direct methods like `sum()`, `average()` and `max()`. With `Stream<Integer>`, I'd have to use `reduce`. For example, `IntStream.range(1, 5)` or `mapToInt(Employee::getAge).sum()`. Average returns an `OptionalDouble`, because the stream may be empty. There are also `LongStream` and `DoubleStream`.

**⭐ Q26. What is a parallel stream? When should you not use it?**
A parallel stream splits the data into parts and processes them on many threads. It uses the common ForkJoinPool. I create it with `parallelStream()` or `.parallel()`.

I avoid it in some cases. First, for small data, because the splitting cost is more than the gain. Second, for I/O work like DB or API calls, because it blocks the shared pool. Third, when the code changes shared variables. Fourth, when the order matters.

It helps only for big data and CPU-heavy, independent work. I always measure before using it.

**If they ask more:** The common pool is shared by the whole JVM. So one slow task can slow down other parallel streams. In a web app, I usually avoid parallel streams, and use my own executor instead.

**⭐ Q27. What is the difference between Collectors.toList() and Stream.toList()?**
`Collectors.toList()` returns a list that I can change. It's usually an ArrayList, but Java doesn't promise that. `Stream.toList()` was added in Java 16. It returns an unmodifiable list. So `add` throws an `UnsupportedOperationException`.

Both allow null elements. I use `Stream.toList()` when I only need to read the result. It's shorter and safe. If I need to change the list later, I use `Collectors.toList()`, or `toCollection(ArrayList::new)`.

**If they ask more:** There's also `Collectors.toUnmodifiableList()`. It's unmodifiable too, but it throws a NullPointerException for null elements. That's the difference from `Stream.toList()`.

**⭐ Q28. What is Optional and why is it used?**
Optional is a container that may or may not hold a value. It was added in Java 8. It makes it clear that a result can be missing. So the caller must handle it, and we avoid `NullPointerException`.

Instead of returning null, a method returns `Optional<User>`. The caller can use `isPresent()`, `ifPresent()`, `orElse()` or `orElseThrow()`. I also use `map` and `filter` to chain the steps.

For example, `repo.findById(id).orElseThrow(() -> new NotFoundException())`. Spring Data JPA returns Optional from `findById`.

**If they ask more:** Optional is meant for return types only. I don't use it for fields or parameters. Also, I never call `get()` without checking, because it throws an exception if the Optional is empty.

**⭐ Q29. What is the difference between orElse and orElseGet?**
`orElse` always evaluates its argument, even when the value is present. `orElseGet` takes a Supplier and runs it only when the Optional is empty.

So it matters if the default value is costly. For example, a DB call or creating a big object. With `orElse(loadFromDb())`, the DB call happens every time. With `orElseGet(() -> loadFromDb())`, it happens only when needed.

For a simple constant, like `orElse("N/A")`, both are fine.

**If they ask more:** There's also `orElseThrow`. It throws an exception if the Optional is empty. That's what I use most of the time, for not found cases.

**Q30. What is the difference between Optional.of and Optional.ofNullable?**
`Optional.of(value)` needs a non-null value. If I pass null, it throws a NullPointerException right away.

`Optional.ofNullable(value)` accepts null. If the value is null, it gives an empty Optional. So I use `of` when I'm sure the value is not null. I use `ofNullable` when the value may be null, like a result from another library.

**Q31. Where should you not use Optional?**
I don't use Optional as a class field. It's not Serializable, and it adds an extra object. I don't use it as a method parameter, because it makes the call awkward. The caller has to wrap the value every time.

I also don't use it for collections. An empty list is better than an `Optional<List>`. Optional is mainly for return types, when the result can be missing.

**⭐ Q32. Why is the new Date and Time API better than Date and SimpleDateFormat?**
The old `Date` class is mutable, so someone can change it by mistake. `SimpleDateFormat` is not thread-safe, and that causes bugs in a multi-thread app. The design was also confusing. For example, months started from 0, and years started from 1900.

The new `java.time` classes are immutable and thread-safe. Every change returns a new object. `DateTimeFormatter` is thread-safe too. The API is also clear, with separate classes for date, time and zones.

**If they ask more:** I can convert with `date.toInstant()` and `Date.from(instant)`. The main classes are `LocalDate`, `LocalDateTime`, `ZonedDateTime`, `Instant`, `Duration` and `Period`.

**Q33. What is the difference between LocalDateTime, ZonedDateTime and Instant?**
`LocalDateTime` has a date and time, but no time zone. `ZonedDateTime` has a date, time and time zone. `Instant` is an exact point on the timeline in UTC. It has no zone.

So `Instant` is best for storing timestamps, because it means the same moment everywhere. I use `LocalDateTime` when the zone doesn't matter. I use `ZonedDateTime` to show time to a user in their zone.

In my bidding module, I stored the bid times as `Instant`.

**Q34. What is the difference between Duration and Period?**
`Duration` measures time in hours, minutes, seconds and nanoseconds. `Period` measures dates in years, months and days.

For example, I'd use `Period` to find someone's age, with `Period.between(birthDate, today)`. I'd use `Duration` to find how long a bid runs, with `Duration.between(start, end)`.

**⭐ Q35. What do computeIfAbsent and merge do?**
`computeIfAbsent` adds a value only if the key is missing, and then it returns the value. It's great for grouping into a `Map<K, List<V>>`.

`map.computeIfAbsent(key, k -> new ArrayList<>()).add(value)`

`merge` adds a value if the key is missing. If the key exists, it combines the old and new values with a function. For example, counting with `map.merge(word, 1, Integer::sum)`.

In my bidding module, I used `computeIfAbsent` with a `LinkedHashMap` to group the supplier rows and keep their order.

**If they ask more:** Both methods are atomic in `ConcurrentHashMap`, so they're good for counting with many threads. Also, if the function in `merge` returns null, the key is removed.
