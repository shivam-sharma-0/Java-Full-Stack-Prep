# 20 — Tricky and Confusing Questions

> **How to use this page:** These are the questions where you know the topic, but still give the wrong answer. Read the code, say your answer out loud, and only then open the answer. Every Java output and compile error on this page was checked by running the code on Java 25, every JavaScript output in Node.js, and every Git answer in a real repository.

---

## Part 1: Understand the topic

### 1. Why trick questions catch you

Most trick questions are not about new topics. They check whether you know the exact rule, and not just the rough idea. For example, you know that String is immutable. Then the interviewer writes `s = "shivam"` and checks whether you mix up immutable with `final`. Or you know that `@Transactional` rolls back on an exception, and the interviewer throws a checked exception. The interviewer also watches how you think. A calm answer with a reason is better than a quick guess, even when the guess is right.

---

### 2. Four questions to ask yourself for any code snippet

First, does it compile? Look for a `final` variable that gets a new value, an int that goes into a short or a float, a parent exception caught before its child, a lambda that changes a local variable, and a checked exception thrown inside a lambda. Second, which object does each variable point to? Draw boxes for the objects and arrows for the references. Giving a variable a new value moves the arrow. It never changes the object. Third, which method runs? Overloading is chosen at compile time by the type of the reference. Overriding is chosen at runtime by the real object. Static methods, private methods and fields are not overridden, so they follow the reference type. Fourth, can it fail at runtime? Look for unboxing a null, calling a method on null, and changing a collection while you loop over it. Say these four steps out loud. Even if your final answer is wrong, the interviewer sees that you think in a clear way.

---

### 3. More practice

Topic 21, Coding Problems, Part 4 has 20 more predict-the-output problems, like the Integer cache, `i = i++ + ++i`, `0.1 + 0.2` and a `return` inside `finally`.

---

### Quick revision

- Immutable means the object can't change. `final` means the variable can't point to another object. They are different things
- String methods return a new String. If you don't store the result, it is lost
- `==` compares references, and `equals()` compares values. Constants are joined at compile time and share one pool object
- Java is always pass by value. For an object, the value is a copy of the reference
- Unboxing a null throws a NullPointerException, also inside a ternary, and when you put `map.get()` into an `int`
- int arithmetic overflows without any error. Put `L` on the first number when the result is big
- Overloading picks an exact match first, then widening, then boxing, and varargs last
- Catch the child exception before the parent. An overriding method can't throw a broader checked exception
- for-each with `remove` is a bug, even when it doesn't throw. Use `removeIf` or an Iterator
- TreeSet and TreeMap treat "the comparator returns 0" as a duplicate
- Streams are lazy, and they never change their source
- `@Transactional` works only through the proxy: a public method, called from another bean. It rolls back only for unchecked exceptions that come out of the method
- In SQL, nothing is equal to NULL. Use IS NULL and NOT EXISTS, and keep LEFT JOIN conditions in ON
- A JWT stays valid until it expires, so logout and role changes need extra work. A random key at startup breaks every token after a restart
- Retries need idempotency, timeouts must get shorter deeper in the chain, and `@Transactional` never crosses services
- In Kafka, the key decides the partition, so changing the partition count breaks the order. Consumers must be idempotent
- A plain Redis `SET` removes the TTL. Update the database first, then delete the cache key
- Inside a container, `localhost` is the container itself. Keep data in volumes
- `.gitignore` doesn't affect files that are already tracked. Revert pushed commits, don't reset them
- In JavaScript, use `let`, `===` and a compare function for `sort`. In React, use the updater form of setState and never mutate state

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.
> Read the code and say your answer before you open it.

### String and immutability

**⭐ Q1. String is immutable. So what does this print?**

```java
String s = "supriya";
s = "shivam";
System.out.println(s);
```

**Answer:** `shivam`

Immutable means the String **object** can't change. It does not mean the **variable** can't change. Line 1 creates the object "supriya", and `s` points to it. Line 2 creates a new object, "shivam", and moves `s` to it. The object "supriya" is not changed. It is still in the String pool, but nothing points to it now.

**Common mistake:** Saying "compile error" or "it prints supriya, because String is immutable". Stopping the variable from changing is the job of `final`, not of immutability.

**If they ask more:** If you write `final String s = "supriya";`, then `s = "shivam";` gives a compile error: `cannot assign a value to final variable s`.

**⭐ Q2. What does this print?**

```java
String s = "java";
s.toUpperCase();
s.replace('a', 'o');
System.out.println(s);
```

**Answer:** `java`

String methods never change the old object. They return a new String. Here the new strings are created and then thrown away, because we never stored them. To keep the result, write `s = s.replace('a', 'o');`, and then `s` is `jovo`.

**Common mistake:** Saying `JAVA` or `jovo`. Every String method returns a new String.

**⭐ Q3. What is the difference between final and immutable? Does this compile?**

```java
final StringBuilder sb = new StringBuilder("a");
sb.append("b");
System.out.println(sb);

final int[] arr = {1, 2};
arr[0] = 9;
System.out.println(Arrays.toString(arr));
```

**Answer:** Yes. It prints `ab` and `[9, 2]`.

`final` locks the reference, so `sb` can't point to another object. But the object itself can still change, because a StringBuilder and an array are mutable. Immutable is about the object. A String object can never change, whatever you do with the reference.

**Common mistake:** Thinking that `final` makes the object read-only. For a read-only list, use `List.of()`. `final` alone is not enough.

**⭐ Q4. How many objects does this create?**

```java
String s = new String("java");
```

**Answer:** Up to two. The literal `"java"` goes into the String pool, if it is not already there. Then `new` always creates one more object on the heap. So it is two objects the first time, and one object if "java" is already in the pool.

`String s = "java";` creates at most one object, and zero if the pool already has "java".

**Common mistake:** Saying "always one" or "always two".

**⭐ Q5. Which of these print true?**

```java
String a = "java";
String b = "ja" + "va";
String c = "ja";
String d = c + "va";
final String e = "ja";

System.out.println(a == b);
System.out.println(a == d);
System.out.println(a == (e + "va"));
System.out.println(a == d.intern());
```

**Answer:** `true`, `false`, `true`, `true`

`"ja" + "va"` is made only of constants, so the compiler joins it at compile time, and it becomes the same pool object as `a`. `c + "va"` uses a normal variable, so it is joined at runtime and creates a new object on the heap. `e` is `final` and holds a constant, so the compiler treats it as a constant too, and `e + "va"` is again joined at compile time. `intern()` returns the pool copy, so it is the same object as `a`.

**Common mistake:** Answering by looking at the text. `==` checks if it is the same object. To compare text, always use `equals()`. Here `a.equals(d)` is true.

**⭐ Q6. What does this print?**

```java
static void change(String s) { s = s + "!"; }
static void change(StringBuilder sb) { sb.append("!"); }
static void replace(StringBuilder sb) { sb = new StringBuilder("new"); }

String name = "java";
change(name);
System.out.println(name);

StringBuilder sb = new StringBuilder("java");
change(sb);
System.out.println(sb);
replace(sb);
System.out.println(sb);
```

**Answer:** `java`, `java!`, `java!`

Java is always pass by value. For an object, the value is a copy of the reference. In the String method, `s + "!"` creates a new String, and only the local copy points to it. In `change(sb)`, the copy points to the same StringBuilder, so `append` changes the real object. In `replace`, the local copy is moved to a new object, and the caller's `sb` doesn't change.

**Common mistake:** Saying "objects are passed by reference". If that were true, `replace` would change the caller's variable, and it doesn't.

**Q7. What happens here?**

```java
String s = null;
s = s + "abc";
System.out.println(s);

String t = null;
t.concat("abc");
```

**Answer:** The first part prints `nullabc`. The second part throws a `NullPointerException`.

The `+` operator turns null into the text "null". But `concat` is a method call on a null reference, and calling any method on null throws a NullPointerException.

**Q8. Why write `"abc".equals(s)` instead of `s.equals("abc")`?**

**Answer:** If `s` is null, `"abc".equals(s)` just returns false. But `s.equals("abc")` throws a NullPointerException, because you call a method on null. So put the constant first, or use `Objects.equals(a, b)`, which handles null on both sides.

**Q9. What happens when you switch on a null String?**

```java
String day = null;
switch (day) {
    case "MON": System.out.println("Monday"); break;
    default: System.out.println("Other day");
}
```

**Answer:** It throws a `NullPointerException`. It does not go to `default`.

A switch on a String calls `day.hashCode()` first, and that fails on null. So check for null before the switch. Since Java 21, a pattern switch can also have a `case null`.

**Q10. Are these the same object?**

```java
String a = "java";
System.out.println(a.toLowerCase() == a);
System.out.println("Java".toLowerCase() == "java");
```

