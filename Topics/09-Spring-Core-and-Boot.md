# 09 — Spring Core and Spring Boot

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Why we use Spring

Without Spring, every class creates its own helpers with `new`. For example, `OrderService` writes `new OrderRepository()` inside itself. This makes the classes tightly coupled, which means they are stuck to each other. You also cannot give a fake object in a test, and you must write the same code for transactions and security again and again. Spring solves this. It creates the objects for you and connects them to each other. It also gives ready modules for transactions, web APIs, security and data access. So you spend your time on the business logic and not on the plumbing code. For example, with `@Transactional` you do not write begin, commit and rollback yourself. Spring also makes testing easy, because you can inject mocks, and it has a big family like Spring Data, Spring Security and Spring Cloud.

---

### 2. IoC, DI and the container

IoC means Inversion of Control. Normally your code creates and connects its own objects. With IoC, this control goes to the framework. Think of a restaurant. You do not cook the food yourself. You give the order, and the kitchen makes it. Dependency Injection, or DI, is the way Spring does IoC. A class only says what it needs, usually in its constructor, and Spring creates that object and gives it to the class from outside. A bean is simply an object that the Spring container creates and manages. The container is the part of Spring that keeps all the beans, and it reads annotations like `@Service` to know what to create. There are two kinds of container. `BeanFactory` is the basic one, and it creates beans lazily, which means only when someone asks for them. `ApplicationContext` is built on top of it and adds events, messages, and automatic processing of annotations and AOP. It also creates the singleton beans at startup, which is called eager creation. This is good, because if your config has a mistake, the app fails at startup and not later in production. In real apps you always use `ApplicationContext`, and Spring Boot creates it for you.

---

### 3. Types of dependency injection

There are three ways to inject a dependency. In constructor injection, the dependency comes through the constructor. In setter injection, you put `@Autowired` on a setter method, and it is fine for an optional dependency. In field injection, you put `@Autowired` directly on a private field. You should avoid field injection, because the field cannot be `final`, and testing becomes hard. Constructor injection is the best, for four reasons. The fields can be `final`, so the object does not change. The object cannot be created without its dependencies, so you never get a null by mistake. In a test you can write `new BidService(fakeRepo, fakeMail)` without Spring. And if the constructor grows to 8 parameters, it shows you that the class does too much. If a class has only one constructor, you do not need to write `@Autowired`. In my bidding module, my services used Lombok `@RequiredArgsConstructor` with `private final` fields, so I got constructor injection without extra code.

```java
@Service
@RequiredArgsConstructor                     // Lombok writes the constructor for all final fields
public class BidService {
    private final BidRepository bidRepository;
    private final MailService mailService;
}
```

---

### 4. Component, Service, Repository, Controller and @Bean

`@Component` is the base annotation that tells Spring to make a bean from the class. The others are built on it. `@Service` is for business logic, and it only gives a clear name. `@Repository` is for database access, and it also changes database exceptions into Spring's `DataAccessException`. `@Controller` handles web requests and returns views, and `@RestController` is `@Controller` plus `@ResponseBody` for REST APIs. Spring finds all these classes by component scanning. `@SpringBootApplication` scans the package of your main class and all its sub-packages, so a class in a package outside of it will not become a bean. Sometimes you cannot put an annotation on a class, because it comes from a library, like `RestTemplate` or `ObjectMapper`. For this, you write a method in a `@Configuration` class and put `@Bean` on it, like `@Bean public RestTemplate restTemplate() { return new RestTemplate(); }`. The method name becomes the bean name. So `@Component` goes on your own class and is found by scanning, and `@Bean` goes on a method where you build the object yourself, which gives you full control.

---

### 5. Autowired, Qualifier and Primary

`@Autowired` tells Spring to find a bean by its type and inject it. A problem comes when two beans have the same type. For example, `EmailSender` and `SmsSender` both implement `NotificationSender`, and Spring does not know which one to pick, so it throws `NoUniqueBeanDefinitionException`. You have three ways to fix this. `@Primary` makes one bean the default, so it is used when nothing else is said. `@Qualifier("smsSender")` goes at the injection point and names the exact bean, and it wins over `@Primary`. If you want all the beans, you inject a `List<NotificationSender>` or a `Map<String, NotificationSender>`, which is useful for the Strategy pattern. If Spring finds no bean at all, it throws `NoSuchBeanDefinitionException` and the app does not start.

---

### 6. Bean scopes

The scope of a bean tells Spring how many objects to make. The default is `singleton`, which means one object in the container, and it is used for stateless services and repositories. With `prototype`, Spring makes a new object every time someone asks for it. With `request`, there is one object for each HTTP request, and with `session`, one for each user session, and both are for web apps. You change the scope with `@Scope("prototype")`. There is a trap. If you inject a prototype bean into a singleton, the injection happens only once, so the singleton keeps the same one object forever. If you want a new one each time, inject `ObjectProvider<T>` and call `getObject()`. Also, Spring does not manage the full lifecycle of a prototype bean. After it creates the bean, it stops tracking it, so it never calls `@PreDestroy` on it. Singleton beans are not thread-safe by themselves, so do not keep changing state in them.

---

### 7. Bean lifecycle

A bean goes through these steps. First Spring creates the object by calling the constructor. Then it injects the dependencies. Then the `BeanPostProcessor`, which is a hook that runs before and after init, gets a turn, and your `@PostConstruct` method runs. After init, the post processor runs again, and this is the place where proxies are made for `@Transactional` and `@Async`. Then the bean is ready and in use. When the context closes, `@PreDestroy` runs for cleanup. `@PostConstruct` runs once, after the dependencies are injected, so it is a good place for startup logic like loading a cache or scheduling something. `@PreDestroy` is the place to close connections and thread pools. The older ways to do the same work are the `InitializingBean` and `DisposableBean` interfaces, or `initMethod` and `destroyMethod` in `@Bean`, but the annotations are simpler. In Spring Boot 3, these annotations are in the `jakarta.annotation` package, and earlier they were in `javax.annotation`. In my bidding module, I used `@PostConstruct` to schedule the pending bid reminders again when the app started, because scheduled tasks kept in memory are lost on restart.

