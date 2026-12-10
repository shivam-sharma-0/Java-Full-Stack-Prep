# 07 — SOLID and Design Patterns

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What is SOLID

You write code once, but you change it many times. SOLID is a set of five design rules that help you keep code easy to change, so a new feature breaks as little old code as possible. Each letter is one rule. S is Single Responsibility, which means one class does one job. O is Open/Closed, which means you add new behaviour by adding new code, and you do not edit the old tested code. L is Liskov Substitution, which means a child class should work in every place where its parent works. I is Interface Segregation, which means you make small interfaces and not one big interface for everything. D is Dependency Inversion, which means your code depends on an interface and not on a concrete class. These are guidelines and not strict laws, so you use them to keep classes small and clear, and you do not follow them blindly. The next five sections explain each rule with a small example.

---

### 2. S: Single Responsibility Principle

A class should have only one job, which means it should have only one reason to change. Imagine an `InvoiceService` that calculates the bill, saves it in the database and sends an email. If the tax rule changes, you open this class. If the email format changes, you open the same class again. So it has three reasons to change, and one change can break the other two jobs. The better way is to make three classes, like `InvoiceCalculator`, `InvoiceRepository` and `EmailService`. Now each class is small, easy to read and easy to test. In a Spring app, keeping the controller, the service and the repository separate is the same idea. The "reason to change" is about who asks for the change. If the email team and the pricing team both edit one class, it does too much. In my project, Rendra is a modular monolith, which means one application split into modules like identity, workspace, project and agent, and each module has its own job.

---

### 3. O: Open/Closed Principle

A class should be open for extension but closed for modification. This means you can add new behaviour without editing the old, tested code. Look at a `discount()` method that has an if-else chain, where REGULAR customers get 5% and PREMIUM customers get 10%. When a new customer type comes, you must open this method again and change it, and you may break something. The better way is to make a `Discount` interface and give each type its own class, like `RegularDiscount` and `PremiumDiscount`. For a new type, you just write a new class, and the old code stays the same. This works because of polymorphism, which means the same interface can have many different classes behind it. A long if-else or switch on a type is a sign that your code breaks this rule. The Strategy pattern, which you will see later, is a common way to follow it.

---

### 4. L: Liskov Substitution Principle

Wherever you use a parent class, a child class should work there too, without breaking anything. The code that uses the parent should not need to know which child it got. The classic example is a `Bird` class with a `fly()` method. Then you write `Penguin extends Bird`, but a penguin cannot fly, so its `fly()` throws an exception. Now any code that believes every bird can fly will crash. The fix is a better hierarchy. You keep `Bird` simple, and you make a separate `FlyingBird` class that has `fly()`. A penguin is just a `Bird`, so it does not promise something it cannot do. A simple way to spot a problem is this. If a child must throw `UnsupportedOperationException`, or if the caller must check `instanceof`, or if the child asks for stricter input than the parent, then your inheritance is wrong.

---

### 5. I: Interface Segregation Principle

A class should not be forced to write methods that it does not need. Imagine one big `Machine` interface with `print()`, `scan()` and `fax()`. A simple printer must also write `scan()` and `fax()`, and it leaves them empty or throws an exception. That is bad. The better way is to make small interfaces, like `Printer`, `Scanner` and `Fax`. An all-in-one machine implements all three, and a simple printer implements only `Printer`. In Spring Data, `CrudRepository` and `PagingAndSortingRepository` are small interfaces that you pick and combine as you need.

---

### 6. D: Dependency Inversion Principle

Your business code, which we call high-level code, should not depend directly on small details like a specific database, an email tool or Docker, which we call low-level code. Instead, both should depend on an interface. Look at the code below. In the first line, the service is stuck to `MySqlOrderRepo`. In the second version, it depends on the `OrderRepository` interface, and the real object is given from outside. Now you can change the database, or give a fake repository in a test, and `OrderService` does not change. The word "inversion" means the arrow of dependency is turned around, so the low-level class now follows the interface that the high-level code owns. Do not mix this with Dependency Injection. Dependency Inversion is a principle, which means it is a way to design your code, and it says to depend on interfaces. Dependency Injection is a technique, which means the object does not create its helpers itself, and they are given from outside, for example through the constructor. Spring's injection makes it easy to follow the principle. You write the interface, and Spring gives the right implementation. But you can use injection without the principle, if you inject concrete classes everywhere. Inversion of Control is the bigger idea. The framework controls object creation and calls your code, and injection is one way to do it. In my Rendra agent, the agent code does not know Docker. It uses a `SandboxPort` interface, which has two adapters behind it, one for Docker and one for the local machine.

