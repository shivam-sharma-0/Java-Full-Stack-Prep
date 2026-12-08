# 02 — Java 8 Features

> **Kaise use karein:** Pehle Part 1 dhyan se padho aur samjho. Phir Part 2 ke answers ko bol-bolkar practice karo.

---

## Part 1: Understand the topic

### 1. Why Java 8 matters

Java 8 se pehle har step haath se likhna padta tha. Tum loop chalate the, if lagate the, aur items ko ek nayi list mein daalte the. Is style ko imperative style kehte hain. Java 8 ne functional style diya. Isme tum bas batate ho ki tumhe kya chahiye, aur steps Java khud kar leta hai. Isse code chhota aur padhne mein aasan ho jata hai.

Java 8 ke main features ye hain: lambda expressions, functional interfaces, method references, interfaces mein default aur static methods, Stream API, Optional, aur nayi Date and Time API. `CompletableFuture` bhi Java 8 mein hi aaya tha. Uske baare mein multithreading ke notes mein samjhaya hai.

Roz ke kaam mein sabse zyada kaam aate hain lambdas ke saath Stream API, aur Optional, kyunki Optional se pata chal jata hai ki value gayab bhi ho sakti hai. Mere bidding module mein maine streams se supplier rows ko group kiya tha.

```java
// names of employees with salary above 50000, with no loop and no if
List<String> names = employees.stream()
        .filter(e -> e.getSalary() > 50000)
        .map(Employee::getName)
        .collect(Collectors.toList());
```

---

### 2. Lambda expression

Lambda ek chhota function hota hai jiska koi naam nahi hota. Tum ise kisi method ko data ki tarah de sakte ho. Ise aise likhte hain: parameters, ek arrow, aur body. Jaise `x -> x * 2`.

Lambda sirf wahin use ho sakta hai jahan functional interface chahiye. Functional interface wo interface hai jisme sirf ek abstract method ho, jaise `Runnable` ya `Comparator`. Lambda us ek method ki body deta hai, aur parameter ke types compiler khud samajh leta hai. Jaise `list.forEach(x -> System.out.println(x))` chhota hai. Lambda se pehle iske liye poori anonymous class likhni padti thi.

Lambda bahar ke method ka local variable use kar sakta hai, lekin wo variable **effectively final** hona chahiye. Matlab value dene ke baad tum use kabhi change nahi karte. Reason ye hai ki lambda us value ki copy le leta hai, aur wo baad mein ya kisi dusre thread par chal sakta hai. Agar variable badal sakta, to lambda aur method ko alag-alag values dikhti, jo confusing aur unsafe hota. Agar tumhe badalne wali value sach mein chahiye, to ek element wala array ya `AtomicInteger` use karo. Class ke fields chalte hain, kyunki wo local variables nahi hain.

Lambda aur anonymous class mein kuch farq hain:
- Lambda chhota hota hai aur sirf functional interfaces ke saath chalta hai.
- Anonymous class lambi hoti hai, lekin wo kai methods wale interface ko implement kar sakti hai, aur kisi class ko extend bhi kar sakti hai.
- Lambda ke andar `this` ka matlab bahar wali class hai. Anonymous class ke andar `this` us anonymous object ko kehta hai.
- Anonymous class ki apni alag class file banti hai, lambda ki nahi.

```java
() -> System.out.println("Hi")           // no parameter
x -> x * 2                               // one parameter
(a, b) -> { int s = a + b; return s; }   // many statements need braces and return
```

---

### 3. Functional interface

Functional interface wo interface hai jisme **bilkul ek** abstract method ho. Isme default aur static methods kitne bhi ho sakte hain. `Object` ke methods, jaise `equals`, ginti mein nahi aate.

Lambda us ek method ki body deta hai, aur compiler lambda ko interface se khud match kar leta hai. `@FunctionalInterface` annotation likhna zaroori nahi hai, lekin likhna accha hai. Ye interface ki hifazat karta hai. Agar koi galti se dusra abstract method daal de, to code compile hi nahi hoga.

Tum apna functional interface bhi bana sakte ho. Purane interfaces, jaise `Runnable`, `Callable` aur `Comparator`, bhi functional interfaces hi hain.