---

### 8. Circular dependency

A circular dependency means A needs B and B needs A. With constructor injection, Spring cannot decide which one to create first, so it throws `BeanCurrentlyInCreationException` and the app does not start. Since Spring Boot 2.6, circular references are off by default, even with field injection. Setter or field injection can hide the problem for a while, but a circular dependency is a sign of bad design, so you should not depend on that. The best fix is to change the design. You move the common logic into a third class C, and both A and B use C. The second option is to put `@Lazy` on one side, so Spring gives a proxy there and builds the real bean later. The last option is setter injection. The property `spring.main.allow-circular-references=true` is only a temporary trick and not a real fix.

---

### 9. Spring and Spring Boot

Spring Boot is not a different framework. It is Spring with the setup done for you. In plain Spring, you write the configuration yourself, you choose every dependency and its version, you deploy a WAR file to an external Tomcat, and you set up monitoring yourself. Spring Boot gives you auto-configuration, starter dependencies whose versions Boot manages, an embedded server so you run the app with `java -jar app.jar`, and Actuator for monitoring. It also gives sensible defaults, so you do not need XML files, and you can change any default in `application.yml`. Spring Boot 3 has some important changes. It needs Java 17 at minimum. The `javax.*` packages changed to `jakarta.*`. It supports `ProblemDetail` for error responses, GraalVM native images, and Micrometer observability. From Boot 3.2, you also get virtual threads with `spring.threads.virtual.enabled=true`, and a new `RestClient`.

---

### 10. @SpringBootApplication and auto-configuration

`@SpringBootApplication` is a combination of three annotations. `@SpringBootConfiguration` says this class is a `@Configuration`. `@EnableAutoConfiguration` turns on auto-configuration. `@ComponentScan` scans this package and its sub-packages. You can exclude one auto-configuration with `exclude`, and you can change the scan with `scanBasePackages`. Auto-configuration means Boot looks at your classpath and your properties, and then creates the beans by itself. For example, if `spring-boot-starter-data-jpa` is on the classpath and you gave a database URL, Boot creates the `DataSource`, the `EntityManagerFactory` and the transaction manager for you. It does this with `@Conditional` annotations. `@ConditionalOnClass` creates a bean only if a class is on the classpath. `@ConditionalOnProperty` needs a property to be set. `@ConditionalOnBean` needs another bean to exist, and `@ConditionalOnWebApplication` needs a web app. The most important one is `@ConditionalOnMissingBean`, which creates the default bean only if you have not made your own. So your own config always wins. In Boot 3, the auto-configuration classes are listed in the file `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`, and older versions used `spring.factories`. To see what was configured and what was not, set `debug=true`, and at startup you get a condition evaluation report.

---

### 11. Starters and the embedded server

A starter is one dependency that brings all the libraries for one job, in the right versions. For example, `spring-boot-starter-web` brings Spring MVC, an embedded Tomcat and Jackson. `spring-boot-starter-data-jpa` brings Hibernate and HikariCP. There are also starters for security, validation, test (JUnit 5, Mockito and AssertJ) and actuator. Boot's parent, called the BOM, manages the versions, so you get fewer version conflicts. The embedded server is a server that lives inside your app. The default is Tomcat on port 8080, and you change the port with `server.port=9090`. If you want Jetty, you exclude Tomcat and add the Jetty starter. Your app is built as a fat jar, which means one jar with everything inside, so `java -jar app.jar` starts the server. This also makes it easy to put the app in Docker.

---

### 12. Configuration, @Value and profiles

You can keep settings in `application.properties` or `application.yml`. Both do the same work, but YAML shows nesting more clearly. When the same property is set in many places, the stronger one wins. The order from strongest to weakest is command-line arguments like `--server.port=9000`, then environment variables like `SERVER_PORT`, then `application-{profile}.properties`, then `application.properties`. So the same jar can run in every environment, and you only change the environment variables. You should not keep passwords in the files. To read a value, you have two ways. `@Value("${app.reminder.minutes:10}")` reads one value, and the part after the colon is a default value. `@ConfigurationProperties(prefix = "app.mail")` puts a whole group of settings into one class. It is type-safe, and it supports relaxed binding, which means `app.mail.from` and `APP_MAIL_FROM` both work. You can also add `@Validated` to it, so the app fails at startup if a required setting is missing. You register it with `@EnableConfigurationProperties` or `@ConfigurationPropertiesScan`. A simple rule is to use `@Value` for one or two values and `@ConfigurationProperties` for a group of related settings. Profiles are for different environments like dev, test and prod. You make files like `application-dev.yml` and `application-prod.yml`, and you keep the common settings in `application.yml`. You turn a profile on with `spring.profiles.active=dev` or with the environment variable `SPRING_PROFILES_ACTIVE=prod`, and in production you set it outside the jar. You can also make a bean only for one profile with `@Profile("dev")`, for example a fake email sender in dev.

```java
@Value("${app.reminder.minutes:10}")       // 10 is the default value
private int reminderMinutes;

@ConfigurationProperties(prefix = "app.mail")
public record MailProperties(String from, String host, int port) {}
```

---

### 13. REST controller annotations