```java
// Before: stuck to a concrete class
private MySqlOrderRepo repo = new MySqlOrderRepo();

// After: depends on an interface, given from outside
private final OrderRepository repo;
OrderService(OrderRepository repo) { this.repo = repo; }
```

---

### 7. What is a design pattern

A design pattern is a tested solution to a problem that comes again and again. It is not ready-made code. It is an idea that you adapt to your own case. The famous book by the "Gang of Four" lists 23 patterns in three groups. Creational patterns are about how objects are created, like Singleton, Factory and Builder. Structural patterns are about how classes and objects are joined together, like Adapter, Decorator, Proxy and Facade. Behavioral patterns are about how objects share work and talk to each other, like Strategy, Observer and Template Method. One more idea is "composition over inheritance". Composition means you keep one object inside another object, which is a "has-a" relation, and you do not extend a class, which is an "is-a" relation. Inheritance is fixed when you compile the code, and it ties the parent and the child tightly. With composition, you can give a different object at runtime and change the behaviour. Strategy and Decorator both use composition. You still use inheritance for a true "is-a" case, but for only reusing code, composition is safer. It is more important to know which problem a pattern solves than to learn only its name.

---

### 8. Singleton

Singleton means a class has only one object in the whole application, and there is one global way to get it. You use it for things like a config object, a logger or a cache. To make it, you write a private constructor, so nobody can call `new`. You keep the one object in a private static field, and you give a public static `getInstance()` method. The simplest way is eager creation, where the object is made when the class loads. It is thread-safe, which means many threads can use it without problems, because the JVM loads a class only once. The weak point is that the object is made even if nobody uses it. For lazy creation, where the object is made on the first request, a plain `if (instance == null)` check is not thread-safe, because two threads can both see null and make two objects. If you make the whole `getInstance()` method `synchronized`, it is safe but slow, because every call takes the lock. A better way is double-checked locking. You check for null once without a lock, which is fast, then you take the lock and check again, and only then you create the object. The second check is needed because two threads can pass the first check together. The field must be `volatile`. Creating an object is not one step. The JVM gets memory, runs the constructor and then sets the reference, and it is allowed to change this order. Without `volatile`, another thread can see a reference that is not null but points to a half-built object. `volatile` stops this reordering and makes the latest value visible to all threads. Another good way is a holder class. You put the instance in a static inner class, and the JVM loads that class only when `getInstance()` is called for the first time. It is lazy and thread-safe, and it needs no lock. The simplest and safest way is an enum singleton, like `public enum AppConfig { INSTANCE; }`, because the JVM guarantees one instance. A normal singleton can be broken in three ways. With reflection, someone can open the private constructor and make a new object. With serialization, reading the object back makes a new one, and you fix it with a `readResolve()` method that returns the same instance. With cloning, `clone()` makes a copy. The enum is safe from reflection and serialization.

Spring beans are singletons by default, but this is different from the pattern. The pattern gives one object for the whole JVM, and the class itself controls it. A Spring singleton is one object per bean definition inside one Spring container. The class is a normal class, and Spring controls it. So if you define two beans of the same class, you get two objects, and if you have two Spring contexts, you get two objects again. A Spring singleton is also easy to test, because you can inject a mock. All the request threads share the same bean, and Spring adds no locking. So you keep beans stateless, which means no changing fields like a counter in a service. You use only method parameters and local variables, because each thread has its own copy of those. If you really need shared state, use thread-safe classes like `ConcurrentHashMap` or `AtomicInteger`. In my plant logistics project, I kept the pending Kafka requests in a `ConcurrentHashMap`, because many threads read and write it together.

```java
// Eager singleton: created when the class loads
public class AppConfig {
    private static final AppConfig INSTANCE = new AppConfig();
    private AppConfig() {}
    public static AppConfig getInstance() { return INSTANCE; }
}
```

---

### 9. Factory

The Factory pattern puts object creation in one place. The caller only says what it needs, and the factory decides which class to create. The caller does not use `new` and does not know the concrete class name. For example, a `create("EMAIL")` method returns an `EmailNotification`, and `create("SMS")` returns an `SmsNotification`. If you add a new type later, you change only the factory. Java has many examples, like `Calendar.getInstance()`, `List.of()` and `LocalDate.of()`. In Spring, the `BeanFactory` and the `ApplicationContext` are big factories that create your beans. There are two named versions. In Factory Method, a parent class has a method to create an object, and the child class decides which object to create, and it makes one product. Abstract Factory is a factory of factories. It makes a whole family of related objects, for example a Windows factory makes a Windows button and a Windows checkbox, and a Mac factory makes the Mac ones, so the parts always match. In Spring, you often do not write a factory. You inject all the implementations as a `Map` and pick one by name, which does the same job.