```java
@FunctionalInterface
interface Calculator { int calculate(int a, int b); }

Calculator add = (a, b) -> a + b;   // add.calculate(2, 3) gives 5
```

---

### 4. Predicate, Function, Consumer and Supplier

Java `java.util.function` package mein bane-banaye functional interfaces deta hai. Inme 4 sabse important hain:

- **`Predicate<T>`:** ek value leta hai aur true ya false deta hai. Isse checks karte hain, jaise `filter` mein.
- **`Function<T, R>`:** ek value leta hai aur dusri value deta hai. Isse convert karte hain, jaise `map` mein.
- **`Consumer<T>`:** ek value leta hai aur kuch return nahi karta. Isse print jaise kaam karte hain, jaise `forEach` mein.
- **`Supplier<T>`:** kuch leta nahi aur ek value deta hai. Isse kuch naya banate hain, jaise `() -> new ArrayList<>()`.

Do-input wale versions bhi hain, jaise `BiFunction` aur `BiPredicate`.

`UnaryOperator<T>` ek `Function` hai jisme input aur output ka type same hota hai, jaise String ko uppercase karna. `BinaryOperator<T>` same type ki do values leta hai aur wahi type return karta hai, jaise do numbers ko jodna. Ye aksar `reduce` ke saath use hota hai. Ye dono bas shortcut hain, taaki type do baar na likhna pade.

Inhe jod bhi sakte ho. `Predicate` mein `and`, `or` aur `negate` se checks jodte hain. `Function` mein `andThen` aur `compose` se steps ki chain banate hain.

---

### 5. Method reference

Jab lambda sirf ek maujooda method ko call karta hai, to tum use `::` symbol se aur chhota likh sakte ho. Jaise `list.forEach(System.out::println)` ka matlab wahi hai jo `x -> System.out.println(x)` ka hai.

Iske 4 types hain:
1. **Static method:** jaise `Integer::parseInt`.
2. **Ek particular object ka method:** jaise `System.out::println`.
3. **Kisi bhi object ka method (us type ka):** jaise `String::toUpperCase`.
4. **Constructor:** jaise `ArrayList::new`.

Teesra type sabse confusing hai. `String::toUpperCase` mein stream ka element khud wo object ban jata hai jo method ko call karta hai. Yani ye `s -> s.toUpperCase()` ke barabar hai.

Method reference tab use karo jab lambda sirf apne arguments ko ek method ko pass kar raha ho. Isse code saaf dikhta hai.

---

### 6. Default and static methods in interfaces

Java 8 ko purane interfaces, jaise `Collection` aur `Iterable`, mein `stream()` aur `forEach()` jaise naye methods daalne the. Agar ye methods abstract hote, to duniya ki har class jo unhe implement karti hai, toot jaati. Isliye Java ne **default method** diya. Ye interface ke andar body wala method hota hai. Purani classes ko ye free mein mil jata hai, aur wo chahein to ise override bhi kar sakti hain. Isse purana code chalta rehta hai. Ise backward compatibility kehte hain.

Default method instance state use nahi kar sakta, kyunki interface mein instance fields nahi hote.

Interface ka **static method** ek helper method hota hai jo interface ka hota hai. Ise interface ke naam se call karte hain, jaise `Comparator.naturalOrder()`. Interface ko implement karne wali classes ko ye inherit nahi hota.

Java 9 se interface mein private methods bhi ho sakte hain, taaki default methods common code share kar sakein.

Ab conflict ki baat. Agar ek class do interfaces implement kare, aur dono mein same default method ho, to compiler error deta hai, kyunki Java ko nahi pata ki kaunsa use karna hai. Ise diamond problem kehte hain. Isse theek karne ke liye class ko wo method override karna padta hai. Uske andar tum `InterfaceName.super.methodName()` se ek version call kar sakte ho.

Do aur rules hain:
- Class ka method hamesha interface ke default method par jeet jata hai.
- Agar ek interface dusre ko extend karta hai, to jo zyada specific hai wo jeet jata hai.

Isliye error tabhi aata hai jab dono barabar hon.

```java
interface A { default void hello() { System.out.println("A"); } }
interface B { default void hello() { System.out.println("B"); } }

class C implements A, B {
    public void hello() { A.super.hello(); }   // we choose the version of A
}
```