A `@Controller` treats the return value of a method as the name of a view, like a Thymeleaf or JSP page. A `@RestController` is `@Controller` plus `@ResponseBody`, so the returned object goes out directly as JSON, made by Jackson. In a normal `@Controller`, you can still return JSON from one method by putting `@ResponseBody` on it. You put `@RequestMapping("/api/bids")` on the class for the base path, and `@GetMapping`, `@PostMapping`, `@PutMapping`, `@PatchMapping` and `@DeleteMapping` on the methods. To read data from the request, you have a few annotations. `@PathVariable` takes a value from the URL path, like `/bids/{id}`, and it identifies one resource. `@RequestParam` takes a value from the query string, like `/bids?status=OPEN`, and it is used for filter, sort and page. It is required by default, and you make it optional with `required = false` or a `defaultValue`. `@RequestBody` turns the JSON body into a Java object. `@RequestPart` takes one part of a multipart request, so you can send a file and JSON together, like `@RequestPart("file") MultipartFile file` and `@RequestPart("data") BidRequest data`. `@RequestHeader` reads a header. There is a trap with Jackson. If a JSON field name does not match the DTO field name, Spring Boot does not give an error. It skips the field, and the value stays at the default, null or 0. In my bidding module, I fixed this kind of bug, where a field name mismatch made a last-minute extension silently become 0.

---

### 14. ResponseEntity and global exception handling

`ResponseEntity` gives you control of the whole HTTP response, which is the status code, the headers and the body. For example, `ResponseEntity.ok(dto)` gives 200, and `ResponseEntity.status(HttpStatus.CREATED).body(dto)` gives 201. If you just return an object, the status is always 200. For simple cases you can use `@ResponseStatus` on the method, but `ResponseEntity` is better when the status depends on your logic. For errors, you should not write try-catch in every controller. You handle them in one place with a class marked `@RestControllerAdvice`, which is `@ControllerAdvice` plus `@ResponseBody`. Inside it, each `@ExceptionHandler` method handles one exception type and returns a `ResponseEntity`. Spring picks the most specific handler, so you keep one `@ExceptionHandler(Exception.class)` as the last fallback. The benefit is that all your APIs return errors in the same format, the controllers stay clean, and the stack trace does not leak to the client. In Spring 6 and Boot 3, there is also a standard error format called `ProblemDetail`, from RFC 7807. In my bidding module, the API returned 409 Conflict when two suppliers had a tie in a bid.

```java
@RestControllerAdvice
public class GlobalExceptionHandler {
    @ExceptionHandler(BidNotFoundException.class)
    public ResponseEntity<ErrorResponse> handleNotFound(BidNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(new ErrorResponse("NOT_FOUND", ex.getMessage()));
    }
}
```

---

### 15. Validation

For validation, you add the `spring-boot-starter-validation` dependency, because the web starter does not bring it any more. You put rules on the fields of your DTO, like `@NotNull`, `@Positive`, `@Size(max = 200)`, `@Email`, `@Pattern`, `@Min`, `@Max`, `@Past` and `@Future`. Then in the controller you write `@Valid @RequestBody BidRequest request`. If the data is wrong, Spring throws `MethodArgumentNotValidException`, and the response is 400 Bad Request. You catch it in your `@RestControllerAdvice` and send the errors field by field. Three annotations are easy to mix up. `@NotNull` only rejects null, so an empty string passes. `@NotEmpty` rejects null and an empty value, but a string of only spaces passes. `@NotBlank` rejects null, empty and spaces-only strings, and it works for Strings. `@Valid` is the standard Jakarta annotation, and it also checks nested objects, if you put `@Valid` on the nested field too. `@Validated` is from Spring, and it supports validation groups. If you put it on a class, it also validates the method parameters of that bean. For a custom rule, you write your own annotation and a `ConstraintValidator`. In Boot 3, the imports are from `jakarta.validation` and not `javax`.

```java
public record BidRequest(
        @NotNull Long auctionId,
        @NotNull @Positive BigDecimal amount,
        @NotBlank @Size(max = 200) String remarks) {}
```

---

### 16. AOP

A cross-cutting concern is work that you need in many places but is not business logic, like logging, security, transactions and timing. AOP, which means Aspect Oriented Programming, lets you write this work in one place and attach it wherever you need. It has four main words. An aspect is the class that holds the cross-cutting logic, marked with `@Aspect`. An advice is the actual code that runs, and it has a time to run, which is `@Before`, `@After`, `@AfterReturning`, `@AfterThrowing` or `@Around`. A pointcut is an expression that says where the advice should be applied. A join point is the place where the advice is applied, and in Spring AOP it is always a method execution. `@Around` is the most powerful. It runs before and after the method, and it can even skip the method. A common use is to log the time a method takes. Spring AOP works with proxies, as you saw in the Proxy pattern in the SOLID file. So it works only on Spring beans, not on private methods, and not on calls inside the same class. If you need more power, like field access, you need AspectJ. `@Transactional`, `@Async`, `@Cacheable` and `@PreAuthorize` are all AOP.

```java
@Around("execution(* com.example.service..*(..))")
public Object time(ProceedingJoinPoint pjp) throws Throwable {
    long start = System.currentTimeMillis();
    try { return pjp.proceed(); }          // runs the real method
    finally { log.info("{} took {} ms", pjp.getSignature(), System.currentTimeMillis() - start); }
}
```

---

### 17. @Transactional

A transaction is a group of database operations that work as one unit. Either all of them happen or none of them happen. For example, in a money transfer, if the money leaves one account but does not reach the other, both are undone. `@Transactional` works through a proxy. When you call the method, the proxy starts a transaction, then the real method runs, and if all is fine the proxy commits. If an exception comes, it rolls back. The transaction is tied to the current thread through a transaction manager, so a new thread, like in `@Async`, does not share it. You put it on the service layer, because that is where a business operation starts and ends.

