# 01 — Core Java

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Class and object

A class is a blueprint, like the plan of a house. An object is the real house built from that plan. From one class, you can build as many objects as you want. When you write `new Car()`, Java creates the object in an area of memory called the heap, and your variable keeps a reference to it. A reference is like the address of the house.

```java
Car car = new Car();   // new creates the object on the heap
```

---

### 2. The four pillars of OOP

OOP has four main ideas, and the first one is encapsulation. It means you hide the data inside the class. You make the fields `private` and give access only through methods, like getters and setters. For example, nobody can change the `balance` of a bank account directly. It changes only through `deposit()` and `withdraw()`, and those methods can check the rules first. The second idea is inheritance, which lets a child class reuse the code of a parent class, like `class Dog extends Animal`. A class can extend only one class in Java, because of the diamond problem. Imagine class `C` extends both `A` and `B`, and both have the same method. Java cannot know which one to use. But a class can implement many interfaces, so you still get flexibility. Since Java 8, if two interfaces have the same default method, the compiler forces you to override it in your class.

The third idea is polymorphism, which means one name and many forms. Overloading means the same method name with different parameters in the same class, like `add(int, int)` and `add(double, double)`. The compiler decides which one to call, so it happens at compile time. Changing only the return type is not overloading, because the compiler looks only at the name and the parameters. Overriding means a child class writes its own version of a parent method. Java decides which one to run at runtime, by looking at the real object. For overriding, the signature must be the same, and you cannot make the access weaker, so a `public` method cannot become `private`. Static, private and final methods cannot be overridden. It is good to write `@Override`, so the compiler catches your mistakes. The fourth idea is abstraction, which means you show only what is needed and hide the details. You drive a car with the steering and the brake, and you do not need to know the engine. In Java, you do this with abstract classes and interfaces.

```java
Animal a = new Dog();
a.sound();   // the Dog version runs, because the real object is a Dog
```

---

### 3. Abstract class and interface

Both are used for abstraction, but they are for different jobs. An abstract class can have fields, a constructor, and both abstract and normal methods. A class can extend only one of them. You use it when related classes need to share code and state, like a `Vehicle` class for `Car` and `Bike`. An interface is a contract. It tells what a class can do, and not how. A class can implement as many interfaces as it wants. Interface fields are only constants, and an interface has no constructor and no state of its own. Since Java 8, an interface can also have `default` methods with a body and `static` methods, and since Java 9 it can have `private` methods. Examples are `Runnable` and `Comparable`, which describe an ability. So the rule is simple. If you need a contract, use an interface. If you need to share code and state, use an abstract class. An abstract class can have a constructor too. You cannot create its object directly, but when you create a child object, the parent constructor runs first and sets up the parent fields. The child calls it with `super(...)`.

---

### 4. Constructor

A constructor is a special method that runs when you create an object. Its name is the same as the class name, and it has no return type. If you do not write any constructor, Java gives you a default one with no parameters. You can write many constructors with different parameters, which is overloading. A constructor is not inherited and cannot be overridden. Inside a constructor, `this(...)` calls another constructor of the same class, and `super(...)` calls the parent constructor. Either one must be the first line. The keyword `this` also means the current object, and `super` means the parent class. If you make a constructor `private`, nobody outside can create the object, and this is how the singleton pattern works.

---

### 5. The static keyword

A static member belongs to the class and not to any object. So there is only one copy, and all objects share it. It is loaded once, when the class is loaded. A static variable is good for a counter shared by all objects, or for a constant. A static method can be called without an object, like `Math.max(2, 5)`. But it has no `this`, so it cannot use instance variables directly. A static block runs once when the class loads, and it is good for one-time setup. A static nested class does not need an object of the outer class. A static method cannot be overridden. If the child writes the same static method, it only hides the parent one. A private method also cannot be overridden, because the child cannot even see it.

---

### 6. final, finally and finalize

These three names look alike, but they do different jobs. `final` is a keyword that stops changes. A final variable cannot be given a new value, a final method cannot be overridden, and a final class cannot be extended. `String` is a final class. Be careful, a final reference cannot point to a new object, but the data inside the object can still change if the object is mutable. `finally` is a block after try and catch, and it runs whether an exception happens or not. You use it for cleanup, like closing a connection. It runs even if there is a `return` in the try block. It does not run only when the JVM stops, for example after `System.exit()`, a crash or a kill, or when the try block never ends because of an infinite loop. `finalize()` was a method that the garbage collector called before removing an object. It is deprecated now, so do not use it. For cleanup, use try-with-resources.