```java
public static Notification create(String type) {
    return switch (type) {
        case "EMAIL" -> new EmailNotification();
        case "SMS"   -> new SmsNotification();
        default      -> throw new IllegalArgumentException("Unknown type: " + type);
    };
}
```

---

### 10. Builder

The Builder pattern creates an object step by step, with method calls that are easy to read. You use it when a class has many fields, and especially when some of them are optional. A constructor with 8 parameters is hard to read, because in `new Order(1L, null, "A", null, 5, true, null)` you cannot tell which value is for which field. It is also easy to mix up the order. Making one constructor for every combination is bad too. With a builder, you write `Order.builder().customerId(1L).quantity(5).build()`. Each value has a clear name, you can skip optional fields, and you can make the final object immutable, which means it cannot change after it is built. Lombok has an annotation called `@Builder`. You put it on the class, and Lombok writes the static `builder()` method, the inner Builder class with one method for each field, and the `build()` method for you. If a field has a default value, you must add `@Builder.Default`, or the builder ignores the default and the field becomes null or zero. On a JPA entity, you also add `@NoArgsConstructor` and `@AllArgsConstructor`, because JPA needs a no-args constructor. Java and Spring use builders too, like `HttpClient.newBuilder()`, `ResponseEntity.status(...).body(...)` and `UriComponentsBuilder`. In my bidding module, I used `@Builder` on DTOs, like `MaterialWithQntityDto.builder()...build()`.

---

### 11. Strategy

The Strategy pattern puts each way of doing a task in its own class, behind one common interface, and you choose the right one at runtime. Think of Google Maps. The destination is the same, but the way to find the route is different for a car, a bike or walking. In code, you have a `PaymentStrategy` interface with a `pay()` method, and classes like `UpiPayment` and `CardPayment` implement it. The caller picks one and calls `pay()`. This removes the long if-else chain, and to add a new way you just add a new class, so it follows the Open/Closed Principle. `Comparator` is a strategy in Java. The `sort()` method stays the same, and you give the way to compare. Spring makes this easy. You make each strategy a bean, and Spring can inject all the beans of one interface together, as a `List` or as a `Map<String, PaymentStrategy>` where the key is the bean name. Then you take the right strategy from the map, and you need no if-else. To add a new case, you write a new class with `@Service("name")` and you do not touch the old code. In my Rendra project, the LLM client works like this. Each provider is behind one interface, and if one provider fails, it falls back to the next one.

```java
interface PaymentStrategy { void pay(BigDecimal amount); }
// UpiPayment and CardPayment both implement it

void checkout(PaymentStrategy strategy, BigDecimal amount) {
    strategy.pay(amount);   // the caller chooses the way
}
```

---

### 12. Observer

In the Observer pattern, when something changes in one object, called the subject, all its subscribers, called observers, are told automatically. The subject does not know who the subscribers are. Think of a YouTube channel. When a new video comes, all the subscribers get a notification. The big benefit is loose coupling, which means the pieces do not depend on each other much. For example, when an order is placed, one service publishes an event, and the email service and the stock service both listen to it. The order service does not call them directly, so you can add a new listener without changing the publisher. The old `java.util.Observer` class is deprecated since Java 9, so today you see this idea in two places. In Spring, you send an event with `ApplicationEventPublisher.publishEvent(event)`, and methods marked with `@EventListener` receive it. These events stay inside one JVM, and by default they run in the same thread. The second place is Kafka publish-subscribe, where a producer sends a message to a topic and every consumer that subscribed gets it. This is the same idea for different services, with a broker in the middle, and it works asynchronously. In my Rendra project, after a message is saved, an event is published, and a `@TransactionalEventListener(phase = AFTER_COMMIT)` starts the agent run. In my plant logistics project, the central server sends to a Kafka topic named by plant code, and that plant's local server consumes it.

---

### 13. Adapter

An adapter changes one interface into another interface that the client expects. Think of a travel plug adapter. Your charger has an Indian plug and the socket is British, so the adapter sits in the middle and neither side changes. In code, you have your own `SmsSender` interface, and a third-party class with a different API. You write a `VendorSmsAdapter` that implements your interface, and inside it calls the vendor class and translates the data. Java has examples like `Arrays.asList()`, which shows an array as a List, and `InputStreamReader`, which turns a byte stream into a character stream. Spring MVC has a `HandlerAdapter`, which calls different types of handlers in the same way. A bigger idea is ports and adapters, also called hexagonal architecture. Your business code knows only its own interfaces, which are called ports. For the outside world, like a database, Docker or email, adapters implement those ports. If you change an adapter, the business code stays the same. In my Rendra project, `SandboxPort` is our port, and the Docker adapter and the local adapter both implement it, so the business code does not depend on Docker.