Propagation says what happens when a transactional method is called from inside another transaction. The default is `REQUIRED`. If a transaction is already running, the method joins it, and if not, it starts a new one. `REQUIRES_NEW` always starts a new transaction, and the outer one waits, which we call suspended. The new one commits or rolls back by itself. It is good for an audit log, which must be saved even if the main work fails, but it uses one more database connection at the same time. `NESTED` makes a savepoint inside the outer transaction, and if the inner work fails, it rolls back only to that savepoint. There is a trap with `REQUIRED`. If the inner method throws an exception and the outer method catches it, the whole transaction is already marked rollback-only, so at commit you get `UnexpectedRollbackException`. Isolation says whether one transaction can see the unfinished data of another. A dirty read means you read data that another transaction has not committed. A non-repeatable read means you read the same row twice and the value is different, because someone committed an update in between. A phantom read means you run the same query twice and new rows appear in the second result. `READ_UNCOMMITTED` stops none of them. `READ_COMMITTED` stops dirty reads. `REPEATABLE_READ` also stops non-repeatable reads. `SERIALIZABLE` stops all three. A higher level is safer but slower. The default is `Isolation.DEFAULT`, which means the database default, and that is REPEATABLE_READ in MySQL InnoDB and READ_COMMITTED in PostgreSQL.

By default, a transaction rolls back on unchecked exceptions, which are `RuntimeException` and `Error`. It does not roll back on checked exceptions. You use `rollbackFor = Exception.class` to roll back on checked ones too, and `noRollbackFor` to skip rollback for an exception. With `readOnly = true`, you tell Spring this method only reads. Hibernate then skips dirty checking and flush, so it is faster. When `@Transactional` does not work, the reason is usually one of five things. The first is self-invocation, where you call `this.save()` inside the same class, so the proxy is skipped, and you fix it by moving the method to another bean or by using `TransactionTemplate`. The second is a private method, which the proxy cannot intercept, so the annotation should be on a public method of a bean. The third is an exception that you caught and hid, so the proxy never saw it and committed. The fourth is a checked exception without `rollbackFor`. The fifth is an object that is not a Spring bean, because you created it with `new`. In my bidding module, I used `@Transactional(rollbackFor = Exception.class)`, so the whole bid operation rolled back even on a checked exception.

---

### 18. @Async

`@Async` runs a method in a different thread, so the caller does not wait. For example, you give the user a response at once, and the email goes in the background. You put `@EnableAsync` on a config class and `@Async` on the method. The return type is `void`, or `CompletableFuture<T>` if you need the result. It works through a proxy, so if you call the method from the same class, it will not run asynchronously, and it does not work on private methods either. Spring Boot gives a default thread pool, but in production it is better to set up your own `ThreadPoolTaskExecutor` with a pool size, a queue and a thread name. An exception in a `void` async method does not reach the caller, so you handle it inside the method or you set an `AsyncUncaughtExceptionHandler`. It is a new thread, so the transaction and the security context of the caller do not go with it. In my bidding module, supplier invitation emails were sent with `@Async`, using a FreeMarker template. At first the email method was called from the same class, so it was not async, and it worked after I moved it to a separate bean.

---

### 19. @Scheduled

`@Scheduled` runs a method automatically by time, and you need `@EnableScheduling` on a config class. There are three main options. `fixedRate = 5000` runs every 5 seconds, counting from the start of the last run, and it is good for a heartbeat or regular polling. `fixedDelay = 5000` waits 5 seconds after the last run has finished, so it is good when you need a sure gap between runs. `cron` runs by the calendar, like `cron = "0 0 9 * * MON-FRI"` for 9 in the morning on every weekday. A Spring cron has 6 fields, which are second, minute, hour, day, month and weekday. For example, every 10 minutes is `"0 */10 * * * *"`. You can add `initialDelay` to wait before the first run, and `zone = "Asia/Kolkata"` for the timezone. There are some problems to watch. The default scheduler of Spring Boot has only one thread, so one long job blocks the others, and you fix it by raising `spring.task.scheduling.pool.size` or giving your own `ThreadPoolTaskScheduler`. If the app runs on 3 servers, the job runs on all 3, and if you want it to run only once, you use a lock like ShedLock. For a task at one exact time at runtime, you use `taskScheduler.schedule(task, instant)`. In my bidding module, a `@Scheduled` job ran every 10 minutes, and a `ThreadPoolTaskScheduler` with pool size 10 scheduled the reminder emails 10 minutes before an auction started.

---

### 20. Application events

Application events let one piece of work trigger another, without joining the two classes directly, which is the Observer pattern. You publish with `eventPublisher.publishEvent(new MessageSavedEvent(messageId))`, and you listen with a method marked `@EventListener`. By default, `@EventListener` is synchronous, which means it runs in the same thread and the same transaction. If you want a separate thread, you add `@Async` too. `@TransactionalEventListener(phase = AFTER_COMMIT)` is a special one. The listener runs only after the publisher's transaction has committed successfully, and it does not run if the transaction rolls back. So you never get the problem of "the data was not saved but the email was sent". The other phases are `BEFORE_COMMIT`, `AFTER_ROLLBACK` and `AFTER_COMPLETION`. There are two things to remember. If the AFTER_COMMIT listener must write to the database, it needs `REQUIRES_NEW`, because the old transaction is already committed, and data written inside it would not be committed. And if no transaction is active when the event is published, the listener does not run by default, but you can set `fallbackExecution = true` to change that. In my Rendra project, after a message is saved, a `@TransactionalEventListener(phase = AFTER_COMMIT)` calls a service in a `REQUIRES_NEW` transaction, which creates the agent run, so if the message is not committed, no agent run is made.