---

### 7. Stream API basics

Stream data ko process karne ki ek pipeline hai, jaise factory ki conveyor belt. Ek station par kharab items hata dete ho (filter), agle par unhe paint karte ho (map), aur aakhir mein box mein pack kar dete ho (collect).

Stream aur collection alag hain. Collection data ko store karta hai. Stream kuch store nahi karta, sirf process karta hai. Wo source ko change nahi karta, aur ek naya result deta hai.

**Stream sirf ek baar use ho sakta hai.** Terminal operation ke baad use dobara use karoge to `IllegalStateException` aayega. Dobara chahiye to source se naya stream banao, ya `Supplier<Stream<T>>` rakho aur har baar `get()` call karo.

Stream banane ke tareeke:
- collection se: `list.stream()`
- values se: `Stream.of("a", "b")`
- array se: `Arrays.stream(arr)`
- numbers se: `IntStream.range(1, 5)`

Pipeline mein ek source hota hai, phir zero ya zyada **intermediate operations**, aur phir ek **terminal operation**.

- Intermediate operations, jaise `filter`, `map` aur `sorted`, naya stream return karte hain, aur wo **lazy** hote hain. Lazy ka matlab hai ki wo khud nahi chalte. `filter` ya `map` likhne se sirf plan banta hai.
- Terminal operations, jaise `collect`, `forEach`, `count` aur `reduce`, final result dete hain aur asli kaam shuru karte hain. Isliye terminal operation ke bina kuch nahi hota.

Elements pipeline mein ek-ek karke jaate hain. Ek element saare steps paar karta hai, tab agla shuru hota hai. Isi wajah se `findFirst`, `limit` aur `anyMatch` jaise operations jaise hi unhe jawab mil jata hai, ruk jaate hain. Inhe short-circuit operations kehte hain. Jaise, agar tumhe 10 lakh items mein se pehla match chahiye, to Java pehle match par hi ruk jata hai. Sirf `sorted()` is rule se alag hai, kyunki use shuru karne se pehle saare elements chahiye.

---

### 8. Intermediate operations

- **`filter`:** sirf wahi elements rakhta hai jo condition pass karte hain.
- **`map`:** har element ko theek ek naye element mein badalta hai. Isliye elements ki ginti same rehti hai.
- **`flatMap`:** har element ko ek stream mein badalta hai, aur phir saari streams ko jodkar ek flat stream bana deta hai.

Jaise, tumhare paas orders ki list hai aur har order mein items ki list hai. `flatMap` se tumhe saare items ki ek flat list mil jati hai: `orders.stream().flatMap(o -> o.getItems().stream())`. Yahan `map` use karoge to items ka stream nahi, lists ka stream milega. `flatMap` Optional ke saath bhi kaam aata hai, taaki `Optional<Optional<T>>` na bane.

- **`distinct`:** `equals()` se duplicates hata deta hai.
- **`sorted`:** natural order se ya Comparator se sort karta hai.
- **`limit(n)` aur `skip(n)`:** pehle n items leta hai, ya n items chhod deta hai. Dono mil kar pagination dete hain, jaise `skip(page * size).limit(size)`.
- **`peek`:** pipeline ke beech mein jhaankne deta hai, lekin ise sirf debugging ke liye use karo.

Ek classic question hai second highest salary. Tum `map` se salaries nikalte ho, `distinct` lagate ho taaki wahi top salary do baar na ginni jaye, reverse order mein sort karte ho, ek skip karte ho, aur `findFirst` lete ho. Result Optional aata hai, kyunki agar list chhoti ho ya saari salaries same hon, to dusri salary hogi hi nahi.

```java
Optional<Double> second = employees.stream().map(Employee::getSalary)
        .distinct().sorted(Comparator.reverseOrder()).skip(1).findFirst();
```

---

### 9. Terminal operations

- **`forEach`:** har element par ek action chalata hai.
- **`count`:** elements ki ginti `long` mein deta hai.
- **`collect`:** result ko List, Set ya Map mein daalta hai. Ye agle section mein samjhaya hai.
- **`min` aur `max`:** Optional return karte hain, kyunki stream khali ho sakti hai.
- **`reduce`:** saare elements ko jodkar ek value bana deta hai, jaise sum ya maximum.