**Answer:** `true`, then `false`.

When nothing needs to change, the JDK's `toLowerCase()` returns the same object. "java" is already lower case, so you get `a` back. "Java" has to change, so you get a new object, and it is not the pool literal. This is how the JDK works today, not a rule from the Java spec, so never depend on it. It just shows again why `==` on Strings is a bad idea.

**Q11. Why is `char[]` better than String for a password?**

**Answer:** A String is immutable, so you can't clear it. It stays in memory until the garbage collector removes it, and it can show up in a heap dump. A `char[]` can be wiped right after use with `Arrays.fill(password, '0')`. Also, if you print a `char[]` by mistake, you see something like `[C@1b6d3586`, and not the password. That is why `JPasswordField.getPassword()` returns a `char[]`.

**Q12. What does `String.valueOf(null)` do?**

```java
System.out.println(String.valueOf((Object) null));
System.out.println(String.valueOf(null));
```

**Answer:** The first line prints `null`. The second line throws a `NullPointerException`.

With a plain `null`, the compiler picks the most specific overload, and that is `valueOf(char[])`, not `valueOf(Object)`. That method tries to read the array, and it fails.

### Wrappers, numbers and casting

**⭐ Q13. What does this print?**

```java
Long l = 127L;
System.out.println(l.equals(127));
System.out.println(l.equals(127L));
System.out.println(l == 127);
```

**Answer:** `false`, `true`, `true`

`127` is an int, so it gets boxed to an `Integer`. `Long.equals` first checks the type, and an Integer is not a Long, so it is false, even though the number is the same. `127L` is boxed to a Long, so it is true. With `==` and a number, Java unboxes `l` and compares the values.

**Common mistake:** The same thing happens with a `Map<Long, String>`. `map.get(5)` returns null, because the key 5 is an Integer. Write `map.get(5L)`.

**⭐ Q14. Why does this throw a NullPointerException?**

```java
Integer i = null;
Integer result = true ? i : 0;
```

**Answer:** It throws a `NullPointerException`, even though `result` is an `Integer`.

One side of the ternary is an `Integer`, and the other side is an `int`. Then Java makes the whole expression an `int`, so it unboxes `i`, and unboxing null throws a NullPointerException. Fix it by making both sides Integer: `true ? i : Integer.valueOf(0)`.

**⭐ Q15. What is wrong here?**

```java
Map<String, Integer> stock = new HashMap<>();
int count = stock.get("pen");
```

**Answer:** It throws a `NullPointerException`. The key is missing, so `get` returns null, and putting null into an `int` unboxes it. Use `stock.getOrDefault("pen", 0)`.

**⭐ Q16. Does this compile?**

```java
short s = 1;
s = s + 1;
s += 1;
```

**Answer:** `s = s + 1;` gives a compile error: `incompatible types: possible lossy conversion from int to short`. `s += 1;` compiles.

In Java, `s + 1` is calculated as an `int`, and an int can't go into a short without a cast. The `+=` operator adds the cast for you, so `s += 1` means `s = (short) (s + 1)`.

**Common mistake:** Thinking `s = s + 1` and `s += 1` are exactly the same. In the same way, `float f = 1.1;` doesn't compile, because `1.1` is a double. Write `1.1f`.

**Q17. What does this print?**

```java
byte b = 127;
b++;
System.out.println(b);
System.out.println(Integer.MAX_VALUE + 1);
System.out.println(Math.abs(Integer.MIN_VALUE));
```

**Answer:** `-128`, `-2147483648`, `-2147483648`

Numbers wrap around when they overflow, and Java gives no error. A byte goes from 127 to -128. `MAX_VALUE + 1` becomes `MIN_VALUE`. And `Math.abs(Integer.MIN_VALUE)` is still negative, because the positive value 2147483648 doesn't fit in an int. When overflow matters, like for money, use `Math.addExact`, which throws an exception.

**⭐ Q18. Why is this number wrong?**

```java
long yearInMs = 1000 * 60 * 60 * 24 * 365;
System.out.println(yearInMs);
```

**Answer:** It prints `1471228928`, not `31536000000`.

All the numbers are ints, so the multiplication happens in int and overflows before the result goes into the long. The long variable comes too late to help. Make the first number a long: `1000L * 60 * 60 * 24 * 365`.

**Q19. Is `Double.MIN_VALUE` negative?**

```java
System.out.println(Double.MIN_VALUE > 0);
System.out.println(Math.min(Double.MIN_VALUE, 0.0));
```

**Answer:** `true`, then `0.0`.

`Double.MIN_VALUE` is the smallest **positive** double, about 4.9E-324. The most negative double is `-Double.MAX_VALUE`. For int it is different: `Integer.MIN_VALUE` really is negative.

### static, final and object creation

**⭐ Q20. What happens here?**

```java
class Demo {
    static void hello() { System.out.println("hello"); }
}

Demo d = null;
d.hello();
```

**Answer:** It prints `hello`. There is no exception.

A static method belongs to the class, not to an object. The compiler sees the type `Demo` and turns `d.hello()` into `Demo.hello()`. It never uses the object, so a null reference doesn't matter. Calling a static method through a reference is still bad style, and most IDEs warn about it.

**⭐ Q21. Can we overload the main method? Why is it static?**

**Answer:** Yes, you can overload `main`, for example `main(int x)`. But the JVM starts the program only from `public static void main(String[] args)`. Your other version runs only if you call it yourself.

`main` is static so that the JVM can call it without creating an object first. You can't override it, because static methods are not overridden, only hidden. Since Java 25, a simple program can also use an instance `void main()` without `String[]`. But in an interview, explain the classic form first.

**Q22. What does this print?**

```java
class Parent {
    Parent() { show(); }
    void show() {}
}

class Child extends Parent {
    String name = "child";
    int x = 5;
    void show() { System.out.println(name + " " + x); }
}

new Child();
```

**Answer:** `null 0`

`new Child()` first runs the Parent constructor. It calls `show()`, and because of overriding, the Child version runs. But the Child fields get their values only after the Parent constructor finishes. So at that moment, `name` is still null and `x` is still 0. That is why you should never call an overridable method from a constructor.

**Q23. Can a constructor be final, static or private? Can a class be abstract and final?**

**Answer:** A constructor can't be `final` or `static`. You get `modifier final not allowed here`. A constructor is never inherited, so `final` has no meaning, and it always works on a new object, so `static` has no meaning. A constructor **can** be `private`, and that is how a Singleton or a utility class stops others from creating objects.

A class can't be both `abstract` and `final`. You get `illegal combination of modifiers: abstract and final`. Abstract means "you must extend me", and final means "you can't extend me".

### Exceptions and finally

**⭐ Q24. Does this compile?**

```java
try {
    new FileReader("data.txt");
} catch (Exception e) {
    System.out.println("Exception");
} catch (IOException e) {
    System.out.println("IOException");
}
```

**Answer:** No. Compile error: `exception IOException has already been caught`.

`Exception` is the parent of `IOException`, so the first catch already catches everything. The second block can never run. Always write the child exception first, and then the parent. For the same reason, `catch (IOException | Exception e)` doesn't compile either. The error is `Alternatives in a multi-catch statement cannot be related by subclassing`.

**⭐ Q25. What do these methods return?**

```java
static int test() {
    int x = 1;
    try {
        return x;
    } finally {
        x = 2;
    }
}

static StringBuilder test2() {
    StringBuilder sb = new StringBuilder("a");
    try {
        return sb;
    } finally {
        sb.append("b");
    }
}
```

**Answer:** `test()` returns `1`. `test2()` returns `ab`.

When `return x` runs, Java saves the value to return, which is 1, and then it runs finally. Changing `x` in finally doesn't change the saved value. But for an object, the saved value is a reference. Finally changes the same StringBuilder, so the caller sees "ab". If finally has its own `return`, that return wins. See Topic 21, P98.

**Q26. Which exception does the caller get?**

```java
try {
    throw new RuntimeException("first");
} finally {
    throw new RuntimeException("second");
}
```

**Answer:** The caller gets `second`. The first exception is lost.

An exception thrown from finally replaces the one from try. This hides the real problem, so never throw from finally. try-with-resources handles this better. If `close()` fails too, that error is added to the main exception as a "suppressed" exception, so the main one is not lost.

**Q27. In what order does this print?**

```java
class Res implements AutoCloseable {
    String n;
    Res(String n) { this.n = n; }
    public void close() { System.out.println("close " + n); }
}

try (Res a = new Res("A"); Res b = new Res("B")) {
    System.out.println("body");
    throw new IllegalStateException();
} catch (IllegalStateException e) {
    System.out.println("catch");
} finally {
    System.out.println("finally");
}
```

**Answer:**

```
body
close B
close A
catch
finally
```