---

### 7. Access modifiers

Access modifiers decide who can see a class member. `private` means only the same class can use it. If you write nothing, it is the default level, and then the whole package can use it. `protected` means the same package and also the child classes in other packages. `public` means everyone can use it. So the order from the most closed to the most open is `private`, default, `protected` and `public`.

---

### 8. String

A String in Java is immutable, which means that once it is created, it cannot change. Methods like `concat()` or `toUpperCase()` do not change the old String. They return a new one. There are four reasons for this. First, Java keeps a special area called the string pool, and same literals share one object. This is safe only if the object cannot change. Second, Strings hold things like passwords, URLs and file paths, so nobody should change them in the middle. Third, a String is thread-safe, because it cannot change. Fourth, the hash code can be saved, so a String is a very good key for a HashMap.

The string pool is an area in the heap. When two literals have the same value, they share one object. A `new String("java")` always makes a new object outside the pool, and `intern()` gives you the pooled one. The `==` operator compares references, which means it checks if both variables point to the same object. For primitives, it compares the values. The `equals()` method compares the content, but only if the class overrides it. `String` does, and the default `equals()` in `Object` works the same as `==`. So always compare Strings with `equals()`. Another problem is that joining Strings in a loop with `+` makes a new object every time, and it is slow. For this, use `StringBuilder`, which is mutable and fast, but not thread-safe. That is fine in most code, because you use it inside one method. `StringBuffer` is also mutable and it is thread-safe because its methods are synchronized, but it is slower and mostly old now.

```java
String a = "java";              // goes to the pool
String b = "java";              // same object from the pool
String c = new String("java");  // new object on the heap

a == b        // true, same object
a == c        // false, different objects
a.equals(c)   // true, same content
```

---

### 9. equals and hashCode

The rule is simple. If two objects are equal by `equals()`, they must give the same `hashCode()`. The opposite is not needed, because two different objects can have the same hash code, and this is called a collision. This matters because HashMap and HashSet first use the hash code to find the right bucket, and then they use `equals()` inside the bucket. Now think about what happens if you override only `equals()`. Two equal objects can have different hash codes, so they go to different buckets. Then `get()` cannot find your object, and a HashSet can keep duplicates. That is why you always override both together. Tools like Lombok `@Data` or `@EqualsAndHashCode` can write both for you. Also, do not use a field that can change inside `hashCode()`, because if it changes after you put the object in a map, the object gets lost.

---

### 10. Exceptions

An exception is a problem that happens while the program is running. At the top of the family is `Throwable`, and it has two children. `Error` is a serious problem of the JVM, like `OutOfMemoryError`, and we do not try to handle it. `Exception` is a problem in the application, like a wrong input or a missing file, and we can catch and handle it. Exceptions are of two types. Checked exceptions are checked by the compiler, so you must either catch them or write `throws` in the method. They usually come from outside problems, like a missing file or a database that is down. Examples are `IOException` and `SQLException`. Unchecked exceptions extend `RuntimeException`, and the compiler does not force you to handle them. They usually mean a bug in the code, like calling a method on null or using a wrong index.

The word `throw` is a statement that actually throws an exception, like `throw new IllegalArgumentException("bad")`. The word `throws` is written in the method signature, and it tells the caller that this method may throw that exception. Try-with-resources came in Java 7. You open a resource inside the try brackets, and Java closes it for you when the block ends, even if there is an exception. The resource must implement `AutoCloseable`. Before this, you had to close it by hand in a `finally` block, and it was easy to forget. For your own business errors, you can write a custom exception, like `BidNotFoundException extends RuntimeException`, and handle it in one global handler. Do not catch an exception and keep quiet. Always log it, and catch the specific type and not the general `Exception`. In Spring, `@Transactional` rolls back only for unchecked exceptions by default. In my bidding module, I used `rollbackFor = Exception.class`, so it rolls back for checked exceptions too.

```java
try (Connection con = ds.getConnection()) {
    // use con
}   // con is closed automatically
```

---

### 11. Wrapper classes and autoboxing