```java
class VendorSmsAdapter implements SmsSender {      // SmsSender is our interface
    private final VendorSmsClient client;          // third-party class with another API
    public void send(String phone, String text) {
        client.sendMessage(new VendorRequest(phone, text));   // translate
    }
}
```

---

### 14. Decorator and Proxy

A decorator wraps an object to add new behaviour, without changing its class. The wrapper implements the same interface, so from outside everything looks the same. Think of plain coffee, then you add milk, then sugar. Each layer adds something, but it is still coffee. Java I/O is the best example. In `new BufferedReader(new FileReader("data.txt"))`, the `FileReader` reads the file, and the `BufferedReader` wraps it and adds buffering and `readLine()`. `Collections.unmodifiableList(list)` is a decorator too. The big benefit is that you do not need a subclass for every combination, like `MilkCoffee` and `SugarMilkCoffee`, and you can stack the layers at runtime. A proxy is also a wrapper with the same interface, but it is a stand-in object that controls access to the real object. Think of a secretary. If you want to meet the CEO, the secretary checks first and then sends you in. A proxy can run extra code before and after the real call, for things like transactions, security or lazy loading. So the difference is the purpose. A decorator adds new features, and the client usually builds the layers itself. A proxy controls access, and the client usually does not even know it is there.

Spring AOP runs on proxies. AOP means aspect-oriented programming, which is a way to add extra work like transactions around your methods without writing it in each method. When a class has `@Transactional`, Spring wraps its bean in a proxy. The caller calls the proxy, the proxy starts a transaction, the proxy calls the real method, and then it commits or rolls back. `@Async`, `@Cacheable` and `@PreAuthorize` work the same way. Hibernate lazy loading also uses proxies, and Spring Data creates the implementation of your repository interface as a proxy at runtime. There are two kinds of proxy. A JDK dynamic proxy is made from an interface, so the target class must implement an interface. A CGLIB proxy is made by creating a subclass of your class at runtime, and Spring Boot uses CGLIB by default. Because it is a subclass, a `final` class or a `final` method cannot be proxied, so `@Transactional` does not work on a final method. There is one famous problem called self-invocation. If you call `this.method()` from inside the same class, the call does not go through the proxy. It goes straight to the real object, so `@Transactional` or `@Async` does nothing. The cleanest fix is to move the method to another bean. Other options are to inject the bean into itself or to use `AopContext.currentProxy()`, but moving is simpler. In my bidding module, an `@Async` email method was called from the same class and it did not run asynchronously, so I moved it to a separate bean. In my plant logistics project, the Feign client was only an interface, and Spring made the proxy that does the real HTTP call.

---

### 15. Template Method and Facade

In the Template Method pattern, the parent class fixes the steps of an algorithm in one method, and the child classes fill in some of the steps. The order of the steps never changes. Think of making tea. You boil water, add the tea leaves, add your own flavour and then strain it. The order is fixed, and only the flavour step is different in each home. In code, an abstract `ReportExporter` has a `final` method `export()` that calls `openFile()`, `writeData()` and `closeFile()`, and `writeData()` is abstract so the child writes it. In Java, `HttpServlet.service()` looks at the request and then calls `doGet()` or `doPost()`, which you override. Spring's `JdbcTemplate`, `RestTemplate` and `KafkaTemplate` use the same idea, but with a callback, which means a lambda that you give, and not with inheritance. Spring does the boring fixed steps, like opening the connection, handling errors and closing. You give only the changing part, which is the SQL and a `RowMapper`, a small lambda that turns a row into an object.

A facade is one simple door in front of a complex system. The client calls one method, and five things happen inside. Think of a hotel reception, where you get the room, the food and the cab from one place. For example, `OrderFacade.placeOrder()` calls `inventoryService.reserve()`, `paymentService.charge()` and `notificationService.send()` inside, and the controller only knows `placeOrder()`. In Java, SLF4J is a facade for logging. Its full name is Simple Logging Facade for Java, so you use one API, and behind it can be Logback or Log4j2. In a Spring Boot app, the service layer often works as a facade for the controller.

---

### 16. Patterns that Spring uses, and patterns from my projects