`reduce` ke do tareeke hain:
- **Identity ke saath** (identity matlab shuruaati value), jaise `reduce(0, Integer::sum)`. Isme seedhi value milti hai. Khali stream mein identity hi result hoti hai.
- **Identity ke bina**, jaise `reduce(Integer::max)`. Isme Optional milta hai, kyunki result ho hi na, ye ho sakta hai.

`findFirst` aur `findAny` dono Optional return karte hain. `findFirst` hamesha order ka pehla element deta hai. `findAny` koi bhi element de sakta hai. Normal stream mein dono aksar same result dete hain. Lekin parallel stream mein `findAny` tez hota hai, kyunki use order nahi rakhna padta.

Phir `anyMatch`, `allMatch` aur `noneMatch` hain. Ye true ya false return karte hain, aur jawab pata chalte hi ruk jaate hain.

Khali stream ke saath ek mashhoor trap hai: khali stream par `anyMatch` false deta hai, lekin `allMatch` aur `noneMatch` true dete hain. `allMatch` mein koi bhi element check mein fail nahi hua, isliye jawab true hai.

```java
int sum = numbers.stream().reduce(0, Integer::sum);             // 0 is the starting value
Optional<Integer> max = numbers.stream().reduce(Integer::max);  // no starting value, so Optional
```

---

### 10. Collectors

Collector `collect` ko batata hai ki final result kaise banana hai.

Sabse simple `Collectors.toList()` aur `Collectors.toSet()` hain. `Collectors.joining(", ")` Strings ko jodkar ek bana deta hai, jaise "Amit, Ravi".

**`toMap(keyFunction, valueFunction)`** se Map banta hai. Lekin agar do elements ki key same ho, to duplicate key ke liye `IllegalStateException` aata hai. Isse theek karne ke liye teesra argument do, jo ek merge function hota hai. Wo tay karta hai ki kaunsi value rakhni hai ya unhe kaise jodna hai, jaise `(a, b) -> a + b`. Chautha argument map ka type tay kar sakta hai, jaise order rakhne ke liye `LinkedHashMap::new`. Dhyan rahe ki `toMap` mein agar koi value null ho, to `NullPointerException` aata hai.

**`groupingBy`** elements ko key ke hisaab se group karta hai, jaise SQL ka `GROUP BY`. Default mein ye `Map<Key, List<Element>>` deta hai. Tum dusra argument de sakte ho, jise downstream collector kehte hain, ye batane ke liye ki har group mein kya rakhna hai. Jaise:
- `counting()` har group ki ginti deta hai.
- `averagingDouble()` average deta hai.
- `mapping()` pehle elements ko convert karta hai.

Sorted keys chahiye to downstream collector se pehle map factory de sakte ho, jaise `TreeMap::new`.

**`partitioningBy`** alag hai. Ye condition se hamesha theek do groups banata hai, true aur false. Dono keys map mein hamesha hoti hain, chahe ek list khali ho. `groupingBy` mein key tabhi aati hai jab kisi element ki wo key ho.

Ek common question hai ki har word kitni baar aaya. Tum `groupingBy` ke saath `counting()` use karte ho, aur word khud key hota hai. `w -> w` ki jagah `Function.identity()` bhi likh sakte ho.

```java
// number of employees in each department
employees.stream().collect(groupingBy(Employee::getDept, counting()));

// how many times each word appears, gives Map<String, Long>
words.stream().collect(Collectors.groupingBy(w -> w, Collectors.counting()));
```

---

### 11. Primitive streams

`Stream<Integer>` mein objects hote hain, isliye boxing aur unboxing hoti hai, jisme time aur memory lagti hai. Isi wajah se Java mein `IntStream`, `LongStream` aur `DoubleStream` hain. Ye seedhe numbers par kaam karte hain aur tez hote hain.

Inhe `mapToInt()` ya `mapToDouble()` se milta hai, aur `boxed()` se wapas jaa sakte ho. Inme seedhe methods bhi milte hain, jaise `sum()`, `average()`, `max()` aur `summaryStatistics()`. Normal `Stream` mein ye nahi hote. `average()` method `OptionalDouble` deta hai, kyunki stream khali ho sakti hai.