Every primitive type has a wrapper class, like `int` has `Integer` and `double` has `Double`. You need them because collections can hold only objects. Autoboxing means Java changes a primitive to its wrapper by itself, like `int` to `Integer`. Unboxing is the opposite. Be careful, if the `Integer` is null, unboxing throws a `NullPointerException`. Boxing inside a big loop creates many objects and it is slow, so use primitives for heavy calculations. There is also a famous trap. Java keeps a cache of Integer objects from -128 to 127. For these values, `==` compares the same cached object, so it gives true. For a value like 128, you get two different objects, and `==` gives false. So always compare wrapper objects with `equals()`.

```java
Integer a = 127, b = 127;   // a == b is true, same cached object
Integer x = 128, y = 128;   // x == y is false, different objects
```

---

### 12. Java is always pass by value

When you call a method, Java sends a copy of the value. For a primitive, it is a copy of the number. For an object, it is a copy of the reference, which is the address. So the method gets a copy of the address of the same object, and it can change the data inside that object. For example, it can add an item to a list, and the caller will see it. But if the method writes `list = new ArrayList<>()`, only its own copy of the reference changes. The caller's variable still points to the old object. This is the proof that Java is not pass by reference. People get confused because objects look like they are passed by reference, but what is passed is the value of the reference, and not the variable itself.

---

### 13. How to create an immutable class

An immutable class is a class whose objects cannot change after they are created. `String` is an example. To make your own, first make the class `final`, so nobody can extend it and break the rules. Second, make all fields `private final`. Third, do not write any setters. Fourth, if a field holds a mutable object, like a List or a Date, make a copy of it in the constructor. In the getter, return a copy or an unmodifiable view. Otherwise, someone can change the inside data from outside. Immutable objects are also thread-safe, because they cannot change. In Java 16 and above, a `record` does most of this for you, but for a List field inside, you still need to copy it.

---

### 14. JDK, JRE, JVM and memory

The JVM is the machine that runs Java bytecode, which is the `.class` file. It is the reason Java can run on any system. The JRE is the JVM plus the core libraries, and it is what you need to run a program. The JDK is the JRE plus the compiler `javac` and other tools, and it is what you need to write programs. The JVM memory has some important parts. The heap holds all the objects, and all threads share it. The stack is separate for every thread. It holds the method calls and the local variables. Each method call adds a frame to the stack, and the frame is removed when the method returns. Metaspace holds the information about classes. In `Car car = new Car()`, the variable `car` is on the stack, and the real Car object is on the heap. If the stack gets full, you get a `StackOverflowError`, and the usual reason is endless or very deep recursion. If the heap gets full, you get an `OutOfMemoryError`. The first one is mostly a bug in the code. The second one can be a memory leak, or too little heap.

---

### 15. Garbage collection

Garbage collection removes the objects that are not needed anymore, so you do not free memory by hand like in C. An object is garbage when no live reference can reach it. The heap has two main parts. The young generation holds new objects, and the old generation holds objects that live for a long time. Most objects die young, so the young part is cleaned often, and it is fast. Objects that survive for some time move to the old part, which is cleaned less often. In modern Java, the default collector is called G1. You cannot force the garbage collector, and `System.gc()` is only a request. Memory leaks can still happen in Java, if you keep references to objects you do not need, for example in a static list.

---

### 16. Serialization, copying and marker interfaces

Serialization means changing an object into bytes, so you can save it in a file or send it over the network. The class must implement `Serializable`. Deserialization brings the object back from the bytes. A field marked `transient` is skipped and not saved, and you use it for sensitive data like a password. It is good to add a `serialVersionUID`, which checks that the saved bytes match the class version. `Serializable` is a marker interface, which means an interface with no methods. It only tells Java or a library that the class has a special property. `Cloneable` is another example. Today, annotations are often used for the same purpose. When you copy an object, there are two ways. A shallow copy copies only the top object, and the nested objects are shared between the original and the copy. So if you change a nested object in one, the other sees it too. A deep copy also copies the nested objects, so the two are fully independent. You can make a deep copy with a copy constructor, or by copying each nested object by hand.

---

### 17. Newer Java features

Java has added many useful things after Java 8. With `var`, from Java 10, the compiler finds the type of a local variable by itself. Switch expressions can return a value and use `->`, so they are shorter. Text blocks, which use `"""`, let you write long SQL or JSON in many lines. Pattern matching for `instanceof` lets you write `if (obj instanceof String s)` without a cast. Records came in Java 16, and they are a short way to make immutable data classes. You write one line, like `record User(String name, int age) {}`, and Java creates the constructor, the accessors, `equals`, `hashCode` and `toString`. The fields are private and final, and the accessors are named `name()` and `age()`, not `getName()`. Records are great for DTOs, and you can add checks in a compact constructor. A record cannot extend another class, but it can implement interfaces, and it is final.