Spring uses many patterns inside. Singleton is the default bean scope. Factory is in the `BeanFactory` and the `ApplicationContext`. Proxy is behind AOP, `@Transactional`, `@Async`, `@Cacheable` and Spring Data repositories. Template Method is in `JdbcTemplate`, `RestTemplate` and `KafkaTemplate`. Observer is in `ApplicationEvent` and `@EventListener`. Strategy is in `PasswordEncoder`, where BCrypt is one implementation, and in `PlatformTransactionManager`. Adapter is in the `HandlerAdapter` of Spring MVC. Front Controller is in the `DispatcherServlet`, because every request comes to it first and it sends the request to the right controller. Builder is in `ResponseEntity` and `UriComponentsBuilder`. Dependency Injection is not one of the classic patterns, but it is how Spring follows the Dependency Inversion Principle. At the application level, three common patterns are MVC, DTO and Repository. A DTO is a separate object for the API, so you do not send the entity directly. A Repository keeps all the database work in one layer.

When an interviewer asks which design patterns you used, do not only say the names. Say where you used each one and why. I used Builder with Lombok `@Builder` on DTOs in my bidding module, because the objects have many fields. I used Strategy in the Rendra LLM providers, so that if one provider fails the next one is used without an if-else. I used ports and adapters in Rendra with `SandboxPort`, so the business code is independent from Docker. I used the Observer idea with Spring events in Rendra and with Kafka topics in my plant logistics project, so that work starts after a save and the parts stay loosely coupled. I used Proxy through `@Transactional`, `@Async` and Feign, and I learned the self-invocation bug from it. I used Singleton through Spring beans, so I keep my services stateless. I also used the Specification pattern for the sales order filters in my bidding project. In this pattern, each condition is a small object, and you join them with `and` and `or`, which gives you a dynamic query with optional filters. Spring Data JPA has a `Specification` interface for this, and you can see it in the JPA file.

---

### Quick revision

- S: one class, one job. O: add a new class, do not edit the old one
- L: a child must work wherever its parent works. I: small interfaces
- D: depend on an interface. Dependency Inversion is a principle, Dependency Injection is a technique
- Three groups: Creational, Structural, Behavioral. Prefer composition over inheritance
- Double-checked locking needs `volatile` because of reordering. Enum singleton is the safest
- Spring singleton is one per container, the pattern gives one per JVM. Keep beans stateless
- Builder gives readable objects. Remember `@Builder.Default`
- Strategy: choose the way at runtime and remove if-else
- Observer is publish and subscribe, like Spring events and Kafka
- Adapter translates, Decorator adds features, Proxy controls access (AOP)
- Calling a method from the same class skips the proxy
- Template Method fixes the steps (`JdbcTemplate`). Facade is one simple door (SLF4J)

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What is SOLID?**
SOLID is a set of five design principles for writing clean object-oriented code. The five are Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation and Dependency Inversion.

They help me write code that is easy to change, easy to test and easy to reuse. When the requirements change, I don't have to rewrite everything. I only add or change a small part.

I don't follow them blindly. They're guidelines, and I use them to keep my classes small and clear.

**If they ask more:** The most useful ones for me are Single Responsibility and Dependency Inversion. Spring's dependency injection makes Dependency Inversion natural to follow.

**⭐ Q2. What is the Single Responsibility Principle?**
A class should do only one job. So it should have only one reason to change. If a class does many jobs, a change in one job can break the others.

For example, I don't put calculation, database saving and email sending in one class. I split them into three classes. Like `PriceCalculator`, `OrderRepository` and `EmailSender`.

Then each class is small, easy to read and easy to test. In a Spring app, this is the same as keeping the controller, service and repository separate.

**If they ask more:** The "reason to change" is about who asks for the change. If the email team and the pricing team both change one class, it has too many responsibilities.

**⭐ Q3. What is the Open/Closed Principle? Give an example.**
A class should be open for extension but closed for modification. It means I can add new behaviour without editing the old, tested code.

For example, I have a `Discount` interface. At first I have `FestivalDiscount`. When I need a new type, I don't add another if-else in the old method. I create a new class, like `StudentDiscount`, that implements `Discount`.

The old code stays the same, so there's less risk of breaking it. The Strategy pattern is a common way to follow this principle.

**If they ask more:** A long if-else or switch on a type is a sign that the code breaks this principle. In Spring, I can inject all `Discount` beans and pick the right one.

**⭐ Q4. What is the Liskov Substitution Principle?**
A child class should work wherever its parent is used, without breaking anything. The code that uses the parent shouldn't need to know which child it got.

A classic example is `Penguin extends Bird`. If `Bird` has a `fly()` method and `Penguin` throws an exception in it, the code that expects every bird to fly will break.

The fix is a better hierarchy. I keep `Bird` simple and create a separate `FlyingBird` class with the `fly()` method. Now penguins don't promise something they can't do.