Resources close in reverse order, and they close **before** catch and finally run. So inside the catch block, the resources are already closed.

**⭐ Q28. Can an overriding method throw a broader checked exception?**

```java
class A { void read() throws IOException {} }
class B extends A { void read() throws Exception {} }
```

**Answer:** No. Compile error: `read() in B cannot override read() in A; overridden method does not throw Exception`.

The overriding method can throw the same checked exception, a child of it, or no exception at all. It can't throw a new or broader checked exception, because code that uses an `A` reference only handles IOException. Unchecked exceptions, like RuntimeException, are always allowed. Two more overriding rules: you can't make the access weaker, so `public` can't become default, and the return type can be a subtype. That is called a covariant return type, for example `Animal get()` in the parent and `Dog get()` in the child.

**Q29. Is try without catch allowed?**

**Answer:** `try` with only `finally` is allowed, and so is try-with-resources with no catch. A plain `try { }` alone is a compile error: `'try' without 'catch', 'finally' or resource declarations`.

**Q30. What does `null instanceof Object` return?**

**Answer:** `false`. It doesn't throw an exception. `instanceof` is always false for null, so you don't need a null check before it.

### Overloading and overriding

**⭐ Q31. Which method runs?**

```java
static void m(long x)    { System.out.println("long"); }
static void m(Integer x) { System.out.println("Integer"); }
static void m(int... x)  { System.out.println("varargs"); }

m(5);
```

**Answer:** `long`

For overloading, the compiler tries in this order: an exact match, then widening (int to long), then boxing (int to Integer), and varargs last. Widening comes before boxing, so `m(long)` wins. If you remove `m(long)`, it prints `Integer`. Varargs is chosen only when nothing else fits.

**⭐ Q32. Which method runs?**

```java
static void show(Object o) { System.out.println("Object"); }
static void show(String s) { System.out.println("String"); }

Object o = "hi";
show(o);
```

**Answer:** `Object`

The compiler picks the overload at compile time, using the type of the **reference**, which is `Object`. It doesn't look at the real object, which is a String. Only overriding is decided at runtime by the object. A simple rule: overloading looks at the reference type, and overriding looks at the object.

**Q33. Which `hi()` runs?**

```java
class P {
    private void hi() { System.out.println("P"); }
    void call() { hi(); }
}

class C extends P {
    void hi() { System.out.println("C"); }
}

new C().call();
```

**Answer:** `P`

A private method is not inherited, so `C.hi()` is a new method, not an override. Inside `P.call()`, the call to `hi()` is fixed to P's private method. If `hi()` in P were not private, it would print `C`. Static methods and fields work like this too. They are not overridden, so the reference type decides.

**⭐ Q34. Why does contains return false?**

```java
class Person {
    String name;
    Person(String name) { this.name = name; }
    public boolean equals(Person other) { return name.equals(other.name); }
    public int hashCode() { return name.hashCode(); }
}

Person a = new Person("Amit");
Person b = new Person("Amit");
System.out.println(a.equals(b));
System.out.println(List.of(a).contains(b));
System.out.println(new HashSet<>(List.of(a)).contains(b));
```

**Answer:** `true`, `false`, `false`

`equals(Person)` **overloads** `equals`. It doesn't override it, because the real method is `equals(Object)`. When you call `a.equals(b)` yourself, the compiler picks your version. But List and HashSet call `equals(Object)`, and that one still compares references. Always write `public boolean equals(Object o)` with `@Override`. Then the compiler catches this mistake.

### Collections

**⭐ Q35. Which loop throws ConcurrentModificationException?**

```java
List<Integer> list = new ArrayList<>(List.of(1, 2, 3));
for (Integer x : list) {
    if (x == 2) list.remove(x);
}
System.out.println(list);

List<Integer> list2 = new ArrayList<>(List.of(1, 2, 3));
for (Integer x : list2) {
    if (x == 1) list2.remove(x);
}
```

**Answer:** The first loop doesn't throw, and it prints `[1, 3]`. The second loop throws `ConcurrentModificationException`.

The for-each loop checks for changes only when it moves to the next element. After you remove the second-last element, the size becomes 2, and the loop's position is also 2. So `hasNext()` returns false, the loop ends, and the check never runs. In the second loop, the loop goes on, and the check fails. Don't depend on this luck. Use `list.removeIf(x -> x == 2)`, or the `remove()` method of an Iterator.

**⭐ Q36. What is left in the list?**

```java
List<Integer> nums = new ArrayList<>(List.of(2, 4, 6, 7));
for (int i = 0; i < nums.size(); i++) {
    if (nums.get(i) % 2 == 0) nums.remove(i);
}
System.out.println(nums);
```

**Answer:** `[4, 7]`. The 4 is not removed.

When you remove the element at index 0, everything moves one place to the left, so 4 comes to index 0. Then `i` becomes 1, and the loop checks 6, so it skips 4. No exception is thrown, and that makes this bug hard to see. Use `removeIf`, or loop backwards from the end.

**⭐ Q37. What does this print?**

```java
int[] a = {1, 2, 3};
System.out.println(Arrays.asList(a).size());

Integer[] b = {1, 2, 3};
System.out.println(Arrays.asList(b).size());

List<Integer> list = Arrays.asList(1, 2, 3);
list.add(4);
```

**Answer:** `1`, then `3`, and then `add` throws `UnsupportedOperationException`.

`Arrays.asList` takes objects. An `int[]` is one object, so you get a list with one element, which is the whole array (`List<int[]>`). An `Integer[]` gives three elements. Also, the list from `Arrays.asList` has a fixed size. `set` works, and it writes into the original array, but `add` and `remove` throw. For a normal list, use `new ArrayList<>(Arrays.asList(...))`.

**⭐ Q38. Where did the value go?**

```java
class Key {
    int id;
    Key(int id) { this.id = id; }
    public boolean equals(Object o) { return o instanceof Key k && k.id == id; }
    public int hashCode() { return id; }
}

Map<Key, String> map = new HashMap<>();
Key key = new Key(1);
map.put(key, "value");
key.id = 2;

System.out.println(map.get(key));
System.out.println(map.get(new Key(1)));
System.out.println(map.size());
```

**Answer:** `null`, `null`, `1`

The entry was stored in the bucket for hash 1. After `key.id = 2`, `get(key)` looks in the bucket for hash 2 and finds nothing. `get(new Key(1))` looks in the right bucket, but `equals` now fails, because the stored key has id 2. The entry is still in the map, but you can't reach it anymore. That is why map keys should be immutable, like String or Integer.

**⭐ Q39. Why does the TreeSet have only two employees?**

```java
record Emp(String name, int salary) {}

Set<Emp> set = new TreeSet<>(Comparator.comparingInt(Emp::salary));
set.add(new Emp("Amit", 50));
set.add(new Emp("Neha", 50));
set.add(new Emp("Ravi", 60));
System.out.println(set.size());
```

**Answer:** `2`. Neha is not added.

TreeSet and TreeMap don't use `equals()`. They use the comparator, and when it returns 0, they treat the two elements as duplicates. Amit and Neha have the same salary, so Neha is dropped without any error. Add a tie-breaker: `Comparator.comparingInt(Emp::salary).thenComparing(Emp::name)`.

**Q40. Does changing a ConcurrentHashMap while looping over it throw an exception?**

**Answer:** No. Its iterators are fail-safe, or weakly consistent. They don't throw ConcurrentModificationException, but the loop may or may not see the changes made during the loop. A HashMap throws ConcurrentModificationException in the same case.

### Java 8 and streams

**⭐ Q41. What does this print?**

```java
Stream.of(1, 2, 3)
      .peek(System.out::println)
      .map(x -> x * 2);

List<Integer> list = new ArrayList<>(List.of(3, 1, 2));
list.stream().sorted();
System.out.println(list);
```

**Answer:** The first part prints **nothing**. The second part prints `[3, 1, 2]`.

Streams are lazy. Intermediate operations like `peek`, `map` and `sorted` don't run until a terminal operation runs, like `toList()`, `forEach` or `count()`. There is no terminal operation here, so nothing runs. Also, a stream never changes its source. `sorted()` gives a new sorted stream, and the list stays the same. To sort the list itself, use `list.sort(...)`.

**⭐ Q42. Why doesn't this compile?**

```java
int count = 0;
list.forEach(x -> count++);
```

**Answer:** Compile error: `local variables referenced from a lambda expression must be final or effectively final`.

A lambda can only use local variables that never change. Use a stream instead: `long count = list.stream().filter(...).count();`. If you really need a counter, use an `AtomicInteger`. Fields of the class are allowed, because this rule is only for local variables.

**⭐ Q43. Why doesn't this compile?**

```java
List<Path> files = List.of(Path.of("a.txt"));
files.forEach(p -> Files.readString(p));
```