Sealed classes, final in Java 17, let you decide exactly which classes can extend a class. You write `sealed class Shape permits Circle, Square`, and the child classes must be `final`, `sealed` or `non-sealed`. This gives you control over the hierarchy, and it helps the compiler check a switch over all the types. Virtual threads came in Java 21. They are light threads managed by the JVM and not by the operating system. A normal thread is heavy, so you can have only a few thousand, but you can have millions of virtual threads. They are good for tasks that wait a lot, like network and database calls, because when a virtual thread blocks, the JVM lets another one use the real thread. They do not help with heavy CPU work. You can start one with `Thread.startVirtualThread(task)`. In my Rendra project, the LLM stream watchdog runs on a virtual thread. The features of Java 8, like lambda, streams and Optional, are in the file `02-Java8-Features.md`.

---

### Quick revision

- OOP is encapsulation, inheritance, polymorphism and abstraction.
- Overloading is at compile time. Overriding is at runtime.
- A class extends one class only. It can implement many interfaces.
- `static` belongs to the class, not to an object.
- String is immutable because of the pool, security, thread safety and the saved hash code.
- `==` compares references. `equals()` compares content.
- If you override `equals()`, override `hashCode()` too.
- Checked exceptions are checked by the compiler. Unchecked ones extend `RuntimeException`.
- Heap holds objects and is shared. Stack holds method calls and is per thread.
- Java is always pass by value.
- Compare wrapper objects with `equals()`. Integer cache is -128 to 127.
- Records, sealed classes and virtual threads are the new features to know.

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. What are the four pillars of OOP?**
The four pillars are encapsulation, inheritance, polymorphism and abstraction. Encapsulation means I keep the data private and give access only through methods. So the class can control and validate the changes.

Inheritance lets a child class reuse the code of a parent class, using `extends`. Polymorphism means one method can behave differently depending on the object. For example, `Animal a = new Dog()` and then `a.sound()` runs the Dog version.

Abstraction means I show only what's needed and hide the details. In Java, I do it with abstract classes and interfaces. Together, these four make code easy to reuse and easy to change.

**If they ask more:** Encapsulation is about hiding data, and abstraction is about hiding complexity. A bank account with a private `balance` and a `withdraw()` method is encapsulation.

**⭐ Q2. What is the difference between overloading and overriding?**
Overloading means the same method name with different parameters, in the same class. For example, `add(int, int)` and `add(double, double)`. The compiler decides which one to call, so it's compile-time polymorphism.

Overriding means a child class gives its own version of a parent's method. The signature must be the same. Java decides which method to run at runtime, based on the actual object. That's runtime polymorphism.

Overriding is what makes polymorphism work. I use `@Override`, so the compiler catches my mistakes.

**If they ask more:** In overriding, I can't reduce the access. A `public` method can't become `private`. Also, static, private and final methods can't be overridden.

**Q3. Can we overload a method by changing only the return type?**
No, we can't. The compiler looks only at the method name and the parameters. The return type is not part of it. So `int add(int a, int b)` and `long add(int a, int b)` are the same signature. The compiler can't tell which one I'm calling, so it gives an error.

**⭐ Q4. Why doesn't Java support multiple inheritance with classes?**
Because of the diamond problem. Say class `C` extends both `A` and `B`, and both have the same method. Then Java can't know which one `C` should use. It would be confusing and risky.

So Java allows only one parent class. But a class can implement many interfaces. That gives us the flexibility without the confusion.

Since Java 8, interfaces can have default methods. If two interfaces have the same default method, the compiler forces me to override it in my class. So there's no confusion there too.

**If they ask more:** In that case, I can call a specific one using `InterfaceName.super.method()`.

**⭐ Q5. What is the difference between an abstract class and an interface?**
An abstract class can have fields, constructors, and both abstract and normal methods. But a class can extend only one abstract class. I use it when related classes need to share code and state, like a `Vehicle` class.

An interface is a contract. It says what a class can do, not how. A class can implement many interfaces. Interface fields are only constants. Since Java 8, it can also have default and static methods.

So my rule is simple. If I need a contract, I use an interface. If I need to share code and state, I use an abstract class.

**If they ask more:** An interface has no constructor and no instance state. Examples are `Runnable` and `Comparable`. They describe a capability.