**If they ask more:** A child shouldn't throw new exceptions, or ask for stricter input than the parent. If I override a method and have to do this, my inheritance is wrong.

**Q5. What is the Interface Segregation Principle?**
A class shouldn't be forced to implement methods it doesn't need. So I prefer small, focused interfaces over one big interface.

For example, if I have one big `Machine` interface with print, scan and fax, a simple printer must implement scan and fax too. That's bad. Instead, I make `Printer` and `Scanner` interfaces. A multi-function machine can implement both.

**If they ask more:** Spring Data's `CrudRepository` and `PagingAndSortingRepository` are small interfaces that I combine as needed.

**⭐ Q6. What is the Dependency Inversion Principle?**
High-level business code shouldn't depend on low-level details, like a specific database or a specific tool. Both should depend on an interface.

For example, my service uses a `PaymentGateway` interface, not a `RazorpayClient` class. Then I can change the implementation, or use a fake one in tests, without touching the business code.

In my AI project, the agent uses a `SandboxPort` interface. A Docker adapter and a local adapter are behind it. The agent code doesn't know which one it's using.

**If they ask more:** The word "inversion" means the arrow of dependency is reversed. The low-level class depends on the interface that the high-level code owns.

**⭐ Q7. What is the difference between Dependency Inversion and Dependency Injection?**
Dependency Inversion is a principle. It says to depend on interfaces, not on concrete classes. It's about how I design my code.

Dependency Injection is a technique. The object doesn't create its dependencies. They're given from outside, for example through the constructor.

Spring's DI makes it easy to follow the principle. I write the interface, and Spring injects the right implementation. But I can use DI without following the principle, if I inject concrete classes everywhere.

**If they ask more:** Inversion of Control is the bigger idea. The framework controls object creation and calls my code. DI is one way to do it.

**Q8. What is a design pattern? What are its types?**
A design pattern is a proven solution to a common design problem. It's an approach, not ready-made code. I adapt it to my case.

There are three types. Creational patterns are about creating objects, like Singleton, Factory and Builder. Structural patterns are about combining classes, like Adapter, Decorator and Proxy. Behavioral patterns are about how objects work together, like Strategy and Observer.

**Q9. What does "composition over inheritance" mean?**
It means I prefer keeping an object inside another object, instead of extending a class. This is called a "has-a" relationship, not "is-a".

Inheritance is fixed at compile time, and it makes tight coupling between parent and child. With composition, I can change the behaviour at runtime, by giving a different object. Strategy and Decorator both use composition.

**If they ask more:** I still use inheritance when it's a true "is-a" relationship. But for just reusing code, composition is safer.

**⭐ Q10. What is the Singleton pattern? How do you create it?**
Singleton makes sure a class has only one object in the application. And it gives one global way to get it.

To create it, I make the constructor private. I keep the instance in a private static field. And I give a public static `getInstance()` method.

I use it for things like a config object, a logger or a cache. But in Spring, I don't write this myself. Spring beans are singletons by default, so the container does it for me.

```java
private static final AppConfig INSTANCE = new AppConfig();
private AppConfig() {}
public static AppConfig getInstance() { return INSTANCE; }
```

**If they ask more:** Singleton makes unit testing harder, because of the global state. That's another reason I prefer Spring's way.

**⭐ Q11. How do you make a Singleton thread-safe?**
There are a few ways. The easiest is eager initialization. The instance is created when the class loads, and the JVM loads a class only once, so it's safe.

For lazy loading, I can use double-checked locking with a `volatile` field. Or I can use a static holder class. The inner class loads only when `getInstance()` is called, and the JVM keeps it thread-safe.

The simplest and safest way is an enum singleton. It's thread-safe, and it's safe from reflection and serialization attacks too.

**If they ask more:** Making the whole `getInstance()` method `synchronized` also works. But it's slow, because every call takes the lock, even after the object exists.

**⭐ Q12. Why is volatile needed in double-checked locking?**
Creating an object is not one step. The JVM allocates memory, runs the constructor, and then assigns the reference. It can reorder these steps.

Without `volatile`, one thread can assign the reference before the constructor finishes. Another thread then sees a non-null reference and uses a half-built object. That causes strange bugs.

`volatile` stops this reordering. It also makes sure the latest value is visible to all threads. So the second thread sees either null or a fully built object.

**If they ask more:** The first null check is outside the lock, for speed. The second check is inside the lock, to make sure only one thread creates the object.

**Q13. How can a Singleton be broken?**
There are three ways. With reflection, someone can call the private constructor. With serialization, deserializing creates a new object. And with cloning, if the class supports it.