**Answer:** Compile error: `unreported exception IOException; must be caught or declared to be thrown`.

`forEach` takes a `Consumer`, and `Consumer.accept()` doesn't declare any checked exception. So the lambda can't throw an IOException, even if the outer method has `throws IOException`. Catch it inside the lambda and wrap it, for example in an `UncheckedIOException`, or move the code into a small helper method that handles the exception.

**Q44. What does `Optional.get()` do when the Optional is empty?**

```java
Optional<String> name = Optional.empty();
name.get();
```

**Answer:** It throws `NoSuchElementException: No value present`. That is the same problem as a missing null check. Use `orElse`, `orElseGet`, or `orElseThrow(() -> new UserNotFoundException(id))` with a clear exception. `orElseThrow()` without an argument does the same as `get()`, but its name tells the reader that it can throw.

### Multithreading

**⭐ Q45. Is this counter thread-safe?**

```java
static int counter = 0;

class Counter {
    synchronized void inc() { counter++; }
}

Counter c1 = new Counter();
Counter c2 = new Counter();
Thread t1 = new Thread(() -> { for (int i = 0; i < 100_000; i++) c1.inc(); });
Thread t2 = new Thread(() -> { for (int i = 0; i < 100_000; i++) c2.inc(); });
t1.start(); t2.start();
t1.join(); t2.join();
System.out.println(counter);
```

**Answer:** No. It usually prints less than 200,000, something like 190,000, and a different number each time.

A `synchronized` instance method locks `this`. The two threads lock two different objects, so they never block each other, and both change the shared static `counter` at the same time. To protect static data, use a `static synchronized` method, which locks the class, or use an `AtomicInteger`.

**Q46. What happens here?**

```java
Object lock = new Object();
lock.wait();
```

**Answer:** It throws `IllegalMonitorStateException: current thread is not owner`.

You can call `wait()`, `notify()` and `notifyAll()` only while you hold that object's lock, inside `synchronized (lock) { ... }`. Without the lock, Java throws this exception at runtime. The compiler doesn't catch it.

**⭐ Q47. Does the program wait for this thread?**

```java
Thread t = new Thread(() -> {
    try {
        while (true) {
            System.out.println("working");
            Thread.sleep(100);
        }
    } catch (InterruptedException e) {
    } finally {
        System.out.println("finally");
    }
});
t.setDaemon(true);
t.start();
Thread.sleep(250);
System.out.println("main ends");
```

**Answer:** It prints `working` about three times, then `main ends`, and the program stops. `finally` is never printed.

The JVM exits when all the **non-daemon** threads are finished. A daemon thread is a background helper, like the garbage collector, and the JVM doesn't wait for it. When the JVM exits, daemon threads just stop, and even their finally blocks don't run. So never do important work, like saving a file, in a daemon thread. Without `setDaemon(true)`, this program would run forever.

**⭐ Q48. Why doesn't this program stop?**

```java
ExecutorService ex = Executors.newFixedThreadPool(2);
ex.submit(() -> System.out.println("task done"));
System.out.println("main ends");
```

**Answer:** It prints both lines, but the program keeps running and never exits.

The pool's threads are non-daemon threads, and they keep waiting for new tasks. As long as they are alive, the JVM can't exit. Always call `ex.shutdown()`, usually in a finally block. Since Java 19, you can also use try-with-resources, because ExecutorService has a `close()` method that shuts it down and waits for the tasks.

**⭐ Q49. Where did the exception go?**

```java
ExecutorService ex = Executors.newSingleThreadExecutor();
ex.submit(() -> { throw new RuntimeException("boom"); });
```

**Answer:** Nothing is printed. The exception is quietly kept inside the `Future`.

With `submit()`, the exception is saved in the Future, and you see it only when you call `future.get()`. That throws an `ExecutionException` with "boom" as the cause. With `execute()`, the exception reaches the thread and gets printed, like `Exception in thread "pool-1-thread-1" java.lang.RuntimeException: boom`. So with `submit()`, always call `get()`, or catch errors inside the task. Otherwise failures stay hidden.

**Q50. Is this safe with a ConcurrentHashMap?**

```java
if (!map.containsKey(user)) {
    map.put(user, new Session());
}
```

**Answer:** No. Each call is thread-safe, but the two calls together are not. Two threads can both see "not there", and both call `put`, so one session overwrites the other. This is called check-then-act. Use one atomic method instead: `map.computeIfAbsent(user, u -> new Session())` or `putIfAbsent`.

### Spring and @Transactional

**⭐ Q51. Does this roll back?**

```java
@Transactional
public void placeOrder(Order order) throws IOException {
    orderRepository.save(order);
    throw new IOException("file upload failed");
}
```

**Answer:** No. The order is saved, and the transaction commits.

By default, `@Transactional` rolls back only for unchecked exceptions, which are `RuntimeException` and `Error`. `IOException` is a checked exception, so Spring commits. Write `@Transactional(rollbackFor = Exception.class)` to roll back for checked exceptions too.

**⭐ Q52. Does this roll back?**

```java
@Transactional
public void placeOrder(Order order) {
    orderRepository.save(order);
    try {
        paymentClient.charge(order);
    } catch (RuntimeException e) {
        log.error("payment failed", e);
    }
}
```

**Answer:** No. The order is saved.

Spring decides about the rollback when the exception comes **out** of the method, through the proxy. Here you catch it inside, so the proxy sees a normal return and commits. If you want a rollback, throw the exception again, or call `TransactionAspectSupport.currentTransactionStatus().setRollbackOnly()`.

**⭐ Q53. Why do we get UnexpectedRollbackException here?**

```java
@Service
public class OrderService {
    @Transactional
    public void placeOrder(Order order) {
        orderRepository.save(order);
        try {
            inventoryService.reserve(order);
        } catch (RuntimeException e) {
            log.warn("could not reserve stock");
        }
    }
}

@Service
public class InventoryService {
    @Transactional
    public void reserve(Order order) {
        throw new IllegalStateException("out of stock");
    }
}
```

**Answer:** `placeOrder` ends normally, but the commit fails with `UnexpectedRollbackException: Transaction silently rolled back because it has been marked as rollback-only`. Nothing is saved.

`reserve()` uses the default propagation, `REQUIRED`, so it joins the same transaction. When the exception comes out of `reserve()` through its proxy, Spring marks the **whole** transaction as rollback-only. Catching the exception in `placeOrder` doesn't remove that mark. At the end, Spring tries to commit, sees the mark, rolls back, and throws this exception. If a stock failure should not cancel the order, put `REQUIRES_NEW` on `reserve()`, or don't throw from it.

**⭐ Q54. Does REQUIRES_NEW work here?**

```java
@Service
public class OrderService {
    @Transactional
    public void placeOrder(Order order) {
        orderRepository.save(order);
        saveAudit(order);
        throw new RuntimeException("fail");
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveAudit(Order order) {
        auditRepository.save(new Audit(order.getId()));
    }
}
```

**Answer:** No. Both the order and the audit row are rolled back.

`saveAudit()` is called from inside the same class, as `this.saveAudit()`. That call doesn't go through the Spring proxy, so `REQUIRES_NEW` is ignored, and the audit just joins the outer transaction. Move `saveAudit()` into another bean, like an `AuditService`. Then it runs in its own transaction, and it stays saved even when the order rolls back.

**Q55. Does @Transactional work on these methods?**

```java
@Service
public class UserService {
    @Transactional
    private void updateA() { }

    @Transactional
    public final void updateB() { }

    @Transactional
    public static void updateC() { }
}
```

**Answer:** None of them gets a transaction.

Spring adds transactions through a proxy. By default, Spring Boot creates a CGLIB proxy, which is a subclass of your class. A subclass can't override a `private`, `final` or `static` method, so the proxy can't wrap them, and Spring ignores the annotation without any error. A `final` method is even worse. It runs on the proxy object itself, where the injected fields are null, so you can get a NullPointerException on the repository. Put `@Transactional` on public methods, and call them from another bean. Since Spring 6, protected and package-private methods also work with the class proxy, but private methods never do.

**⭐ Q56. Does a new thread share the transaction?**

```java
@Transactional
public void importUsers(List<User> users) {
    userRepository.save(users.get(0));
    CompletableFuture.runAsync(() -> userRepository.save(users.get(1)));
    throw new RuntimeException("stop");
}
```

**Answer:** No. The first user is rolled back, but the second user is still saved.

A Spring transaction is tied to the current thread, through a ThreadLocal. The new thread doesn't see it, so its `save()` runs in the repository's own separate transaction and commits by itself. The same is true for `@Async` methods. If the work must be in one transaction, keep it on one thread.

**⭐ Q57. Why do users sometimes get the wrong report?**