**Q6. Can an abstract class have a constructor?**
Yes, it can. An abstract class can have a constructor. We can't create an object of it directly. But when I create a child object, the parent constructor runs first. It sets up the fields of the parent. The child calls it with `super(...)`.

**Q7. Can we override a static or private method?**
No, we can't override them. A static method belongs to the class, not to an object. If the child writes the same static method, it only hides the parent one. A private method is not visible to the child at all. So there's nothing to override.

**⭐ Q8. What is the static keyword?**
A static member belongs to the class, not to any object. So there's only one copy, and all objects share it. It's loaded once, when the class is loaded.

A static method can be called without creating an object, like `Math.max(2, 5)`. But it can't use instance variables directly, and it has no `this`.

I use static for constants, utility methods and counters shared by all objects. A static block runs once when the class loads. It's useful for one-time setup.

**If they ask more:** A static method can't be overridden. If a child writes the same static method, it just hides the parent's one. A static nested class doesn't need an outer class object.

**⭐ Q9. What is the difference between final, finally and finalize?**
They sound similar, but they do different things. `final` is a keyword that stops changes. A final variable can't be reassigned, a final method can't be overridden, and a final class can't be extended. `String` is a final class.

`finally` is a block after try-catch. It always runs, whether an exception happens or not. I use it for cleanup, like closing a connection.

`finalize()` was a method the garbage collector called before removing an object. It's deprecated now and I don't use it. For cleanup, I use try-with-resources.

**If they ask more:** A final reference variable can't point to a new object. But the object's data can still change if it's mutable.

**Q10. When does the finally block not run?**
The finally block runs almost every time. It runs even if there's a return or an exception in the try block. It doesn't run only when the JVM stops. For example, when I call `System.exit()`, or the process crashes or is killed. An infinite loop in the try block also stops it from ever running.

**⭐ Q11. Why is String immutable?**
In Java, once a String is created, it can't be changed. Methods like `concat()` or `toUpperCase()` return a new String. There are four main reasons for this.

First, the String pool. Same literals share one object, and that's safe only if the object can't change. Second, security. Strings hold things like passwords, URLs and file paths, and nobody should change them midway.

Third, it's thread-safe, because it can't change. Fourth, the hashCode can be cached. That's why String is such a good HashMap key.

**If they ask more:** The cost is that many changes create many objects. For that, I use StringBuilder.

**⭐ Q12. What is the difference between == and equals()?**
The `==` operator compares references. It checks if both variables point to the same object in memory. For primitives, it compares the values.

The `equals()` method compares the content. But only if the class overrides it. `String` does, so `equals()` checks the characters. The default `equals()` in `Object` just does the same thing as `==`.

For example, `new String("java") == "java"` is false, because they're two objects. But `new String("java").equals("java")` is true.

**If they ask more:** Two literals like `"java" == "java"` are true, because both come from the String pool. I always use `equals()` to compare Strings.

**⭐ Q13. What is the difference between String, StringBuilder and StringBuffer?**
String is immutable. Every change creates a new object. So if I join strings in a loop with `+`, it creates many objects and it's slow.

StringBuilder is mutable. It changes the same object, so it's fast. It's not thread-safe, but that's fine in most cases, because I use it inside one method.

StringBuffer is also mutable, and it's thread-safe, because its methods are synchronized. But that makes it slower. It's mostly legacy now. In normal code, I use StringBuilder.

**If they ask more:** I'd use StringBuffer only if many threads change the same object. That's very rare. In that case, I'd usually find a better design.

**Q14. What is the String pool?**
The String pool is a special area in the heap. Java keeps string literals there. If two literals have the same value, they share one object. This saves memory. `new String("abc")` always creates a new object outside the pool. I can call `intern()` to get the pooled one.

**⭐ Q15. What is the contract between equals() and hashCode()?**
The contract says that if two objects are equal by `equals()`, they must return the same hashCode. The opposite isn't needed. Two different objects can have the same hashCode. That's called a collision.

It matters because of HashMap and HashSet. HashMap first uses the hashCode to find the bucket, and then it uses `equals()` inside the bucket.

If I override only `equals()`, two equal objects can have different hashCodes. They go to different buckets. So `get()` can't find the object, and a HashSet can hold duplicates. That's why I always override both together.

**If they ask more:** Lombok's `@EqualsAndHashCode` or `@Data` creates both for me. Also, I shouldn't use a mutable field in hashCode, because if it changes after insert, the object gets lost in the map.