```java
int totalAge = employees.stream().mapToInt(Employee::getAge).sum();
double avg = IntStream.of(10, 20, 30).average().orElse(0);   // 20.0
```

---

### 12. Parallel streams

Parallel stream data ko hisson mein baant deta hai aur unhe kai threads par ek saath process karta hai. Ise `parallelStream()` ya `.parallel()` se banate hain. Ye common ForkJoinPool use karta hai, jo poore JVM mein shared hota hai.

Sunne mein ye accha lagta hai, lekin ye sirf kuch cases mein kaam ka hai. In cases mein use **mat** karo:
- **Chhota data:** baantne ka kharcha fayde se zyada hota hai.
- **DB ya API calls jaisa kaam:** ye shared pool ke threads ko block kar dete hain aur dusri parallel streams ko slow kar dete hain.
- **Jab code shared variables badalta ho:** jaise bahar ki list mein add karna. Isse race condition hoti hai.
- **Jab order zaroori ho.**

Ye sirf bade data par bhaari CPU kaam mein madad karta hai, jahan har element dusre se alag ho. Use karne se pehle hamesha naapo. Web app mein aksar ise avoid karke apna executor use karna behtar hota hai.

---

### 13. Optional

Optional ek container hai jisme value ho bhi sakti hai aur nahi bhi. Ye Java 8 mein aaya. null return karne ki jagah method `Optional<User>` return karta hai. Isse caller ko saaf dikhta hai ki result gayab ho sakta hai, aur use ise handle karna padta hai. Isse `NullPointerException` se bachte hain.

Optional banane ke tareeke:
- **`Optional.of(value)`:** non-null value chahiye. Null doge to turant `NullPointerException` aayega.
- **`Optional.ofNullable(value)`:** jab value null ho sakti ho. Null hone par khali Optional milta hai.
- **`Optional.empty()`:** khali Optional deta hai.

Use karne ke liye `orElse`, `orElseThrow`, `ifPresent` aur `map` hain. `get()` ko bina check kiye kabhi call mat karo, kyunki Optional khali ho to wo exception deta hai. Spring Data JPA ka `findById` Optional return karta hai, isliye tum likhte ho `repo.findById(id).orElseThrow(() -> new NotFoundException())`.

Ek important question hai `orElse` aur `orElseGet` ka farq.
- `orElse(x)` mein argument `x` hamesha evaluate hota hai, chahe value maujood ho.
- `orElseGet(supplier)` mein supplier tabhi chalta hai jab Optional khali ho.

Isliye agar default mehnga hai, jaise DB call ya bada object, to `orElseGet` use karo. Simple constant ke liye, jaise `orElse("N/A")`, dono theek hain.

Optional sirf **return type** ke liye bana hai. Ise in jagahon par use mat karo:
- **Class field:** wo Serializable nahi hai aur ek extra object banata hai.
- **Method parameter:** isse call karna ajeeb ho jata hai.
- **Collections ke liye:** `Optional<List>` se khali list behtar hai.

```java
opt.orElse(createDefaultUser())             // createDefaultUser() ALWAYS runs
opt.orElseGet(() -> createDefaultUser())    // runs only when empty
opt.orElseThrow(() -> new UserNotFoundException(id))
```

---

### 14. The new Date and Time API

Purani `Date` class mutable hai, yani koi galti se use badal sakta hai. Purana `SimpleDateFormat` thread-safe nahi hai, isliye kai threads use share karein to bugs aate hain. Design bhi confusing tha, kyunki months 0 se shuru hote the aur years 1900 se.

Nayi `java.time` classes sab **immutable aur thread-safe** hain. `plusDays()` jaisa har change ek naya object return karta hai. `DateTimeFormatter` bhi thread-safe hai.

Har zaroorat ke liye alag class hai:
- **`LocalDate` aur `LocalTime`:** sirf date ya sirf time rakhte hain.
- **`LocalDateTime`:** date aur time dono rakhta hai, lekin time zone nahi. Jab zone se fark nahi padta tab theek hai.
- **`ZonedDateTime`:** date, time aur time zone teeno rakhta hai. Users ko unke apne zone mein time dikhane ke liye use karo.
- **`Instant`:** timeline par UTC mein ek exact point hai, bina zone ke. Timestamps save karne ke liye ye sabse accha hai, kyunki iska matlab har jagah same moment hota hai.