```java
@Service
public class ReportService {
    private List<String> rows = new ArrayList<>();

    public List<String> build(String user) {
        rows.clear();
        rows.add("Report for " + user);
        return rows;
    }
}
```

**Answer:** A Spring bean is a singleton by default, so all requests share one `ReportService` and one `rows` list. Two requests at the same time clear and fill the same list, and a user can get another user's data. It can also throw a ConcurrentModificationException. Keep request data in local variables, not in fields. Fields of a bean should only hold dependencies, like repositories.

**⭐ Q58. Why is the repository null?**

```java
@Service
public class OrderService {
    @Autowired
    private OrderRepository orderRepository;

    public long count() { return orderRepository.count(); }
}

@RestController
public class OrderController {
    @GetMapping("/orders/count")
    public long count() {
        OrderService service = new OrderService();
        return service.count();
    }
}
```

**Answer:** It throws a `NullPointerException`, because `orderRepository` is null.

Spring injects dependencies only into objects that it creates itself. An object made with `new` is a plain Java object. Spring never sees it, so nothing is autowired into it, and `@Transactional` doesn't work on it either. Inject the service into the controller instead, with constructor injection: `private final OrderService orderService;`.

**Q59. Why is this value null?**

```java
@Component
public class MailConfig {
    @Value("${mail.host}")
    private static String host;
}
```

**Answer:** `host` stays null. Spring doesn't inject into static fields, because injection works on objects, and a static field belongs to the class. Make it a normal field, or better, use `@ConfigurationProperties`.

**⭐ Q60. Why does this JSON response fail with StackOverflowError?**

```java
@Entity
public class Department {
    @OneToMany(mappedBy = "department")
    private List<Employee> employees;
}

@Entity
public class Employee {
    @ManyToOne
    private Department department;
}

@GetMapping("/departments/{id}")
public Department get(@PathVariable Long id) {
    return departmentRepository.findById(id).orElseThrow();
}
```

**Answer:** Jackson turns the Department into JSON, then each Employee, then each Employee's Department again, and so on forever. You get a `StackOverflowError`, or a "nesting depth" error in newer Jackson versions. If the session is already closed, the lazy `employees` list can throw a `LazyInitializationException` instead. Don't return entities from controllers. Return a DTO with only the fields you need. A quick fix is `@JsonManagedReference` with `@JsonBackReference`, or `@JsonIgnore` on one side.

### JPA and Hibernate

**⭐ Q61. There is no save() call. Is the new name saved?**

```java
@Transactional
public void rename(Long id, String newName) {
    User user = userRepository.findById(id).orElseThrow();
    user.setName(newName);
}
```

**Answer:** Yes. Hibernate runs an `UPDATE` when the transaction commits.

An entity loaded inside a transaction is a **managed** entity. Hibernate remembers how it looked when it was loaded. At commit, it compares, sees that the name changed, and writes the change. This is called dirty checking, so a `save()` call is not needed here. The other side of this: if you change an entity by mistake inside a transaction, that change gets saved too.

**Q62. And now, is it saved?**

```java
@Transactional(readOnly = true)
public void rename(Long id, String newName) {
    User user = userRepository.findById(id).orElseThrow();
    user.setName(newName);
}
```

**Answer:** No. With `readOnly = true`, Spring tells Hibernate not to flush, so dirty checking doesn't write the change. Use `readOnly = true` only for methods that read. It also makes reads a little faster, because Hibernate doesn't keep a copy of each entity for dirty checking.

**⭐ Q63. Insert or update?**

```java
@Entity
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String name;
}

User user = new User();
user.setId(10L);
user.setName("Amit");
userRepository.save(user);
```

**Answer:** Spring Data sees that the id is not null, so it treats the entity as **not new** and calls `merge()`. Hibernate first runs a `SELECT` for id 10. If the row exists, it runs an `UPDATE`. If the row doesn't exist, the result depends on the version. Hibernate 6.5 and older, up to Spring Boot 3.3, run an `INSERT`, and the database gives a new id, so the row may not get id 10. Hibernate 6.6 and newer, from Spring Boot 3.4, throw an optimistic locking exception instead.

How `save()` decides: it calls `persist()` when the entity is new, and `merge()` when it isn't. "New" means the id is null, or 0 for a primitive id. If the entity has a `@Version` field, a null version means new. The extra SELECT before every save is why bulk imports with your own ids are slow. Implementing `Persistable` with your own `isNew()` avoids it.

**Q64. Why not build equals and hashCode on the generated id?**

**Answer:** Before saving, the id is null. After `save()`, the database gives it an id. If you put a new entity into a HashSet before saving, its hashCode changes after saving, and the set can no longer find it. That is the same problem as the mutable key in Q38. Also, two new entities, both with a null id, look equal. Safe options are a business key that never changes, like an email or an order number, or comparing ids only when they are not null and returning a constant `hashCode()`, like `getClass().hashCode()`. Also don't use Lombok `@Data` on entities, because its equals and hashCode use all the fields, including lazy relationships.

**Q65. How many SELECT queries run here?**

```java
@Transactional
public void check(Long id) {
    User a = userRepository.findById(id).orElseThrow();
    User b = userRepository.findById(id).orElseThrow();
    System.out.println(a == b);
}
```

**Answer:** One SELECT, and it prints `true`.

Inside one transaction, Hibernate keeps loaded entities in the persistence context, which is the first-level cache. The second `findById` finds the user there and returns the same object. Without a transaction, each repository call usually gets its own persistence context, so you get two SELECTs and two different objects. Inside a web request, Spring Boot's open-in-view setting keeps one persistence context for the whole request, so there you may still see only one SELECT. This cache works only for lookups by id. A query like `findByEmail` still goes to the database.

**⭐ Q66. Why doesn't this bulk update work?**

```java
public interface UserRepository extends JpaRepository<User, Long> {
    @Modifying
    @Query("update User u set u.active = false where u.lastLogin < :date")
    int deactivate(@Param("date") LocalDate date);
}

public void cleanUp() {
    userRepository.deactivate(LocalDate.now().minusYears(1));
}
```

**Answer:** It throws `TransactionRequiredException: Executing an update/delete query`.

An update or delete query needs a transaction. The built-in repository methods, like `save`, have their own transaction, but query methods that you declare yourself don't get one by default. Add `@Transactional` on the service method, or on the repository method.

**If they ask more:** There is a second trap. A bulk query goes straight to the database and skips the persistence context. So the User objects that are already loaded in the same transaction still show `active = true`. Use `@Modifying(clearAutomatically = true)` to clear the persistence context after the query.

**Q67. What does deleteById do when the id doesn't exist?**

**Answer:** In Spring Data JPA 3, which comes with Spring Boot 3, it does nothing. A missing id is silently ignored. In Spring Boot 2, it threw an `EmptyResultDataAccessException`. So if the caller must know whether something was deleted, check `existsById` first, or use a delete query that returns the number of deleted rows.

### SQL

**⭐ Q68. Why does this return no rows?**

```sql
SELECT * FROM employees WHERE manager_id = NULL;
```

**Answer:** Any comparison with NULL, even `= NULL`, gives UNKNOWN, not TRUE, so no row matches. Use `WHERE manager_id IS NULL`. In the same way, use `IS NOT NULL`, not `<> NULL`.

**⭐ Q69. Some employees have dept_id NULL. Why does this return nothing?**

```sql
SELECT name FROM departments
WHERE id NOT IN (SELECT dept_id FROM employees);
```

**Answer:** If the subquery returns even one NULL, `NOT IN` returns no rows at all. `id NOT IN (1, 2, NULL)` means `id <> 1 AND id <> 2 AND id <> NULL`. The last part is UNKNOWN, so the whole condition is never TRUE. Use `NOT EXISTS`, or add `WHERE dept_id IS NOT NULL` inside the subquery. `IN` with a NULL is fine. Only `NOT IN` breaks.

**⭐ Q70. We wanted all departments. Why are some missing?**

```sql
SELECT d.name, e.name
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.id
WHERE e.salary > 50000;
```

**Answer:** Departments with no matching employee are missing, so this LEFT JOIN works like an INNER JOIN.

For a department with no employees, the LEFT JOIN gives a row with NULL in all the employee columns. Then WHERE checks `NULL > 50000`, which is not true, so that row is removed. Put the condition on the right-side table inside `ON`: `LEFT JOIN employees e ON e.dept_id = d.id AND e.salary > 50000`. Then every department stays, with NULL where no employee matches.

**⭐ Q71. Why does this query fail?**

```sql
SELECT name, salary * 12 AS yearly
FROM employees
WHERE yearly > 600000
ORDER BY yearly;
```

**Answer:** `WHERE yearly > 600000` gives an error like `Unknown column 'yearly'`. But `ORDER BY yearly` would work.