**⭐ Q16. What is the difference between checked and unchecked exceptions?**
Checked exceptions are checked by the compiler. If a method can throw one, I must either catch it or declare it with `throws`. They usually come from outside problems, like a missing file or a database that's down. For example, `IOException` and `SQLException`.

Unchecked exceptions extend `RuntimeException`. The compiler doesn't force me to handle them. They usually mean there's a bug in the code, like calling a method on null or using a wrong index.

There's one important point in Spring. `@Transactional` rolls back only for unchecked exceptions by default. That's why in my bidding module, I used `rollbackFor = Exception.class`, so it rolls back for checked exceptions too.

**If they ask more:** An Error is different from both. It's a serious JVM problem, like `OutOfMemoryError`, and we don't try to handle it.

**Q17. What is the difference between throw and throws?**
`throw` is a statement. I use it inside a method to actually throw an exception, like `throw new IllegalArgumentException("bad")`. `throws` is a keyword in the method signature. It tells the caller that this method may throw that exception. With checked exceptions, the caller must handle it.

**Q18. What is the difference between Error and Exception?**
Both come from Throwable. An Error is a serious problem in the JVM, like `OutOfMemoryError`. We usually can't recover from it, so we don't catch it. An Exception is a problem in the application, like a wrong input or a missing file. We can catch it and handle it.

**⭐ Q19. What is try-with-resources?**
It's a feature from Java 7 to close resources automatically. I open the resource inside the try brackets. When the block ends, Java closes it for me, even if an exception happens.

```java
try (Connection con = ds.getConnection()) {
    // use con
}
```

The resource must implement `AutoCloseable`. Before this, I had to close it by hand in a `finally` block, and it was easy to forget. Now the code is shorter and there are no resource leaks.

**If they ask more:** I can open many resources in one try. They close in the reverse order. Examples are files, streams and DB connections.

**Q20. How do you create a custom exception?**
For a business error, I extend `RuntimeException`. For example, `BidNotFoundException extends RuntimeException`. If I want the caller to be forced to handle it, I extend `Exception`. I give it a clear message and a constructor. Then I handle it in one global exception handler, and return a clean error response.

**⭐ Q21. Is Java pass by value or pass by reference?**
Java is always pass by value. When I call a method, Java sends a copy of the value. For primitives, it's a copy of the number. For objects, it's a copy of the reference.

So the method gets a copy of the address of the same object. It can change the data inside that object. For example, it can add an item to a list, and the caller will see it.

But if the method does `list = new ArrayList<>()`, only its own copy changes. The caller's variable still points to the old object. That's the proof it's not pass by reference.

**If they ask more:** The confusion is because objects look like they're passed by reference. But what's passed is the reference value, not the variable itself.

**Q22. What are autoboxing and unboxing?**
Autoboxing means Java converts a primitive to its wrapper class by itself, like `int` to `Integer`. Unboxing is the opposite. For example, `int x = list.get(0)`. If the wrapper is null, unboxing throws a NullPointerException.

**If they ask more:** Boxing in a big loop creates many objects and it's slow. So I use primitives for heavy calculations.

**Q23. Why does `Integer a = 128, b = 128; a == b` return false?**
Java keeps a cache of Integer objects from -128 to 127. For values in this range, `==` compares the same cached object, so it's true. 128 is outside the cache. So `a` and `b` are two different objects, and `==` gives false. That's why I always compare wrapper objects with `equals()`.

**⭐ Q24. How do you create an immutable class?**
An immutable class is a class whose object can't change after it's created. `String` is an example. I follow four steps.

First, I make the class `final`, so nobody can extend it and break the rules. Second, I make all fields `private final`. Third, I don't give any setters.

Fourth, if a field is a mutable object, like a List or a Date, I make a copy in the constructor. I also return a copy or an unmodifiable view from the getter. Otherwise, someone can change the inside data from outside.

**If they ask more:** Immutable objects are thread-safe, because they can't change. In Java 16 and above, a `record` gives me most of this automatically. But for a List field inside, I still need to copy it.

**⭐ Q25. Explain heap and stack memory.**
Heap and stack are two parts of JVM memory. The heap stores all the objects. It's shared by all threads. The garbage collector cleans the heap, so I don't free memory by hand.

The stack is separate for every thread. It stores method calls and local variables. Each method call adds a frame on the stack, and the frame is removed when the method returns.