---

### 21. Actuator, DevTools and CommandLineRunner

Actuator comes from `spring-boot-starter-actuator`, and it gives ready endpoints for monitoring in production. `/actuator/health` shows whether the app is up and also checks the database, and load balancers and Kubernetes watch it. There are also `/info`, `/metrics`, `/env`, `/loggers`, which lets you change a log level at runtime, and `/prometheus` with Micrometer. By default only `health` is open on the web. You open others with `management.endpoints.web.exposure.include=health,info,metrics`, and you must secure the sensitive ones. DevTools restarts the app by itself when you change the code in development, and it gives browser LiveReload. It turns itself off when the app runs from a packaged jar with `java -jar`, so it does not run in production. `CommandLineRunner` and `ApplicationRunner` run your code once, after the app has fully started, for things like seed data or cache warm-up. `CommandLineRunner` gets the arguments as a `String[]`, and `ApplicationRunner` gets parsed `ApplicationArguments`. `@PostConstruct` runs when one bean is ready, but a runner runs after the whole context is ready.

---

### 22. How a request flows in Spring Boot

A request first goes through the filters, like the Spring Security filter chain that checks a JWT. Then it reaches the `DispatcherServlet`, which is the front controller, and every request comes to it first. The `HandlerMapping` looks at the URL and the HTTP method and finds the right controller method. Then the interceptors run their `preHandle`. Then the `HandlerAdapter` calls the controller method. Before that, Jackson's `HttpMessageConverter` changes the JSON body into a Java object, and `@Valid` checks it. The controller calls the service, which runs inside the `@Transactional` proxy, and the service calls the repository, which talks to the database. The returned object is changed back to JSON by Jackson, and it goes out as the HTTP response. If an exception comes anywhere in between, the `@RestControllerAdvice` handles it. A filter belongs to the servlet container, and it runs before the `DispatcherServlet`, so it is used for security and CORS. An interceptor belongs to Spring MVC, and it runs before and after the controller, with `preHandle`, `postHandle` and `afterCompletion`.

---

### Quick revision

- IoC: the framework creates objects. DI: Spring gives the dependencies. Constructor injection is best
- `@Repository` translates exceptions. `@Bean` is for library classes. `@Qualifier` beats `@Primary`
- Default scope is singleton. A prototype inside a singleton is injected only once
- Lifecycle: constructor, inject, `@PostConstruct`, proxy, use, `@PreDestroy`
- `@SpringBootApplication` = configuration + auto-configuration + component scan
- Auto-configuration uses `@Conditional`, and your own bean wins (`@ConditionalOnMissingBean`)
- Strongest setting first: command line, environment variables, profile file, `application.properties`
- `@Transactional` uses a proxy, default REQUIRED, rolls back only on unchecked exceptions
- Calling from the same class skips the proxy, so `@Transactional` and `@Async` do nothing
- `REQUIRES_NEW` is a separate transaction. An `AFTER_COMMIT` listener runs only after commit
- fixedRate counts start to start, fixedDelay counts end to start. The default scheduler has one thread
- Flow: Filter, DispatcherServlet, HandlerMapping, Controller, Service, Repository, JSON

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. Why do we use Spring?**
Without Spring, classes create their own dependencies with `new`. So the code is tightly coupled and hard to test. Spring creates the objects and connects them for us.

It also gives ready support for transactions, web APIs, security and data access. So I don't write this plumbing code again and again. I can focus on the business logic.

For example, with `@Transactional` I don't write begin, commit and rollback code myself.

**If they ask more:** Spring also makes testing easy, because I can inject mocks. And it has a big ecosystem, like Spring Data, Spring Security and Spring Cloud.

**⭐ Q2. What are IoC and dependency injection?**
IoC means Inversion of Control. The framework controls object creation, instead of my code. I don't write `new` for my dependencies.

Dependency injection is how Spring does it. A class just declares what it needs, usually in the constructor. Spring creates those objects and gives them to the class.

So the classes stay loosely coupled and easy to test. In a test, I can pass a mock instead of the real object.

**If they ask more:** Spring keeps all the beans in the IoC container, which is the ApplicationContext. It reads annotations like `@Service` to know what to create.

**Q3. What is the difference between BeanFactory and ApplicationContext?**
BeanFactory is the basic container, and it creates beans lazily. ApplicationContext extends it. It creates singleton beans at startup, so errors come early.

It also adds events, messages and automatic annotation and AOP processing. In real apps, we always use ApplicationContext. Spring Boot creates it for us.

**⭐ Q4. What are the types of dependency injection? Which one is best?**
There are three types. Constructor injection, setter injection and field injection with `@Autowired`.

Constructor injection is the best. The fields can be `final`, so they can't change. The object can't be created without its dependencies. And I can test the class without Spring.

Field injection is short, but it hides the dependencies and makes testing harder. I use Lombok's `@RequiredArgsConstructor`, which creates the constructor for all final fields.

**If they ask more:** I use setter injection only for optional dependencies. Also, constructor injection shows early if a class has too many dependencies, which is a design smell.

**⭐ Q5. What is the difference between @Component, @Service, @Repository and @Controller?**
All of them create Spring beans. `@Component` is the generic one. The other three are specialized versions of it.

`@Service` is for business logic, and it's just for clarity. `@Controller` handles web requests. `@Repository` is for data access, and it also converts database exceptions into Spring's `DataAccessException`.

So technically they're almost the same. But using the right one makes the code easier to read.

**If they ask more:** Spring finds them by component scanning. It scans the package of the main class and all the sub-packages.

**⭐ Q6. What is the difference between @Component and @Bean?**
`@Component` goes on a class. Spring finds it through component scanning and creates the bean automatically.