SQL runs a query in this order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY. The alias is created in SELECT, and WHERE runs before SELECT, so the alias doesn't exist yet. ORDER BY runs after SELECT, so it can use the alias. Repeat the expression in WHERE: `WHERE salary * 12 > 600000`.

**Q72. Does this give the name of the highest-paid employee?**

```sql
SELECT name, MAX(salary) FROM employees;
```

**Answer:** No. In MySQL 5.7 and newer, with the default `ONLY_FULL_GROUP_BY` mode, it's an error, because `name` is not in a GROUP BY and not inside an aggregate. With old MySQL settings it runs, but `name` comes from any row, not always the one with the highest salary. The correct query is:

```sql
SELECT name, salary FROM employees
WHERE salary = (SELECT MAX(salary) FROM employees);
```

**Q73. Some salaries are NULL. What do these return?**

```sql
SELECT COUNT(*), COUNT(salary), AVG(salary) FROM employees;
SELECT SUM(salary) FROM employees WHERE dept_id = 999;
```

**Answer:** `COUNT(*)` counts all the rows. `COUNT(salary)` and `AVG(salary)` skip the NULL salaries, so the average is only over the people who have a salary, not over everybody. The second query matches no rows, and `SUM` returns NULL, not 0. Use `COALESCE(SUM(salary), 0)` when you need 0.

**Q74. created_at is a DATETIME. Why are some orders of 31 March missing?**

```sql
SELECT * FROM orders
WHERE created_at BETWEEN '2026-03-01' AND '2026-03-31';
```

**Answer:** `BETWEEN` includes both ends, but `'2026-03-31'` means `2026-03-31 00:00:00`. An order placed later that day, like at 10 AM, is after that time, so it is left out. Use a half-open range: `created_at >= '2026-03-01' AND created_at < '2026-04-01'`.

### REST and Spring Security

**⭐ Q75. The API works in Postman, but the browser shows a CORS error. Why?**

**Answer:** CORS is a rule of the **browser**. It is not checked by the server or by Postman. When a page from `http://localhost:3000` calls an API on `http://localhost:8080`, the origin is different. So the browser first sends a preflight `OPTIONS` request, to ask the server whether this origin is allowed. If the response has no `Access-Control-Allow-Origin` header for that origin, the browser blocks the response. Postman is not a browser, so it never checks CORS. Fix it on the server: configure CORS in Spring Security with the allowed origins, methods and headers, and make sure the `OPTIONS` request is not blocked by authentication.

**⭐ Q76. The endpoint is permitAll(), but it still returns 401. Why?**

```java
http.authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/auth/**").permitAll()
        .anyRequest().authenticated())
    .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
```

**Answer:** `permitAll()` only means "no login is needed for this URL" at the authorization step. Your filters still run before that step. There are three common causes:
1. Your JWT filter runs for every request. If the client sends an old or expired token to `/api/auth/login`, the filter rejects it and returns 401 before `permitAll` is ever checked. The filter should skip public paths, let requests without a token pass, and reject only a bad token on a protected path.
2. The controller throws an exception. Spring Boot forwards the error to `/error`, and `/error` is not public, so you see 401 instead of the real error. Add `.requestMatchers("/error").permitAll()`.
3. The path doesn't match. For example, the request goes to `/auth/login`, but the matcher is `/api/auth/**`.

**Q77. Can a GET request have a body?**

**Answer:** HTTP doesn't forbid it, but a body on a GET has no defined meaning. Many servers, proxies, caches and client libraries drop it or reject it. So send filters as query parameters, like `GET /orders?status=OPEN&page=0`. If the search is too big for a URL, use `POST /orders/search` with a body.

**Q78. What happens when a required @RequestParam is missing?**

```java
@GetMapping("/orders")
public List<Order> list(@RequestParam String status) {
    return orderService.findByStatus(status);
}
```

**Answer:** A call to `/orders` without `status` returns `400 Bad Request`, with a `MissingServletRequestParameterException`. The method is never called. `@RequestParam` is required by default. Use `@RequestParam(required = false)`, an `Optional<String>`, or `defaultValue = "OPEN"`.

### JWT

**⭐ Q79. The user logged out, but the old token still works. Why?**

**Answer:** A JWT is stateless. The server doesn't store it. It only checks the signature and the expiry time. So logout on the frontend just deletes the token from the browser. If someone copied the token before that, it stays valid until it expires. To really cut it off, keep access tokens short, like 15 minutes. On logout, put the token's id (`jti`) in a blocklist in Redis until it expires, and delete the user's refresh token in the database.

**⭐ Q80. We made a user ADMIN, but the API still returns 403. Why?**

**Answer:** The roles are written inside the token when it is created. The user's old token still says `ROLE_USER`, and the server trusts the token, not the database. The new role shows up only after the user gets a new token, by logging in again or through a refresh. If role changes must work at once, load the roles from the database or a cache on each request, or keep access tokens short.

**⭐ Q81. After every restart, all users get 401. Why?**

```java
private final Key key = Keys.secretKeyFor(SignatureAlgorithm.HS256);
```

**Answer:** This line creates a new random key every time the application starts. Tokens signed before the restart were signed with the old key, so the signature check fails, and everyone gets 401. The same problem happens with two instances behind a load balancer, because each instance has its own random key. Load one fixed secret from configuration or a secrets manager, so every instance and every restart uses the same key.

**⭐ Q82. Anyone can read the JWT payload. Can a user change the role to ADMIN?**

**Answer:** The user can decode the payload with Base64, change `"role":"USER"` to `"ADMIN"`, and encode it again. But the signature was made from the original header and payload, with the server's secret. When the payload changes, the signature no longer matches, and the server rejects the token with 401. This works only if the server verifies the signature every time. Never accept a token with `"alg":"none"`, and never just decode the payload without verifying it.

### Microservices

**⭐ Q83. We added a retry on the payment call. Now some customers are charged twice. Why?**

**Answer:** A timeout doesn't mean the call failed. The payment service may have charged the card, and only the response was slow or lost. The retry then sends the same payment again. Retries are safe only for idempotent calls. For a POST like a payment, send an idempotency key, like the order id, in a header. The payment service stores the key, and for a repeated key, it returns the first result instead of charging again.

**⭐ Q84. Service B is back up, but service A still gets the fallback. Why?**

**Answer:** The circuit breaker is in the OPEN state. While it is open, it doesn't call B at all, and it returns the fallback right away. It stays open for the configured wait time. In Resilience4j, that is `waitDurationInOpenState`, 60 seconds by default. After that, it goes to HALF_OPEN and lets a few test calls through. If they succeed, it closes, and normal calls start again. So A recovers a little after B, not at the same moment.

**⭐ Q85. A calls B with a 5-second timeout, and B calls C with a 10-second timeout. What goes wrong?**

**Answer:** When C is slow, A gives up after 5 seconds and shows an error, and maybe retries. But B is still waiting for C, and it may finish the work after A has already given up. So the user sees a failure while the work actually happened, and a retry from A can do it twice. Timeouts must get shorter as you go deeper. B's timeout for C should be less than A's timeout for B.

**⭐ Q86. We call other services inside a @Transactional method. Are their changes rolled back too?**

```java
@Transactional
public void placeOrder(Order order) {
    orderRepository.save(order);
    inventoryClient.reduceStock(order);
    paymentClient.charge(order);
}
```

**Answer:** No. If `charge` fails, the order insert is rolled back, but the stock that the inventory service already reduced is not. `@Transactional` covers only this service's own database. The inventory service committed its change in its own database. Across services, you need a Saga, where each step has a compensating action, like "add the stock back", which runs when a later step fails.

**Q87. Service B was stopped, but A keeps calling the dead instance for a while. Why?**

**Answer:** Eureka removes an instance only when its lease expires. An instance sends a heartbeat every 30 seconds, and after about 90 seconds without one, Eureka removes it. Also, each client keeps its own copy of the registry and refreshes it every 30 seconds. So after a crash, clients can keep calling the dead instance for a minute or two. A graceful shutdown tells Eureka at once. Retries on another instance and a circuit breaker cover the rest of the gap.

### Kafka

**⭐ Q88. We increased partitions from 3 to 6. Now orders of the same customer are processed out of order. Why?**

**Answer:** The default partitioner picks the partition from the hash of the key, modulo the number of partitions. When the number of partitions changes, the same key maps to a different partition. The old messages of that customer are still in the old partition, and the new ones go to the new partition. Two consumers process them in parallel, so the order breaks. For keyed topics, choose enough partitions at the start, and avoid changing the count later.

**⭐ Q89. A topic has 3 partitions. Who gets the messages?**

**Answer:**

- One group with 5 consumers: only 3 consumers work, one per partition. The other 2 sit idle.
- Two groups with one consumer each: both consumers get **every** message.