An enum singleton is safe from reflection and serialization. For a normal class, I throw an exception in the constructor if the instance already exists. And I add a `readResolve()` method that returns the same instance.

**⭐ Q14. What is the difference between a Spring singleton bean and the Singleton pattern?**
The Singleton pattern gives one object per JVM. The class itself controls this, with a private constructor and a static instance.

A Spring singleton is one object per bean definition, in one Spring container. Spring controls it, and the class is a normal class. So I can still create two beans of the same class, with different names.

Also, if I have two Spring contexts, I get two objects. The Singleton pattern would give just one.

**If they ask more:** A Spring singleton is also easy to test, because I can inject a mock. A pattern singleton with a static `getInstance()` is hard to replace.

**⭐ Q15. Are Spring singleton beans thread-safe?**
Not automatically. Spring creates one object, and all the request threads share it. Spring doesn't add any locking.

So I keep my beans stateless. It means no changing fields in a service or a controller. I use only method parameters and local variables. These are thread-safe because each thread has its own copy.

If I really need shared state, I use thread-safe classes like `ConcurrentHashMap` or `AtomicInteger`. In my plant logistics project, pending Kafka requests were kept in a `ConcurrentHashMap` for this reason.

**If they ask more:** If a bean must have state per request, I can use request scope or prototype scope. But stateless is the best way.

**⭐ Q16. What is the Factory pattern?**
The Factory pattern puts object creation in one place. The caller says what it needs, and the factory decides which class to create.

For example, a `NotificationFactory` has a method `create("EMAIL")`. It returns an `EmailNotification` object. If I add SMS later, I change only the factory. The caller doesn't depend on the concrete classes.

Java has many examples, like `Calendar.getInstance()` and `List.of()`. Spring's `BeanFactory` is also a factory.

**If they ask more:** In Spring, I often don't write a factory. I inject all the implementations as a `Map` and pick one by name. It does the same job.

**Q17. What is the difference between Factory Method and Abstract Factory?**
In Factory Method, the parent class has a method to create an object. The child class decides which object to create. It creates one product.

Abstract Factory is a factory of factories. It creates a whole family of related objects. For example, a `WindowsUIFactory` creates a Windows button and a Windows checkbox. A `MacUIFactory` creates the Mac ones. So the parts always match.

**⭐ Q18. What is the Builder pattern? When do you use it?**
Builder creates an object step by step, with readable method calls. I use it when a class has many fields, especially optional ones. A long constructor is hard to read, and it's easy to mix up the order of the arguments.

For example, `Bid.builder().supplierId(5).amount(price).build()`. Each value has a clear name. I can also make the final object immutable.

In my bidding project, I used Lombok's `@Builder` on DTOs. It writes the whole builder for me.

**If they ask more:** If a field has a default value, I need `@Builder.Default`. Otherwise the builder ignores the default and the field becomes null or zero.

**Q19. What does Lombok @Builder do?**
It generates a static `builder()` method, an inner Builder class with one method for each field, and a `build()` method. I don't have to write this boilerplate code.

If a field has a default value, I must add `@Builder.Default`, or the builder ignores it. On JPA entities, I also add no-args and all-args constructors, because JPA needs the no-args one.

**⭐ Q20. What is the Strategy pattern?**
Strategy puts each way of doing a task in its own class, behind one interface. The right one is chosen at runtime.

For example, I have a `PaymentStrategy` interface, with `UpiPayment` and `CardPayment` classes. The caller picks one and calls `pay()`. It removes long if-else chains. To add a new way, I just add a new class.

`Comparator` is a common example. In my AI project, the LLM client works like this. Each provider is behind one interface, with a fallback to the next provider.

**If they ask more:** Strategy follows the Open/Closed Principle. In Spring, each strategy is a bean, and I can inject them all as a `Map`.

**Q21. How do you avoid a long if-else chain in Spring?**
I make each case a bean that implements the same interface. Spring can inject all of them as a `Map<String, Interface>`, where the key is the bean name.

Then I just take the right bean from the map, with the type from the request. For a new case, I add a new class with `@Service("name")`. I don't touch the old code. This is the Strategy pattern with Spring.

**⭐ Q22. What is the Observer pattern? Where is it used?**
Observer means that when something changes in one object, all its subscribers are notified automatically. The publisher doesn't know who the subscribers are. This keeps the code loosely coupled.

For example, when an order is placed, one service publishes an event. The email service and the stock service both listen to it. The order service doesn't call them directly.

Spring events with `@EventListener` and Kafka publish-subscribe both follow this idea. In my plant logistics project, the central server publishes to a Kafka topic named by plant code, and that plant's server consumes it.

**If they ask more:** Spring events are in the same JVM, and by default they run in the same thread. Kafka is for different services, and it works asynchronously.