`@Bean` goes on a method inside a `@Configuration` class. I write the code that creates the object, and Spring manages what the method returns.

I use `@Bean` for third-party classes, like `RestTemplate` or `ObjectMapper`. I can't add annotations to their source code. I also use it when the object needs some custom setup.

**If they ask more:** `@Bean` gives me full control over how the object is built. `@Component` is simpler for my own classes.

**⭐ Q7. There are two beans of the same type. How does Spring choose?**
By default, it fails with `NoUniqueBeanDefinitionException`. Spring can't guess which one I want.

I have two options. I can mark one bean with `@Primary`, to make it the default. Or I can use `@Qualifier` with the bean name at the injection point, to pick a specific one.

If both are present, `@Qualifier` wins over `@Primary`. Another way is to name the field with the same name as the bean.

**If they ask more:** If I want all the beans, I can inject a `List` or a `Map` of that type. That's useful for the Strategy pattern.

**⭐ Q8. What are bean scopes?**
Scope decides how many objects Spring creates for a bean. Singleton is the default. There's one object per container, and everyone shares it.

Prototype creates a new object every time the bean is requested. For web apps, there are also request scope, which is one per HTTP request, and session scope, which is one per user session. There are also application and websocket scopes.

I use singleton for almost everything, and I keep those beans stateless.

**If they ask more:** Spring doesn't manage the full lifecycle of prototype beans. It doesn't call `@PreDestroy` on them.

**Q9. What happens if you inject a prototype bean into a singleton bean?**
The prototype is injected only once, when the singleton is created. So the singleton keeps using the same object every time. It's not a new object per call.

If I need a new one every time, I inject an `ObjectProvider` and call `getObject()` when I need it.

**⭐ Q10. Explain the bean lifecycle.**
Spring creates the object and injects the dependencies. Then it runs the BeanPostProcessors and the `@PostConstruct` method. Proxies for things like `@Transactional` are created at this stage.

After this, the bean is ready to use. When the context closes, the `@PreDestroy` method runs for cleanup, like closing connections.

In my bidding project, I used `@PostConstruct` to re-schedule the pending reminder emails when the app starts.

**If they ask more:** I can also implement `InitializingBean` and `DisposableBean`, or use `initMethod` in `@Bean`. But the annotations are simpler. Also, `@PostConstruct` runs after injection, so the dependencies are ready.

**⭐ Q11. What is a circular dependency and how do you fix it?**
It's when bean A needs bean B, and bean B needs bean A. With constructor injection, Spring can't decide which one to create first. So the app fails at startup.

Since Spring Boot 2.6, circular references are blocked by default. The best fix is to change the design. I move the common logic into a third class that both can use.

A quick fix is `@Lazy` on one of the injection points. But it only hides the design problem.

**If they ask more:** Setter or field injection can hide the problem for a while. But I don't depend on that, because a circular dependency is a sign of bad design.

**⭐ Q12. What is the difference between Spring and Spring Boot?**
Spring is the core framework. It gives dependency injection, AOP, transactions and the web module. But with plain Spring, I have to configure many things myself.

Spring Boot is built on top of Spring. It adds auto-configuration, starter dependencies and an embedded server like Tomcat. It also adds production features like Actuator.

So with Boot, I can start a working app in minutes, and run it with `java -jar`. It doesn't replace Spring. It makes Spring easier to use.

**If they ask more:** Boot also gives sensible defaults, so I don't need XML files. I can change any default in `application.yml`.

**⭐ Q13. What does @SpringBootApplication do?**
It's a combination of three annotations. They are `@SpringBootConfiguration`, `@EnableAutoConfiguration` and `@ComponentScan`.

`@SpringBootConfiguration` marks the class as the main configuration class. `@EnableAutoConfiguration` turns on auto-configuration. `@ComponentScan` scans the main class's package and all the sub-packages for beans.

Because of this scan, I put the main class in the root package. If my beans are outside it, Spring won't find them.

**If they ask more:** I can exclude one auto-configuration with `exclude`. And I can change the scan with `scanBasePackages`.

**⭐ Q14. How does auto-configuration work?**
Spring Boot looks at the classpath and the properties, and it creates the beans the app probably needs. For example, if it finds the H2 or MySQL driver and Spring Data JPA, it creates a `DataSource`.

It uses conditions like `@ConditionalOnClass` and `@ConditionalOnMissingBean`. So if I define my own bean, Boot's default bean backs off.

I can see the full report by setting `debug=true`. And I can turn off one auto-configuration with the `exclude` attribute.

**If they ask more:** In Boot 3, the auto-configuration classes are listed in a file named `META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`. Older versions used `spring.factories`.

**Q15. What are starters and the embedded server?**
A starter is one dependency that brings all the libraries for a feature, with versions that work together. For example, `spring-boot-starter-web` brings Spring MVC, embedded Tomcat and Jackson.

Because the server is embedded, the app runs as a single jar with `java -jar`. I don't need to install Tomcat and deploy a war file. I can also switch to Jetty or Undertow if I need to.

**⭐ Q16. What is the difference between @Value and @ConfigurationProperties?**
`@Value` reads a single property, like `@Value("${app.name}")`. I can also give a default value. It's good for one or two values.

`@ConfigurationProperties` binds a whole group of properties with a common prefix into one class. It's type-safe, and it supports relaxed binding and validation. So `max-retries` in the file can bind to `maxRetries` in the class.

I use it when I have a group of related settings, like for a mail server or an API client.

**If they ask more:** I can put `@Validated` on the properties class. Then the app fails at startup if a required setting is missing, which is good.

**⭐ Q17. What are profiles?**
Profiles let me use different configuration for different environments, like dev, test and prod. For example, dev uses a local database, and prod uses the real one.