Time ke gap ke liye:
- **`Duration`:** ghante, minute aur second naapta hai, jaise bid kitni der chalti hai.
- **`Period`:** saal, mahine aur din naapta hai, jaise kisi ki umar.

Purani class se convert karne ke liye `date.toInstant()` aur `Date.from(instant)` use hote hain. Mere bidding module mein maine bid ke times `Instant` mein save kiye the.

```java
LocalDate nextWeek = LocalDate.now().plusDays(7);   // a new object
int age = Period.between(LocalDate.of(2000, 1, 15), LocalDate.now()).getYears();
long mins = Duration.between(start, end).toMinutes();
```

---

### 15. New helper methods for Map and Collection

Java 8 ne chhote helper methods jode, jo bahut code bachate hain.

List par:
- **`forEach`:** har element par action chalata hai.
- **`removeIf`:** condition match karne wale elements hata deta hai. Loop ke andar se hatane ka ye safe tareeka hai.
- **`replaceAll`:** har element ko badal deta hai.

Map par:
- **`getOrDefault(k, 0)`:** key na ho to default value deta hai.
- **`putIfAbsent(k, v)`:** key na ho tabhi add karta hai.
- **`computeIfAbsent`:** key na ho tabhi value add karta hai, aur phir value return karta hai. `Map<K, List<V>>` mein grouping ke liye ye bahut accha hai.
- **`merge`:** key na ho to value add karta hai. Key ho to purani aur nayi value ko ek function se jod deta hai. Ginti karne ke liye ye bahut accha hai. Agar `merge` ka function null return kare, to key hat jati hai.

`ConcurrentHashMap` mein ye dono methods atomic hote hain, isliye kai threads ke saath ginti ke liye safe hain. Mere bidding module mein maine supplier rows ko group karne aur unka order rakhne ke liye `LinkedHashMap` ke saath `computeIfAbsent` use kiya tha.

```java
byCity.computeIfAbsent(u.getCity(), k -> new ArrayList<>()).add(u.getName());   // grouping
counts.merge(word, 1, Integer::sum);                                            // counting
```

---

### 16. Stream.toList()

Java 16 se tum stream ke ant mein `collect(Collectors.toList())` ki jagah seedha `.toList()` likh sakte ho. Lekin dono same nahi hain.

- **`Collectors.toList()`:** aisi list deta hai jise tum badal sakte ho. Ye aksar ArrayList hoti hai, lekin Java iska wada nahi karta.
- **`Stream.toList()`:** unmodifiable list deta hai, isliye `add` karne par `UnsupportedOperationException` aata hai.

Dono null elements allow karte hain. Isliye jab tumhe result sirf padhna ho, to `Stream.toList()` use karo. Jab baad mein list badalni ho, to `Collectors.toList()` ya `toCollection(ArrayList::new)` use karo.

`Collectors.toUnmodifiableList()` bhi hai. Wo bhi unmodifiable hai, lekin null elements par `NullPointerException` deta hai. `Stream.toList()` se yahi uska farq hai.

---

### Quick revision

- Java 8 ne lambda, functional interface, method reference, default methods, Stream, Optional aur `java.time` diya.
- Lambda sirf functional interface ke saath chalta hai, jisme ek abstract method hota hai.
- Lambda mein use hone wale local variables effectively final hone chahiye.
- Default methods purane code ko chalte rakhte hain. Do interfaces mein same default ho to override karna padta hai.
- Stream data store nahi karti, source ko change nahi karti, aur sirf ek baar use hoti hai.
- Intermediate operations lazy hote hain. Terminal operation kaam shuru karta hai.
- `map` one to one hai. `flatMap` one to many hai aur flat kar deta hai.
- `toMap` mein duplicate key par exception aata hai. Merge function do.
- `groupingBy` GROUP BY jaisa hai. `partitioningBy` sirf true aur false deta hai.
- Khali stream par `anyMatch` false aur `allMatch` true hota hai.
- `orElse` hamesha chalta hai. `orElseGet` sirf zaroorat par chalta hai.
- `java.time` immutable hai. `Instant` UTC timestamp hai.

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