Here's a small example. `Car car = new Car()`. The variable `car` is on the stack, and the actual Car object is on the heap.

**If they ask more:** If the stack gets full, we get `StackOverflowError`, usually from infinite recursion. If the heap gets full, we get `OutOfMemoryError`.

**Q26. What is the difference between StackOverflowError and OutOfMemoryError?**
`StackOverflowError` happens when the stack is full. The usual reason is infinite or very deep recursion. `OutOfMemoryError` happens when the heap is full, and the garbage collector can't free enough space. The first one is mostly a bug in the code. The second one can be a memory leak or too little heap.

**⭐ Q27. How does garbage collection work?**
Garbage collection removes objects that are not needed anymore. An object is garbage when no live reference can reach it. So I don't have to free memory by hand like in C.

The heap has two main parts. The young generation holds new objects, and the old generation holds long-lived ones. Most objects die young. So the young generation is cleaned often, and it's fast.

Objects that survive for a while move to the old generation. That part is cleaned less often. In modern Java, the default collector is G1.

**If they ask more:** I can't force the garbage collector. `System.gc()` is only a request. Memory leaks can still happen in Java, if we keep references to objects we don't need, for example in a static list.

**Q28. What is the difference between JDK, JRE and JVM?**
The JVM runs the bytecode. It's the part that makes Java platform independent. The JRE is the JVM plus the core libraries. It's what we need to run a Java program. The JDK is the JRE plus the compiler `javac` and other tools. It's what we need to develop Java programs.

**Q29. What are serialization and the transient keyword?**
Serialization means converting an object into bytes. Then I can save it in a file or send it over the network. The class must implement `Serializable`. Deserialization brings the object back from the bytes. A `transient` field is skipped, so it's not saved. I use it for sensitive data like a password.

**If they ask more:** I add `serialVersionUID` to the class. It checks that the saved bytes match the class version.

**Q30. What is the difference between a shallow copy and a deep copy?**
A shallow copy copies only the top object. The nested objects are shared between the original and the copy. So if I change a nested object in one, the other sees it too. A deep copy also copies the nested objects. So nothing is shared, and the two are fully independent.

**If they ask more:** I can make a deep copy with a copy constructor. I can also copy each nested object by hand.

**Q31. What is a marker interface?**
A marker interface is an interface with no methods. It just tells the JVM or a library that a class has a special property. Examples are `Serializable` and `Cloneable`. For example, when a class implements `Serializable`, Java allows it to be serialized. Today, annotations are often used for the same purpose.

**⭐ Q32. What are records?**
Records came in Java 16. They're a short way to create immutable data classes. I write one line, like `record User(String name, int age) {}`.

Java then generates the constructor, the accessor methods, `equals`, `hashCode` and `toString`. The fields are private and final, so the object can't change. The accessors are named `name()` and `age()`, not `getName()`.

I use records mostly for DTOs, because they're short and safe. I can also add validation in a compact constructor.

**If they ask more:** A record can't extend another class, but it can implement interfaces. It's also final, so nobody can extend it.

**Q33. What are sealed classes?**
A sealed class lets me decide exactly which classes can extend it. I use the `permits` keyword. For example, `sealed class Shape permits Circle, Square`. The child classes must be `final`, `sealed` or `non-sealed`. It became final in Java 17. It gives me control over the hierarchy. It also helps the compiler check a switch over all the types.

**⭐ Q34. What are virtual threads?**
Virtual threads came in Java 21. They're lightweight threads, managed by the JVM and not by the operating system. A normal thread is heavy, so we can create only a few thousand. But we can create millions of virtual threads.

They're good for tasks that wait a lot, like network calls or database calls. When a virtual thread blocks, the JVM lets another one use the real thread. So the machine isn't wasted.

I can write simple blocking code, and still handle many tasks at the same time. I create one with `Thread.startVirtualThread(task)`.

In my AI project, I used a virtual thread for the LLM stream watchdog.

**If they ask more:** They're not good for heavy CPU work, because they don't make the CPU faster. They help only when the task spends most of its time waiting.

**Q35. What new features have you used in Java 17 or 21?**
In Java 17 and 21, I've used records for DTOs. I've used switch expressions, which are shorter and return a value. I've used text blocks for long SQL or JSON strings. I've used pattern matching with `instanceof`, so I don't need a cast. And in my AI project, I've used virtual threads from Java 21.