I keep files like `application-dev.yml` and `application-prod.yml`. I activate one with `spring.profiles.active`. I can also create a bean only for one profile, using `@Profile("dev")`.

This way the same jar can run in every environment. Only the active profile changes.

**If they ask more:** In production, I set the active profile with an environment variable, not inside the jar. And I keep secrets like passwords in environment variables, not in the files.

**⭐ Q18. What is the difference between @Controller and @RestController?**
`@Controller` returns a view name, like a Thymeleaf or JSP page. The view resolver then renders the HTML.

`@RestController` is `@Controller` plus `@ResponseBody`. So the returned object is converted to JSON by Jackson and sent in the response body.

For REST APIs, I always use `@RestController`. With my React frontend, the backend only sends JSON.

**If they ask more:** In a normal `@Controller`, I can still return JSON from one method by putting `@ResponseBody` on it. And if I return a `ResponseEntity`, I can also set the status code and headers.

**⭐ Q19. What is the difference between @PathVariable and @RequestParam?**
`@PathVariable` reads a value from the URL path. For example, the id in `/users/5`. `@RequestParam` reads a value from the query string. For example, `city` in `/users?city=Delhi`.

I use path variables to identify one resource. I use request params for optional things, like filtering, sorting and paging.

```java
@GetMapping("/users/{id}")
User get(@PathVariable Long id, @RequestParam(defaultValue = "false") boolean full)
```

**If they ask more:** A `@RequestParam` is required by default. I can make it optional with `required = false` or a `defaultValue`.

**Q20. What are @RequestBody and @RequestPart?**
`@RequestBody` converts the JSON body of the request into a Java object, using Jackson. I use it for POST and PUT requests.

`@RequestPart` reads one part of a multipart request. So I can upload a file and some JSON data in the same request. For a single file only, I can use `@RequestParam MultipartFile`.

**⭐ Q21. Why do you use ResponseEntity?**
It gives me full control of the HTTP response. I can set the status code, the headers and the body. If I return just an object, the status is always 200.

For example, I return 201 when something is created, or 404 when it's not found. In my bidding project, a tie between two suppliers returned 409 Conflict.

```java
return ResponseEntity.status(HttpStatus.CONFLICT).body(error);
```

**If they ask more:** For simple cases, I can use `@ResponseStatus` on the method. But `ResponseEntity` is better when the status depends on the logic.

**⭐ Q22. How do you handle exceptions globally?**
I create a class with `@RestControllerAdvice`. Inside it, I write `@ExceptionHandler` methods, one for each exception type.

Each method returns a `ResponseEntity` with the right status and a common error format. For example, 404 for a `NotFoundException`, 400 for a validation error, and 500 for everything else.

So the controllers stay clean, without try-catch. And the client gets a clear message, and never sees a stack trace.

**If they ask more:** In Spring Boot 3, I can also use `ProblemDetail`. It's the standard format for error responses from RFC 7807.

**⭐ Q23. How do you validate a request in Spring Boot?**
I add the validation starter. Then I put annotations like `@NotNull`, `@NotBlank` and `@Size` on the DTO fields. In the controller, I add `@Valid` before `@RequestBody`.

If the data is wrong, Spring throws `MethodArgumentNotValidException`, and the response is 400. I handle it in the global handler. There I read the field errors and send them back, field by field.

So the service layer always gets clean data.

**If they ask more:** For a custom rule, I can write my own annotation with a `ConstraintValidator`. In Boot 3, the imports are from `jakarta.validation`, not `javax`.

**Q24. What is the difference between @NotNull, @NotEmpty and @NotBlank?**
`@NotNull` only checks that the value isn't null. `@NotEmpty` also checks that it isn't empty. It works for strings, collections and arrays.

`@NotBlank` is only for strings. It rejects null, an empty string, and a string with only spaces. For a name field, I usually use `@NotBlank`.

**Q25. What is the difference between @Valid and @Validated?**
`@Valid` is the standard Jakarta annotation. It also validates nested objects, if I put it on the nested field.

`@Validated` is from Spring. It supports validation groups. When I put it on a class, Spring also validates the method parameters of that bean, like `@RequestParam` values or service methods.

**⭐ Q26. What is AOP? Explain its terms.**
AOP keeps cross-cutting code in one place. Cross-cutting means code like logging, security and transactions, which is needed in many places. Without AOP, I would repeat it in every method.

An aspect is the class with that logic. An advice is the code that runs, like before, after or around a method. A pointcut is the expression that says where to apply it. A join point is the actual method execution.

Spring AOP works with proxies. `@Transactional` is built on it.

**If they ask more:** Spring AOP supports only method execution on Spring beans. For more power, like field access, I would need AspectJ. A common use is an `@Around` advice to log the time taken by a method.

**⭐ Q27. How does @Transactional work?**
Spring wraps the bean in a proxy. When someone calls the method, the proxy starts a transaction first. Then it runs my method.

If the method finishes normally, the proxy commits. If a runtime exception is thrown, the proxy rolls back. So I don't write begin, commit or rollback code myself.

It works only for calls that come from outside the bean, because they pass through the proxy.

**If they ask more:** The transaction is tied to the current thread, using a transaction manager. That's why a new thread, like in `@Async`, doesn't share it.

**⭐ Q28. What is the difference between REQUIRED and REQUIRES_NEW?**
These are propagation types. `REQUIRED` is the default. It joins the current transaction, or starts a new one if there isn't one.

`REQUIRES_NEW` always starts a new transaction. It pauses the current one. So it commits or rolls back on its own, and the outer transaction is not affected by it.

In my AI project, an after-commit event listener calls a service in a `REQUIRES_NEW` transaction to create the agent run.