**Q23. What is the Adapter pattern?**
An adapter converts one interface into another interface that the client expects. It's like a travel plug adapter. Two classes that can't work together can now work together.

Java examples are `Arrays.asList` and `InputStreamReader`. In my AI project, we use ports and adapters. The Docker adapter and the local adapter both implement our `SandboxPort` interface. So the business code doesn't depend on Docker.

**Q24. What is the Decorator pattern?**
Decorator wraps an object to add new behaviour, without changing its class. The wrapper has the same interface, so the client uses it in the same way.

Java I/O is the classic example. `BufferedReader` wraps `FileReader` and adds buffering. I can also stack many decorators. It's more flexible than creating many subclasses.

**Q25. What is the difference between Decorator and Proxy?**
Both wrap an object and keep the same interface. The difference is in the purpose.

A decorator adds new features, and the client usually builds the layers itself. A proxy controls access to the object, for things like transactions, security or lazy loading. The client usually doesn't even know about it.

**⭐ Q26. What is the Proxy pattern and how does Spring use it?**
A proxy is a stand-in object that controls access to the real object. It has the same interface, and it can run extra code before and after the real call.

Spring uses proxies for AOP. For `@Transactional`, the proxy starts a transaction, calls the real method, and then commits or rolls back. `@Async` and `@Cacheable` work the same way. So my service code stays clean.

In my plant logistics project, Feign clients were just interfaces, and Spring created the proxies for them.

**If they ask more:** Spring uses a JDK proxy if there is an interface, or a CGLIB proxy, which is a subclass. Spring Boot uses CGLIB by default. Because of the proxy, calling a method from the same class skips the extra logic.

**⭐ Q27. Why doesn't @Transactional or @Async work when the method is called from the same class?**
These features work through a proxy. When another bean calls my method, it goes through the proxy, and the proxy adds the transaction or the new thread.

But a call from inside the same class uses `this`. It goes straight to the real object and skips the proxy. So nothing extra happens.

The fix is to move the method to another bean. I faced this in my bidding project. An `@Async` email method didn't run asynchronously, until I moved it to a separate bean.

**If they ask more:** Other options are to inject the bean into itself, or to use `AopContext.currentProxy()`. But moving the method to another class is the cleanest way.

**Q28. What is the difference between a JDK dynamic proxy and a CGLIB proxy?**
A JDK dynamic proxy is created from an interface. So the target class must implement an interface. A CGLIB proxy is created by making a subclass of the target class at runtime.

Spring Boot uses CGLIB by default. Because it's a subclass, final classes and final methods can't be proxied. That's why `@Transactional` doesn't work on a final method.

**Q29. What is the Template Method pattern?**
The parent class fixes the steps of an algorithm in one method. The child classes fill in some of the steps. The order of the steps never changes.

`HttpServlet` is an example. Its `service()` method calls `doGet()` or `doPost()`, which we override. Spring's `JdbcTemplate` uses the same idea with callbacks. Spring handles the connection and the errors, and I only give the SQL and the row mapper.

**Q30. What is the Facade pattern?**
A facade gives one simple method in front of a complex system. The client doesn't need to know about all the small parts.

For example, one `placeOrder()` method can call the inventory, payment and notification services inside. The client calls only one method. SLF4J is a well-known facade for logging libraries.

**⭐ Q31. Which design patterns does Spring use?**
Spring uses many patterns inside. Singleton is for beans, because each bean is one object by default. Factory is in the `BeanFactory`, which creates the beans.

Proxy is for AOP and `@Transactional`. Template Method is in `JdbcTemplate` and `RestTemplate`. Observer is in the application events.

Also, Front Controller is in the `DispatcherServlet`, which receives every request. And Adapter is in the `HandlerAdapter`, which calls different types of handlers in the same way.

**If they ask more:** Dependency Injection itself is not one of the classic patterns. But it's how Spring follows the Dependency Inversion Principle.

**⭐ Q32. Which design patterns have you used in your projects?**
Spring beans are singletons by default, so I keep my services stateless. In my bidding project, I used Builder with Lombok `@Builder` for DTOs. I also wrote a JPA Specification class for dynamic filters.

In my AI project, the LLM client follows a strategy-like design with provider fallback. The sandbox uses ports and adapters, so the business code doesn't depend on Docker.

I've also used the Observer idea through Spring events and Kafka. And I know how Spring's proxies work for `@Transactional` and `@Async`.

**If they ask more:** In my plant logistics project, Feign clients are proxies that Spring creates from interfaces. The Kafka topic per plant is a publish-subscribe, which is the Observer idea.