Inside one group, each partition goes to only one consumer, so a message is processed once per group. Different groups are independent, and each group reads the whole topic. "A message is read by only one consumer" is true only inside a group.

**⭐ Q90. With auto commit, can a message be lost or processed twice?**

**Answer:** Both can happen. With the plain Kafka consumer, `enable.auto.commit` is true by default, and the offsets are committed every 5 seconds inside `poll()`, whether your work is finished or not. If you hand the messages to other threads, the next `poll()` can commit them before those threads finish, and a crash then loses them. If the app crashes in the middle of processing, the messages since the last commit are processed again after a restart. Spring Kafka turns auto commit off by default and commits after your listener returns, so there you mainly get duplicates, not loss. That is why consumers must be idempotent.

**⭐ Q91. A message keeps failing. What does Spring Kafka do by default?**

**Answer:** The `DefaultErrorHandler` retries it 9 more times with no delay, so 10 attempts in total. Then it logs the error and moves on to the next message. The failed message is skipped, and nothing keeps it. To keep it, configure a `DeadLetterPublishingRecoverer`, which sends it to a dead letter topic (`orders.DLT` for the topic `orders`), and add a back-off with a delay between the retries.

**⭐ Q92. We set acks=all. Can we still lose data?**

**Answer:** Yes, if `min.insync.replicas` is 1. `acks=all` waits only for the replicas that are in sync right now. If the followers fall behind and drop out of the in-sync list, only the leader is left, so `acks=all` behaves like `acks=1`. If the leader then dies, the message is lost. For safety, use a replication factor of 3 and `min.insync.replicas=2`. Then a write fails with an error, instead of being lost, when not enough replicas are in sync.

**Q93. The consumer keeps reprocessing the same messages, and the logs show rebalancing again and again. Why?**

**Answer:** Processing one batch takes longer than `max.poll.interval.ms`, which is 5 minutes by default. Kafka thinks the consumer is dead, removes it from the group and starts a rebalance. The offsets of that batch were not committed, so the same messages are processed again, and the same thing repeats. Make the processing faster, reduce `max.poll.records` so each batch is smaller, or increase `max.poll.interval.ms`.

### Redis

**⭐ Q94. The key had a 60-second TTL. After an update, it never expires. Why?**

```
SET otp:9876 1234 EX 60
SET otp:9876 5678
```

**Answer:** A plain `SET` on an existing key removes its old TTL, so the key now lives forever. Pass the expiry again, `SET otp:9876 5678 EX 60`, or use `SET ... KEEPTTL` in Redis 6 and newer. In Spring, `opsForValue().set(key, value)` without a timeout does the same thing, so use `set(key, value, Duration.ofSeconds(60))`. Commands that change the value in place, like `INCR`, keep the TTL.

**⭐ Q95. A user was not found and then registered, but the API still says "not found". Why?**

```java
@Cacheable("users")
public User findByEmail(String email) {
    return userRepository.findByEmail(email).orElse(null);
}
```

**Answer:** The first call returned null, and Spring's Redis cache stores null values by default. So the "not found" result stays in the cache until its TTL ends, even after the user registers. Use `@Cacheable(value = "users", unless = "#result == null")`, or evict the cache entry when a user registers.

**⭐ Q96. Should we update the cache or delete it? In which order?**

**Answer:** Update the database first, and then **delete** the cache key. Don't write the new value into the cache yourself. If you write the cache first and the database update fails, the cache holds data that was never saved. If two requests update at the same time, they can write the cache in the wrong order and leave old data in it. Deleting is safer, because the next read loads the fresh value from the database. A short TTL is the last safety net.

**Q97. Why is KEYS * dangerous in production?**

**Answer:** Redis runs commands on one thread. `KEYS *` goes through every key in one go, and with millions of keys, it can block Redis for seconds. During that time, every other request waits, including the cache reads and the locks. Use `SCAN` with a pattern. It returns the keys in small batches, so other commands can run in between.

**Q98. Why can't I find my key in redis-cli?**

**Answer:** Spring's `RedisTemplate` uses Java serialization by default. So a key you saved as `user:1` is stored as bytes like `\xac\xed\x00\x05t\x00\x06user:1`, and `GET user:1` in redis-cli finds nothing. Java serialization also breaks when the class changes. Use `StringRedisTemplate`, or set a `StringRedisSerializer` for the keys and a JSON serializer for the values.

**Q99. Redis is a cache, so it removes old keys when the memory is full. True?**

**Answer:** Not by default. The default `maxmemory-policy` is `noeviction`. When Redis reaches its `maxmemory` limit, it doesn't delete anything, and write commands fail with an "OOM command not allowed" error. For a cache, set a policy like `allkeys-lru`, and put a TTL on the cache keys.

### System Design

**⭐ Q100. We added 5 more app servers, but the site is still slow. Why?**

**Answer:** More app servers help only if the app servers were the bottleneck. Most often, the database is the bottleneck: slow queries, missing indexes, or too few connections. Now 5 more servers send even more queries to the same database. Find the real bottleneck first, with metrics and the slow query log. Then fix it, with indexes, a cache, read replicas or connection pool tuning.

**⭐ Q101. Two services each have 99.9% availability. The order flow needs both. What is the availability of the flow?**

**Answer:** About 99.8%, because 0.999 × 0.999 = 0.998. When a flow needs both services, their downtimes add up. 99.9% is about 8.8 hours of downtime a year, and 99.8% is about 17.5 hours. 99.99% is only about 53 minutes a year. So every extra service in a chain lowers the availability, and that is why we use timeouts, fallbacks and async calls.

**Q102. Our database is a single MySQL server. Is it CP or AP?**

**Answer:** CAP talks about a system spread over many nodes, when the network between them breaks. A single server has no network between nodes, so CAP doesn't really apply. It is simply down when the server is down. Also, "CA" is not a real choice for a distributed system, because network partitions will happen, and then you must pick C or A.

**Q103. We sharded the users table. Why do we get duplicate ids?**

**Answer:** Each shard has its own auto-increment counter, so every shard creates id 1, 2, 3 and so on. Use ids that are unique across shards: a UUID, a Snowflake-style id made from the time, a machine id and a counter, or a separate id range for each shard.

### Spring AI

**⭐ Q104. The same prompt gives a different answer each time. Is it a bug?**

**Answer:** No. An LLM picks each next word with some randomness, and the temperature controls how much. A higher temperature gives more varied answers. For tasks that need stable output, like extraction or classification, set the temperature to 0 or close to it. Even then, the output is not 100% guaranteed to be the same, so validate structured output in code.

**⭐ Q105. We changed the embedding model, and now the search returns rubbish. Why?**

**Answer:** Each embedding model has its own vector space, and often a different number of dimensions. Vectors from model A can't be compared with vectors from model B. The old documents in the vector store were embedded with the old model, and the new questions use the new model. Re-embed all the documents with the new model, and always use the same model for documents and questions.

**⭐ Q106. Does the LLM remember what the user said in the last message?**

**Answer:** No. The LLM API is stateless. Each call knows only what you send in that call. A chat feels like memory because the app sends the earlier messages again with every request. In Spring AI, you add chat memory, for example with `MessageChatMemoryAdvisor`, which stores the conversation and adds it to each prompt. Because the history is sent every time, long chats cost more tokens, so old messages must be trimmed or summarized.

**Q107. The answer is in our documents, but RAG still says "I don't know". Why?**

**Answer:** The retrieval step didn't find the right chunk. Common causes are chunks that are too big, so the meaning gets mixed, or too small, so the answer is cut in half (use some overlap), a `topK` that is too low or a similarity threshold that is too strict, and a question that uses different words than the document. First check which chunks were actually retrieved, before you blame the LLM.

### Docker and Kubernetes

**⭐ Q108. Spring Boot in a container can't connect to MySQL at localhost:3306. Why?**

**Answer:** Inside a container, `localhost` means the container itself, not your machine. MySQL is not running inside the app's container, so the connection is refused. In Docker Compose, use the service name as the host, like `jdbc:mysql://mysql:3306/app`. To reach a database on your own machine from Docker Desktop, use `host.docker.internal`.

**⭐ Q109. Is the data lost when a container stops?**

**Answer:**

- `docker stop` and then `docker start`: the data is still there. The container's files survive a restart.
- `docker rm`, or `docker compose down`: the container and its files are deleted.
- Data in a **volume** survives both. But `docker compose down -v` deletes the named volumes too.

So always keep database data in a volume.

**⭐ Q110. Every small code change makes the Docker build download all the dependencies again. Why?**

```dockerfile
COPY . .
RUN mvn package
```

**Answer:** Docker caches each step, and it reuses the cache only if the files copied before that step didn't change. `COPY . .` copies the source code too, so any code change breaks the cache, and Maven downloads everything again. Copy `pom.xml` first and download the dependencies, and copy the source code after that:

```dockerfile
COPY pom.xml .
RUN mvn dependency:go-offline
COPY src ./src
RUN mvn package
```

**Q111. The container starts and stops right away. Why?**

**Answer:** A container lives only as long as its main process. When the main command finishes, the container exits. This happens when `CMD` runs a script that starts the app in the background and then ends, or when the app crashes at startup. Run the app in the foreground as the main process, for example `ENTRYPOINT ["java", "-jar", "app.jar"]`, and check `docker logs <container>` for a crash.

**⭐ Q112. The pod keeps restarting, even though the app is fine. Why?**

**Answer:** Most often, the liveness probe fails while the app is still starting. A Spring Boot app may need 60 seconds to start, but the liveness probe starts checking after 10 seconds, fails a few times, and Kubernetes restarts the container. Then it starts again, and this repeats. Add a `startupProbe`, or a bigger `initialDelaySeconds`, so the liveness checks begin only after startup. Also, don't make liveness depend on the database. If the database is down, restarting your app doesn't help.

**Q113. We deleted a pod with kubectl, and it came back. Why?**

**Answer:** The pod was created by a Deployment, through a ReplicaSet. Their job is to keep the number of pods equal to `replicas`. When a pod disappears, they create a new one. To really stop the pods, scale the Deployment to 0, or delete the Deployment.

### Git and Linux

**⭐ Q114. I pushed a bad commit to main. Should I use reset or revert?**

**Answer:** Use `git revert`. It creates a new commit that undoes the bad one, and the history stays the same, so it is safe on a shared branch. `git reset --hard HEAD~1` removes the commit only from your local branch. Then a normal push is rejected, and a force push rewrites history that your teammates already have, which breaks their branches. Use reset only for commits that you haven't pushed.

**⭐ Q115. I added `*.log` to .gitignore, but Git still shows app.log as changed. Why?**

**Answer:** `.gitignore` works only for files that are not tracked yet. app.log was already committed, so Git keeps tracking it. Remove it from tracking, without deleting it from the disk, with `git rm --cached app.log`, and then commit. After that, the ignore rule works.

**Q116. I made commits in a "detached HEAD" state and switched back to main. Are they lost?**

**Answer:** Not yet. They are not on any branch, but `git reflog` still lists them. Find the commit id there, and create a branch on it: `git branch fix-work <commit-id>`. Git deletes such unreachable commits after some time, so do it soon. To avoid this, create a branch before you commit: `git switch -c my-branch`.

**⭐ Q117. I deleted a huge log file, but the disk is still full. Why?**

**Answer:** The Java process still has the file open. On Linux, `rm` removes only the file's name. The space is freed only when no process has the file open, so the app keeps writing into a file that you can't see anymore. Empty the file instead of deleting it, with `> app.log` or `truncate -s 0 app.log`, or restart the app. `lsof | grep deleted` shows such files. In the long run, configure log rotation in Logback.

**Q118. I started the app with `java -jar app.jar &`, and it stopped when I closed the terminal. Why?**

**Answer:** When the terminal closes, the shell sends a hangup signal (SIGHUP) to its jobs, and the app stops. `&` only runs it in the background. Use `nohup java -jar app.jar > app.log 2>&1 &`, or better, run the app as a systemd service, which also restarts it after a crash or a reboot.

### JavaScript

**⭐ Q119. What does this print?**

```javascript
for (var i = 0; i < 3; i++) {
    setTimeout(() => console.log(i), 0);
}
for (let j = 0; j < 3; j++) {
    setTimeout(() => console.log(j), 0);
}
```

**Answer:** `3 3 3`, and then `0 1 2`.

`var` creates one variable for the whole function. The callbacks run after the loop has finished, and by then `i` is 3, so all three print 3. `let` creates a new `j` for each round of the loop, so each callback keeps its own value. This is a closure question. Use `let` and `const`, and avoid `var`.

**⭐ Q120. In what order does this print?**

```javascript
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');
```

**Answer:** `1 4 3 2`

First, the normal code runs, so 1 and 4. Then the event loop runs the microtasks, and promise callbacks are microtasks, so 3. Then it takes the next task from the task queue, which is the setTimeout callback, so 2. A timeout of 0 means "as soon as possible after the current work", not "right now".

**⭐ Q121. What do these return?**

```javascript
0 == ''
null == undefined
null === undefined
[] == false
NaN === NaN
'5' + 3
'5' - 3
```

**Answer:** `true`, `true`, `false`, `true`, `false`, `'53'`, `2`

`==` converts the types before it compares, so it gives strange results. `===` compares without converting, so always use `===`. `NaN` is not equal to anything, not even to itself, so use `Number.isNaN(x)`. `+` with a string joins text, but `-` converts both sides to numbers.

**Q122. What do these print?**

```javascript
console.log(typeof null);
console.log(typeof NaN);
console.log(typeof []);
```

**Answer:** `object`, `number`, `object`

`typeof null` is "object" because of an old bug in JavaScript that was never fixed. NaN means "not a number", but its type is number. An array is an object, so use `Array.isArray(x)` to check for an array.

**⭐ Q123. Why is this sort wrong?**

```javascript
console.log([10, 9, 1, 100].sort());
```

**Answer:** It prints `[1, 10, 100, 9]`.

Without a compare function, `sort()` turns the elements into strings and sorts them like text, and "10" comes before "9". For numbers, pass a compare function: `arr.sort((a, b) => a - b)` gives `[1, 9, 10, 100]`. Also, `sort()` changes the original array.

**Q124. Can we change a const object?**

```javascript
const user = { name: 'Amit' };
user.name = 'Neha';
user = {};
```

**Answer:** `user.name = 'Neha'` works. `user = {}` throws `TypeError: Assignment to constant variable.`

`const` is like `final` in Java. It locks the variable, not the object. To make the object itself read-only, use `Object.freeze(user)`.

**Q125. Why doesn't the arrow function print the name?**

```javascript
const user = {
    name: 'Shivam',
    regular() { return this.name; },
    arrow: () => this.name,
};
console.log(user.regular());
console.log(user.arrow());
```

**Answer:** `user.regular()` prints `Shivam`. `user.arrow()` doesn't. It prints `undefined`, or an empty string in a browser.

A normal function gets its `this` from how it is called, so in `user.regular()`, `this` is `user`. An arrow function has no `this` of its own. It takes `this` from the code around it, and that is not the object. So don't use arrow functions as object methods. Arrow functions are good for callbacks, where you want to keep the outer `this`.

### React

**⭐ Q126. The button should add 3. Why does it add only 1?**

```javascript
const [count, setCount] = useState(0);

function addThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
}
```

**Answer:** In this render, `count` is a fixed value, 0. All three calls say "set it to 0 + 1", so the result is 1. Also, `console.log(count)` right after `setCount` still shows the old value, because the new value comes only in the next render. Use the updater form, which always gets the latest value: three calls of `setCount(c => c + 1)` give 3.

**⭐ Q127. Why is this counter stuck at 1?**

```javascript
useEffect(() => {
    const id = setInterval(() => setCount(count + 1), 1000);
    return () => clearInterval(id);
}, []);
```

**Answer:** The effect runs only once, because of `[]`. The interval callback was created in the first render, where `count` is 0, and it keeps that old value forever. So every second it sets `0 + 1`, which is 1. This is called a stale closure. Use `setCount(c => c + 1)`, which doesn't need `count` at all.

**⭐ Q128. Why does this useEffect run forever?**

```javascript
const [users, setUsers] = useState([]);
const filters = { active: true };

useEffect(() => {
    fetchUsers(filters).then(setUsers);
}, [filters]);
```

**Answer:** `filters` is a new object on every render. React compares the dependencies with `Object.is`, so a new object always counts as changed. The effect runs, `setUsers` causes a re-render, a new `filters` object is created, and the effect runs again, forever. Move the object outside the component, wrap it in `useMemo`, or use simple values as dependencies, like `[active]`.

**⭐ Q129. Why doesn't the list update on the screen?**

```javascript
const [items, setItems] = useState([]);

function add(item) {
    items.push(item);
    setItems(items);
}
```

**Answer:** `push` changes the same array, and then you pass that same array to `setItems`. React sees the same reference, decides that nothing changed, and skips the re-render. Always create a new array: `setItems([...items, item])`, or `setItems(prev => [...prev, item])`.

**⭐ Q130. Why does the page show a "0"?**

```javascript
{cart.length && <p>You have {cart.length} items</p>}
```

**Answer:** When the cart is empty, `cart.length && ...` returns `0`, not false. React doesn't render `false` or `null`, but it does render the number 0, so the page shows "0". Make the condition a real boolean, `{cart.length > 0 && <p>...</p>}`, or use a ternary.