**If they ask more:** I use `REQUIRES_NEW` for things like audit logs, which must be saved even if the main transaction fails. But it uses one more database connection at the same time.

**Q29. What are isolation levels?**
They decide how much one transaction can see of another transaction's changes. `READ_UNCOMMITTED` allows dirty reads. `READ_COMMITTED` stops dirty reads.

`REPEATABLE_READ` also stops non-repeatable reads. `SERIALIZABLE` stops phantom reads too, but it's the slowest. By default, Spring uses the database's default level.

**⭐ Q30. When does @Transactional roll back?**
By default, it rolls back only for unchecked exceptions, which are `RuntimeException` and `Error`. It doesn't roll back for checked exceptions. The transaction commits instead.

To roll back for checked exceptions too, I set `rollbackFor = Exception.class`. I did this in my bidding module, so the whole bid operation rolls back on any exception.

```java
@Transactional(rollbackFor = Exception.class)
```

**If they ask more:** If I catch the exception inside the method and don't throw it again, the proxy doesn't know about it. So the transaction commits.

**⭐ Q31. Why does @Transactional sometimes not work?**
The most common reason is self-invocation. A method calls another method in the same class, so the proxy is skipped. The fix is to move the method to another bean.

Other reasons are also common. The annotation is on a private or final method. The exception is caught and hidden. A checked exception is thrown without `rollbackFor`. Or the object isn't a Spring bean, because I created it with `new`.

When I debug this, I first check if the call goes through the proxy.

**If they ask more:** The annotation should be on the public method of a bean.

**Q32. What does readOnly = true do?**
It's a hint for methods that only read data. Hibernate skips dirty checking and flushing, so it's faster and uses less memory.

It also tells the database driver that this is a read-only transaction. Some databases can use this for better performance. But I shouldn't write data inside such a method.

**⭐ Q33. How does @Async work? What should you be careful about?**
I add `@EnableAsync`. Then a method with `@Async` runs in a separate thread from a thread pool, so the caller doesn't wait. It returns `void` or a `CompletableFuture`.

It works through a proxy, so calling it from the same class doesn't work. I learned this in my bidding project, where the email method had to move to another bean. I used it for invitation emails with FreeMarker templates.

Also, the caller's transaction doesn't carry over to the new thread. And I should define my own thread pool, because the default one is not good for production.

**If they ask more:** Exceptions in a `void` async method are not seen by the caller. So I handle them inside the method, or I use an `AsyncUncaughtExceptionHandler`.

**⭐ Q34. What is the difference between fixedRate, fixedDelay and cron?**
`fixedRate` runs the task at a fixed interval, counted from the start of the last run. `fixedDelay` waits a fixed time after the last run finishes. `cron` runs at calendar times, like every weekday at 9 AM.

For example, with `fixedDelay` of 10 minutes, the next run starts 10 minutes after the last one ends. So two runs never overlap. Spring cron has six fields, and the first one is seconds.

```java
@Scheduled(cron = "0 0 9 * * MON-FRI")
```

**If they ask more:** I need `@EnableScheduling` for these to work. In my bidding project, I used a `@Scheduled` job every 10 minutes for reminder emails.

**Q35. What problems can @Scheduled have?**
The default scheduler has only one thread. So one slow job can block the others. I fix it by increasing the pool size, or by using my own `ThreadPoolTaskScheduler`. In my bidding project, I used one with a pool of 10 for reminder emails.

Also, if the app runs on many servers, the job runs on every server. So I need a lock, like ShedLock.

**⭐ Q36. What is @TransactionalEventListener and why use AFTER_COMMIT?**
It's an event listener that is tied to the publisher's transaction. A normal listener runs immediately, even if the transaction later rolls back.

With `AFTER_COMMIT`, the listener runs only after the transaction commits successfully. So it never acts on data that was rolled back.

There's one catch. After the commit, the old transaction is finished. If the listener writes to the database, it needs a `REQUIRES_NEW` transaction. In my AI project, the agent run is created this way, only after the user's message is saved.

**If they ask more:** If there's no active transaction when the event is published, the listener doesn't run by default. I can set `fallbackExecution = true` to change this.

**Q37. What is Spring Boot Actuator?**
It gives ready endpoints to monitor the app, like health, metrics, info and loggers. I add the `spring-boot-starter-actuator` dependency.

Load balancers and Kubernetes use the health endpoint to check if the app is alive. By default, only health is exposed over the web. I expose more endpoints only if needed, and I secure them.

**Q38. What are DevTools and CommandLineRunner?**
DevTools restarts the app automatically when the code changes, during development. It turns off by itself in a packaged jar.

`CommandLineRunner` runs some code once, after the application has fully started. For example, to load seed data. `ApplicationRunner` does the same, but it gets the arguments in a parsed form.

**⭐ Q39. Explain how a request flows in Spring Boot.**
The request first passes through the filters, like the Spring Security filter chain. Then the `DispatcherServlet` receives it. It's the front controller of Spring MVC.

The handler mapping finds the right controller method. Jackson converts the JSON body into a Java object, and validation runs. The controller calls the service, and the service calls the repository.

Then the returned object is converted back to JSON and sent as the response. If an exception happens, the `@RestControllerAdvice` handles it.

**If they ask more:** Interceptors run after the filters, before and after the controller. Filters belong to the servlet container, and interceptors belong to Spring MVC.

**Q40. What is new in Spring Boot 3?**
It needs Java 17 or higher. It moved from `javax` to `jakarta` packages. It added `ProblemDetail` for error responses, native image support with GraalVM, and better observability with Micrometer.

From Boot 3.2, it also supports virtual threads, with `spring.threads.virtual.enabled=true`. And it added the new `RestClient`.
