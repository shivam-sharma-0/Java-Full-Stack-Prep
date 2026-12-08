# 03 — Collections

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. What is the Collection Framework

The Collection Framework is a ready-made set of interfaces and classes that Java gives you to store and manage groups of objects. An array has a fixed size, so if you need one more place, you must make a new array yourself. A collection grows by itself, and it also gives you methods to add, remove, search and sort. At the top is an interface called `Iterable`, which means "you can loop over me". Below it is `Collection`, and it has three main children. A `List` keeps the order and allows duplicates, and you can get an item by its position number, called an index. A `Set` does not allow duplicates. A `Queue` is a line of items waiting to be processed, usually first in, first out. A `Deque` extends `Queue`, and it can work from both ends. `SortedSet` and `NavigableSet` are Set types that keep the items sorted, and `TreeSet` implements them. `Map` is a separate tree and it does not extend `Collection`. A Collection holds single items, so it has a method like `add(element)`. A Map holds pairs of a key and a value, so `add(element)` does not fit. But you can still see a Map as a collection with `keySet()`, `values()` and `entrySet()`. Do not mix up `Collection` and `Collections`. `Collection` is an interface and it is the parent of List, Set and Queue. `Collections` with an "s" is a toolbox class with static helper methods like `sort()`, `reverse()`, `shuffle()`, `max()` and `unmodifiableList()`.

```java
List<String> names = new ArrayList<>();    // List: order + duplicates
Set<String> unique = new HashSet<>(names); // Set: no duplicates
Collections.sort(names);                   // Collections: helper methods
```

---

### 2. ArrayList, LinkedList and Vector

ArrayList is a list that can grow. It keeps the items in the order you add them, and every item has an index starting from 0. Inside, it uses an array, so when you ask for item number 5, it goes there straight away, which is very fast, O(1). Adding at the end is also fast. When the array is full, Java makes a new array about 1.5 times bigger and copies everything into it. The default size is 10, and the array is created when you add the first item. Copying takes time, so if you know the size, you can write `new ArrayList<>(1000)` and avoid repeated resizing. But when you add or remove something in the middle, all the items after it have to move one step, so that part is slow, O(n). LinkedList is also a list, but its items are not kept side by side. Each item, called a node, only knows where the next one and the previous one are. So adding or removing at the start or the end is easy, O(1), but to reach item number 5, it has to walk from the first item. Each node also carries two extra links, so it uses more memory. Even for adding in the middle, LinkedList is not always better, because it must first walk to that place. Vector is an old class that works like ArrayList, but every method is synchronized, which means only one thread can use it at a time. So it is thread-safe but slow, and it grows 2 times when full. We call it a legacy class, which means old and not used in new code. If you need a thread-safe list, use `CopyOnWriteArrayList`, or wrap your list with `Collections.synchronizedList()`. That's why in most real projects we use ArrayList.

```java
List<String> names = new ArrayList<>();
names.add("Ravi");   // index 0
names.add("Amit");   // index 1
names.get(1);        // gives "Amit"
```

---

### 3. HashSet, LinkedHashSet and TreeSet

A Set is a group of items where no item can come twice. If you add the same item again, `add()` does nothing and returns false. HashSet is the most used Set. Inside, it is really a HashMap. The item you add becomes the key of the map, and the value is just a dummy object that is the same for all keys. Since a map key is always unique, a Set can never have a duplicate. To check if two items are the same, it first uses `hashCode()` and then `equals()`. So if you put your own class in a HashSet, you must override both methods, or two equal objects will both be added. HashSet has no order, it allows one null, and add and contains are very fast, O(1). LinkedHashSet is a HashSet that also remembers the order in which you added the items. It is a little slower and uses more memory, because it keeps a linked list. TreeSet keeps the items always sorted, and it uses a tree inside, so its operations are a bit slower, O(log n). It does not allow null. A TreeSet does not use `equals()` to find duplicates. It uses `compareTo()` or a Comparator, so the items must be Comparable, or you give the TreeSet a Comparator. If not, you get a `ClassCastException`. So you choose by your need, speed, insertion order or sorted order.

```java
Set<String> set = new HashSet<>();
set.add("java");   // true
set.add("java");   // false, already there
```

---

### 4. How HashMap works inside

HashMap is a way to store data in pairs, a key and a value. For example, you can keep a person's name as the key and their age as the value, and later you give the name and get the age back. Inside, a HashMap has many small boxes called buckets, and at the start there are 16 of them. When you put a key, Java first calls `hashCode()` on it. This gives a number, and from this number Java picks one bucket and keeps the key and the value there. When you ask for the value, Java does the same thing again. It finds the same bucket, and then it uses `equals()` to find the exact key. So `hashCode()` finds the bucket, and `equals()` finds the right key inside it. A key can be there only one time, so if you put the same key again, the old value is replaced. HashMap allows one null key and many null values. It is not thread-safe, which means if two threads change it at the same time, some data can get lost.

Sometimes two different keys land in the same bucket. This is called a collision, and it is normal. Java just keeps both of them together in a small list in that bucket. From Java 8, if one bucket gets more than 8 entries and the map has at least 64 buckets, Java turns that list into a tree, so searching stays fast. The map also grows by itself. When it gets 75% full, Java doubles the number of buckets and moves everything into the new, bigger map. This 75% is called the load factor, and moving everything is called rehashing. With 16 buckets, it happens after 12 entries. Java always keeps the number of buckets a power of 2, like 16, 32 or 64, because then it can find the right bucket with a very quick calculation. So if you ask for 10 buckets, you get 16. Java 8 also fixed an old problem. In older versions, if many threads used a HashMap during a resize, it could get stuck in a loop. In normal use, get and put are very fast, O(1).

```java
Map<String, Integer> ages = new HashMap<>();
ages.put("Ravi", 25);
ages.put("Ravi", 26);   // same key, so 25 is replaced by 26
ages.get("Ravi");       // gives 26
```

---

### 5. Why HashMap keys should not change

The bucket of a key is chosen from its `hashCode()`. Now think about what happens if the key changes after you put it in the map. Its `hashCode()` changes too, so when you call `get()`, Java looks in a different bucket and never finds your entry. The entry is still inside the map, but nobody can reach it, and it wastes memory like a small memory leak. That is why a key should be immutable, which means it cannot change after it is created. `String`, `Integer` and other wrapper classes are good keys. String also remembers its hash number, so it is fast. For your own key class, make the fields final, and a `record` also works well. If you must use a changeable key, never change the fields used in `hashCode()` while the object is in the map. Also override both `equals()` and `hashCode()` together. If you override only `equals()`, two equal keys can still give different hash numbers, so they go to different buckets. Then `get()` may not find the entry, and duplicate keys can appear in the map or in a HashSet, because `equals()` never gets a chance to run.

```java
List<String> key = new ArrayList<>();
Map<List<String>, String> map = new HashMap<>();
map.put(key, "value");
key.add("x");        // key changed, so its hashCode changed
map.get(key);        // null, the entry is lost
```

---

### 6. LinkedHashMap and the LRU cache

LinkedHashMap is a HashMap that remembers the order of its entries. It is the same HashMap, and on top of it, a linked list ties all the entries together in order. By default, it keeps the insertion order, so when you loop over it, you get the items in the order you added them. It is a little slower than HashMap and uses more memory. You can also ask it to keep the access order, by passing `true` as the third value in the constructor. Then every time you `get()` or `put()` an entry, it moves to the end, so the entry used longest ago stays at the start. This is perfect for an LRU cache. LRU means Least Recently Used. Think of a small desk with space for 3 books. When you want a 4th book, you put back the one you used the longest time ago. A cache works in the same way. When it is full, it removes the entry that was used the earliest. To do this, you extend LinkedHashMap and override a method called `removeEldestEntry`, which Java calls after every put. If it returns true, the oldest entry is removed. This class is not thread-safe, so for many threads you can wrap it with `Collections.synchronizedMap`. In a real project, it is better to use a library like Caffeine, or Redis, instead of writing your own. In my bidding module, I used a LinkedHashMap to keep the suppliers in the same order as the data.

```java
class LRUCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LRUCache(int capacity) {
        super(capacity, 0.75f, true);   // true = access order
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;       // true = remove the oldest entry
    }
}
```

---

### 7. TreeMap

TreeMap is a Map that always keeps its keys sorted, like words in a dictionary. Inside, it uses a tree that balances itself, called a red-black tree, so get, put and remove are a little slower than HashMap, O(log n). The keys are sorted by their natural order, or by a Comparator that you give. So the keys must be Comparable, or you must pass a Comparator. A null key is not allowed, but null values are fine. The big benefit of TreeMap is that sorted keys make range work easy. `firstKey()` and `lastKey()` give the smallest and the biggest key. `floorKey(k)` gives the biggest key that is k or smaller, and `ceilingKey(k)` gives the smallest key that is k or bigger. `headMap()`, `tailMap()` and `subMap()` give a part of the map, for example all entries between 10 and 20. So use a HashMap when you only need fast lookup, and use a TreeMap only when you need sorted keys or ranges.

```java
TreeMap<Integer, String> map = new TreeMap<>();
map.put(10, "a");
map.put(20, "b");
map.put(30, "c");
map.floorKey(25);     // 20, the biggest key that is 25 or smaller
map.ceilingKey(25);   // 30, the smallest key that is 25 or bigger
```

---

### 8. HashMap, Hashtable, synchronizedMap and ConcurrentHashMap

These four maps are different mainly in thread safety and speed. A HashMap has no protection, so many threads can spoil the data, but it is the fastest for one thread. It allows one null key and many null values. Hashtable is an old class that came before the collection framework. It is synchronized with one lock on the whole map, so only one thread can use it at a time. It is safe but slow, and it does not allow null keys or null values. It even has old methods like `elements()`. `Collections.synchronizedMap()` wraps a normal map with one lock in the same way, so it is also slow, and you must lock by hand while looping over it. ConcurrentHashMap is the right choice for many threads. In Java 8, it locks only one bucket and not the whole map. If a bucket is empty, it adds the entry using a special lock-free step called CAS, which means Compare-And-Swap. If the bucket already has entries, it locks only the first entry of that bucket with `synchronized`. Reads need no lock at all. So many threads can read and write at the same time on different buckets. Java 7 did this with 16 parts called segments, and Java 8 removed them. ConcurrentHashMap does not allow null keys or values. When `get()` gives null in many threads, you cannot tell if the key is missing or the value is null, and you cannot check with `containsKey()`, because another thread can change the map between your two calls. Its iterator is fail-safe, so it does not throw an exception, and `size()` is only an estimate while other threads are writing. Methods like `putIfAbsent()`, `computeIfAbsent()` and `merge()` do the check and the update in one step, so use them instead of `if (!map.containsKey(k)) map.put(k, v)`, because two threads can both pass that check. In my PLMS Kafka request-reply flow, I kept each command's `CompletableFuture` in a ConcurrentHashMap with the correlation ID as the key, because the API thread puts it in and the Kafka consumer thread completes it.

```java
Map<String, Integer> counts = new ConcurrentHashMap<>();
counts.merge("apple", 1, Integer::sum);   // check + update in one safe step
```

---

### 9. Queue, Deque and PriorityQueue

A Queue is a line of items, and the first item in is the first item out, like a line at a ticket counter. Each action has two methods. One throws an exception when it fails, and the other gives a special value. For adding, `add()` throws an exception and `offer()` returns false. For taking out the head, `remove()` throws a `NoSuchElementException` on an empty queue, and `poll()` returns null. For just looking, `element()` throws and `peek()` returns null. So use the null-returning ones when an empty queue is normal. A Deque is a double-ended queue, so you can add or remove from both ends. It can work like a stack, which is a pile of plates where you add and remove only at the top, with `push()` and `pop()`. The best class for a stack or a queue is ArrayDeque. It is faster than `Stack` and than LinkedList, and it does not allow null. `Stack` is an old class built on Vector, so it is synchronized and slow, and it also has methods like `get(index)` that do not belong to a stack. PriorityQueue is different. It is like a hospital, where the most serious patient is seen first, no matter who came first. It gives items by priority, not by the order you added them. Inside, it uses a binary heap, and by default it is a min-heap, so `poll()` always gives the smallest item. For the biggest first, pass `Comparator.reverseOrder()`. Adding and polling are a bit slower, O(log n), and `peek()` is O(1). It does not allow null, and the items must be Comparable, or you give a Comparator. Be careful, if you loop over it or print it, the items do not look sorted. Only `poll()` gives them in the right order. It is often used to find the top K items, or to run tasks by priority.

```java
Queue<Integer> pq = new PriorityQueue<>();
pq.offer(5);
pq.offer(1);
pq.offer(3);
pq.poll();   // 1, the smallest comes out first
```

---

### 10. Comparable and Comparator

Both are used to sort objects, and both answer the question "which one comes first?". Comparable is a rule that lives inside the class itself, in a method called `compareTo`. It gives one natural order, for example `String` and `Integer` already know how to sort themselves. Comparator is a separate rule that lives outside the class, in a method called `compare`. So you can have as many orders as you like, for example sort employees by salary, or by name. It also works for classes you cannot change, like a library class. Both methods return a negative number if the first item is smaller, 0 if they are equal and a positive number if the first is bigger. Use Comparable when the class has one natural order and you own the class, and use Comparator for all other cases. Since Java 8, you write it with `Comparator.comparing(Employee::getName)`. You can add more rules with `thenComparing`. A common trap is `reversed()`, because it reverses the whole chain and not only the last part. To reverse just one field, write `comparing(field, Comparator.reverseOrder())`. Another trap is that inside `compare`, you should not write `a - b`, because it can overflow with big numbers, so write `Integer.compare(a, b)`. For null values, use `Comparator.nullsFirst(...)` or `nullsLast(...)`. Also, `compareTo` should match `equals`, because TreeSet and TreeMap use `compareTo` to find duplicates, and not `equals`.

```java
list.sort(Comparator.comparing(Employee::getSalary, Comparator.reverseOrder())
                    .thenComparing(Employee::getName));   // salary high to low, then name A to Z
```

---

### 11. Fail-fast and fail-safe iterators

An iterator is the helper that walks through a collection one item at a time, and a for-each loop uses one inside. A fail-fast iterator stops at once with a `ConcurrentModificationException` if the collection is changed during the loop, from outside the iterator. How does it know? The collection keeps a counter called `modCount`, which goes up on every add or remove. The iterator remembers the value when it starts, and checks it on every `next()`. If the value changed, it throws the exception. The iterators of `ArrayList`, `HashMap` and `HashSet` work like this. This can happen even in one thread, for example when you remove an item inside a for-each loop. This check is only a best effort to help you find bugs, so do not depend on it. The safe ways to remove are the iterator's own `remove()` method, or `removeIf()`, which is the simplest. A fail-safe iterator works on a copy or on a weakly consistent view, so it never throws this exception. But it may not show the changes made during the loop. `CopyOnWriteArrayList` and `ConcurrentHashMap` work like this.

```java
for (String s : list) {
    if (s.isEmpty()) list.remove(s);   // CME, for-each uses an iterator inside
}
list.removeIf(String::isEmpty);        // safe and simple
```

---

### 12. CopyOnWriteArrayList

CopyOnWriteArrayList is a thread-safe list that makes a new copy of its array every time you change it. Think of a notice board that many people read all day. When the manager wants to change it, he does not erase it. He prints a new copy and swaps the board, so the readers are never disturbed. In the same way, reads need no lock, so they are fast. Its iterator works on a snapshot, which is a copy at that moment, so it never throws `ConcurrentModificationException`, but it does not support `iterator.remove()`. Writes are costly, because the whole array is copied each time. So use it only when reads are many and writes are very few, for example a list of listeners or a small config list.

```java
List<String> listeners = new CopyOnWriteArrayList<>();
listeners.add("a");
for (String l : listeners) {
    listeners.add("b");   // no exception, the loop works on a snapshot
}
```

---

### 13. Immutable lists and the Arrays.asList trap

Some lists look read-only but are not, so you must know the difference. `List.of()`, `Set.of()` and `Map.of()` from Java 9 are truly unmodifiable, which means you cannot change them. `add`, `remove` and `set` throw `UnsupportedOperationException`. They do not allow null, and they throw `NullPointerException`, even for `contains(null)`. `Set.of` and `Map.of` throw an exception for duplicates. `Collections.unmodifiableList(list)` is different. It is only a read-only view of another list, like a glass window. You cannot touch the things inside, but if someone changes the original list, you can see the change through the window. For a truly immutable copy, use `List.copyOf(original)` from Java 10. For a safe getter in a class, return `Collections.unmodifiableList(list)` or `List.copyOf(list)`. The `Arrays.asList()` method is a trap. It gives a fixed-size list that sits on top of the array. So `add()` and `remove()` throw `UnsupportedOperationException`. But `set()` works, and it changes the original array too, and the other way round, because both share the same data. Also, if you pass a primitive array like `int[]`, you get a list with only one element, which is the whole array. If you want a list that you can change, write `new ArrayList<>(Arrays.asList(arr))`.

```java
List<String> a = List.of("a", "b");                        // truly immutable
List<String> b = Arrays.asList("a", "b");
b.set(0, "z");                                             // works
b.add("c");                                                // UnsupportedOperationException
List<String> c = new ArrayList<>(Arrays.asList("a", "b")); // normal, changeable list
```

---

### 14. How fast is each collection

You do not need to remember a big table. Just know the idea. O(1) means very fast, and it does not depend on how many items you have. O(n) means slow, because it may check every item. O(log n) is in the middle, like opening a book in the middle again and again. ArrayList gets by index in O(1), but searching with `contains` is O(n), and removing in the middle is O(n). LinkedList is O(1) at the two ends, but O(n) to get by index. HashMap and HashSet are O(1) on average for add, get and remove, and LinkedHashMap and LinkedHashSet are the same. In the worst case, a hash collection is O(log n) from Java 8, because a long bucket becomes a tree. Before Java 8, it was O(n). TreeMap and TreeSet are O(log n) for everything. PriorityQueue is O(log n) for add and poll, O(1) for `peek`, and O(n) for `contains`. ArrayDeque is O(1) at both ends.

---

### 15. Which collection to use when

Pick the collection that matches what you need. For a normal list with access by index, use ArrayList. To remove duplicates when order does not matter, use HashSet. If you also want to keep the insertion order, use LinkedHashSet, and for sorted unique items, use TreeSet. For key-value pairs with fast lookup, use HashMap. If you need the order, or an LRU cache, use LinkedHashMap, and for sorted keys or range queries, use TreeMap. For a stack or a queue, use ArrayDeque. To take items out by priority or find the top K, use PriorityQueue. When many threads share a map, use ConcurrentHashMap. When many threads share a list and mostly read it, use CopyOnWriteArrayList. For a producer and consumer, use a `BlockingQueue`, which is explained in the multithreading notes. And for fixed data that never changes, use `List.of()` or `Map.of()`.

---

### Quick revision

- List = order + duplicates. Set = no duplicates. Map = key-value, and it is not part of Collection.
- ArrayList: array inside, `get` is O(1), grows 1.5 times. LinkedList: nodes, fast at the ends. Vector: synchronized and old.
- HashSet is a HashMap inside. The item you add is the key.
- HashMap: 16 buckets, load factor 0.75, bucket = `(n - 1) & hash`, collision = a list in the bucket.
- More than 8 items in a bucket and 64 or more buckets: the list becomes a tree. Resize = double.
- The number of buckets is a power of 2, so that `(n - 1) & hash` works.
- Keep keys immutable. Override both `equals()` and `hashCode()`.
- LinkedHashMap keeps order. Access order + `removeEldestEntry` = LRU cache.
- TreeMap is sorted and O(log n). PriorityQueue is a min-heap by default.
- ConcurrentHashMap (Java 8): CAS + lock on one bucket, reads need no lock, no nulls.
- Comparable = inside the class, one order. Comparator = outside, many orders. `reversed()` reverses the whole chain.
- Fail-fast = `modCount` and an exception. Safe remove = `Iterator.remove()` or `removeIf()`.
- `List.of()` = immutable, no null. `unmodifiableList` = a view. `Arrays.asList` = fixed size.

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. Explain the Collection framework hierarchy.**
The root of the framework is the `Iterable` interface. `Collection` extends it. The three main child interfaces of `Collection` are `List`, `Set` and `Queue`.

`List` keeps the insertion order and allows duplicates. Examples are `ArrayList` and `LinkedList`. `Set` doesn't allow duplicates. Examples are `HashSet` and `TreeSet`. `Queue` holds elements for processing, usually first in, first out. Examples are `LinkedList` and `PriorityQueue`.

`Map` is a separate hierarchy. It stores key-value pairs, and it doesn't extend `Collection`.

**If they ask more:** `Deque` extends `Queue`, and it works from both ends. `SortedSet` and `NavigableSet` keep the elements sorted. `TreeSet` implements them. `TreeMap` does the same for maps.

**Q2. Why doesn't Map extend the Collection interface?**
Because a Map stores key-value pairs, not single elements. The `Collection` interface has methods like `add(element)`. They don't fit a map, because a map needs a key and a value together.

So Map has its own hierarchy, with methods like `put(key, value)` and `get(key)`. But we can still see a map as a collection. For that, Map gives `keySet()`, `values()` and `entrySet()`.

**Q3. What is the difference between Collection and Collections?**
`Collection` is an interface. It's the parent of `List`, `Set` and `Queue`. `Collections` is a utility class, with an `s` at the end. It has static helper methods.

For example, `Collections.sort()`, `reverse()`, `shuffle()`, `max()` and `unmodifiableList()`. So the first one is a type, and the second one is a toolbox.

**⭐ Q4. What is the difference between ArrayList and LinkedList?**
`ArrayList` uses a dynamic array inside. So `get` by index is O(1). Adding at the end is fast, O(1) on average. But adding or removing in the middle is O(n), because it shifts the elements.

`LinkedList` is a doubly linked list. Adding or removing at the ends is O(1). But `get` by index is O(n), because it must walk the nodes. It also uses more memory, because every element has two extra links.

In practice, I use `ArrayList` most of the time. It's faster for reads, and it's cache friendly.

**If they ask more:** Even for removing in the middle, `LinkedList` is not always faster. First it must find the position, and that is O(n). So `ArrayList` is usually the better choice. If I need a queue, I use `ArrayDeque`, and not `LinkedList`.

**Q5. How does ArrayList grow?**
`ArrayList` keeps its elements in an array. When the array is full, it creates a new array about 1.5 times bigger. Then it copies all the elements into it. The default capacity is 10. The array is created when I add the first element.

Copying costs time. So if I know the size in advance, I pass the initial capacity, like `new ArrayList<>(1000)`. This avoids repeated resizing.

**Q6. What is the difference between ArrayList and Vector?**
`Vector` is synchronized, so it's thread-safe, but slower. It grows by 2 times, and `ArrayList` grows by 1.5 times. `Vector` is a legacy class from Java 1.0.

Today I don't use it. If I don't need thread safety, I use `ArrayList`. If I need it, I use `CopyOnWriteArrayList`, or I wrap the list with `Collections.synchronizedList()`.

**⭐ Q7. How does HashSet make sure there are no duplicates?**
`HashSet` uses a `HashMap` inside. Every element I add is stored as a key in that map. The value is a dummy object, the same one for all keys.

Map keys are unique. HashMap checks them with `hashCode()` first and then `equals()`. So duplicates can't be added. If the element already exists, `add()` returns false.

For example, if I add the string "java" twice, the set keeps only one. For my own classes, I must override `equals()` and `hashCode()`. Otherwise, two equal objects will both be added.

**If they ask more:** `HashSet` allows one null element. It doesn't keep any order. If I need the insertion order, I use `LinkedHashSet`.

**Q8. What is the difference between HashSet, LinkedHashSet and TreeSet?**
`HashSet` has no order, and its operations are O(1) on average. `LinkedHashSet` keeps the insertion order. It's a bit slower and uses more memory, because it keeps a linked list.

`TreeSet` keeps the elements sorted. It uses a red-black tree, so its operations are O(log n). It doesn't allow null. The elements must be comparable, or I must give a `Comparator`. I choose by need: speed, order or sorting.

**⭐ Q9. How does HashMap work internally?**
A `HashMap` has an array of buckets. The default size is 16. When I call `put`, it takes the key's `hashCode()`. It spreads the bits. Then it finds the bucket index with `(n - 1) & hash`.

If the bucket is empty, the entry goes there. If not, it compares the keys with `equals()`. If a key matches, it replaces the value. Otherwise, it adds a new node to the list in that bucket. `get` follows the same steps to find the key.

So the `hashCode()` finds the bucket, and `equals()` finds the right key inside it. That's why both methods are important for a key class.

**If they ask more:** When the number of entries crosses 75 percent of the capacity, the array doubles. When a bucket gets long, the list changes to a tree. A HashMap is not thread-safe, so for many threads I use `ConcurrentHashMap`.

**⭐ Q10. What is a collision in HashMap, and how is it handled?**
A collision is when two different keys go to the same bucket. It's normal, because the number of buckets is small, and the number of possible keys is huge.

`HashMap` keeps those entries in a linked list in that bucket. To find a key, it walks the list and uses `equals()`. From Java 8, if a bucket has more than 8 entries and the capacity is at least 64, the list becomes a red-black tree. So the lookup stays fast.

A good `hashCode()` spreads the keys evenly, so there are few collisions.

**If they ask more:** If the table is smaller than 64, HashMap resizes instead of making a tree. When the tree shrinks to 6 nodes or fewer, it goes back to a linked list.

**⭐ Q11. What changed in HashMap in Java 8?**
The main change is treeify. In Java 7, a long bucket was a linked list, so the worst case was O(n). In Java 8, when a bucket has more than 8 entries and the capacity is at least 64, it becomes a red-black tree. So the worst case is O(log n).

Java 8 also adds new nodes at the end of the list, and not at the head. Before, the order of nodes could reverse during a resize, and that could cause an infinite loop in a multi-thread program.

Java 8 also changed the hash function a bit, and it added new methods like `computeIfAbsent` and `merge`.

**If they ask more:** HashMap is still not thread-safe in Java 8. Concurrent writes can lose data. So I use `ConcurrentHashMap` for shared maps.

**Q12. Why is the HashMap capacity always a power of 2?**
HashMap finds the index with `(n - 1) & hash`. This is a fast bit operation. It's the same as `hash % n`, but it's much faster.

But it works correctly only when n is a power of 2. For example, if n is 16, then `n - 1` is 1111 in binary. So all the low bits are used, and the buckets are spread evenly. So even if I ask for a capacity of 10, HashMap uses 16.

**⭐ Q13. What are load factor and rehashing?**
The load factor decides when the map should grow. The default is 0.75. When the number of entries crosses capacity times load factor, HashMap doubles the array. For 16 buckets, that's 12 entries.

Then it moves the entries to the new array. This is called resizing or rehashing. It keeps the buckets short, so the lookups stay fast.

It's a trade-off. A lower load factor uses more memory but has fewer collisions. A higher one saves memory but is slower. 0.75 is a good balance.

**If they ask more:** Resizing is costly. If I know how many entries I'll store, I set the initial capacity, like `new HashMap<>(expected / 0.75 + 1)`. Then there's no resize. Since Java 19, I can also use `HashMap.newHashMap(expected)`.

**Q14. Can HashMap have a null key?**
Yes. A `HashMap` allows one null key. It's stored in bucket 0, because the hash of null is 0. It also allows many null values.

`Hashtable` and `ConcurrentHashMap` don't allow null keys or null values. `TreeMap` doesn't allow a null key, if it uses natural ordering.

**⭐ Q15. Why should HashMap keys be immutable?**
The bucket is chosen from the key's `hashCode()`. If I change the key after putting it in the map, its hashCode changes. Then `get` looks in a different bucket, and it can't find the entry.

The entry is still inside the map, but it's lost. It's a kind of memory leak. That's why keys should be immutable. `String`, `Integer` and other wrappers are good keys.

For my own key classes, I make the fields final. A `record` also works well as a key.

**If they ask more:** If a key must be mutable, I never change the fields used in `hashCode()` while the object is in the map. String also caches its hashCode, so it's fast as a key.

**Q16. What happens if a key class overrides equals but not hashCode?**
If I override only `equals()`, two equal keys can still have different hashCodes. So they go to different buckets.

Then `get` may not find the entry, even for an equal key. Also, duplicate keys can appear in the map, and duplicates can appear in a `HashSet`. The `equals()` method never even gets a chance to run. So I always override both together.

**Q17. What is the difference between HashMap and LinkedHashMap?**
`HashMap` doesn't keep any order. `LinkedHashMap` also keeps a doubly linked list across all entries. So it remembers the insertion order, and the iteration follows it.

It can also keep the access order. That's useful for an LRU cache. It's a bit slower than HashMap and uses more memory.

In my bidding module, I built the supplier list in a `LinkedHashMap`, so the suppliers stayed in the same order as in the data.

**⭐ Q18. How do you implement an LRU cache in Java?**
I extend `LinkedHashMap`. I turn on the access order by passing `true` as the third argument in the constructor. Then I override `removeEldestEntry`. It returns true when the size is more than the capacity.

```java
protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
    return size() > capacity;
}
```

With access order, every `get` or `put` moves that entry to the end. So the eldest entry is the least recently used one. After each `put`, it's removed automatically.

**If they ask more:** This class is not thread-safe. For many threads, I wrap it with `Collections.synchronizedMap`. In a real project, I'd use a library like Caffeine, or Redis, instead of writing my own.

**Q19. What is the difference between HashMap and TreeMap?**
`HashMap` has no order, and its operations are O(1) on average. `TreeMap` uses a red-black tree. It keeps the keys sorted, and its operations are O(log n).

`TreeMap` also gives navigation methods like `firstKey`, `floorKey` and `ceilingKey`. It doesn't allow a null key. The keys must be comparable, or I must give a `Comparator`. I use `TreeMap` only when I need sorted keys or range queries.

**⭐ Q20. What is the difference between HashMap and Hashtable?**
`Hashtable` is a legacy class. It's synchronized with one lock for the whole map, so it's slow. It doesn't allow null keys or null values.

`HashMap` is not synchronized. It allows one null key and many null values. It's faster. So `HashMap` is better for single-thread code.

For thread safety, we don't use `Hashtable`. We use `ConcurrentHashMap`, because it's much faster. It locks only a small part of the map.

**If they ask more:** The iterator of `Hashtable` is also fail-fast. And `Hashtable` came before the collections framework, so it has old methods like `elements()`.

**⭐ Q21. How does ConcurrentHashMap work in Java 8?**
`ConcurrentHashMap` locks only one bucket, not the whole map. If a bucket is empty, it adds the node using CAS, without any lock. If the bucket already has nodes, it uses `synchronized` on the first node of that bucket.

Reads don't need a lock. So many threads can read and write at the same time. Java 7 used segments for this, and Java 8 removed them.

In my PLMS project, I stored the pending Kafka requests in a `ConcurrentHashMap`, keyed by the correlation ID. The API thread puts the entry, and the Kafka consumer thread completes it.

**If they ask more:** The methods like `computeIfAbsent` and `merge` are atomic. Also, `size()` is only an estimate when other threads are writing. It doesn't allow null keys or values.

**Q22. Why doesn't ConcurrentHashMap allow null keys or values?**
Because in a multi-thread map, a null from `get` is not clear. We can't know if the key is missing, or if the value is null.

In a normal `HashMap`, I can check with `containsKey`. But in a concurrent map, another thread can change the map between those two calls. So the answer may be wrong. To avoid this problem, `ConcurrentHashMap` doesn't allow null at all.

**Q23. What is the difference between ConcurrentHashMap and Collections.synchronizedMap?**
`Collections.synchronizedMap` wraps a normal map with one lock for the whole map. So only one thread can use it at a time. Also, I must lock by hand while iterating over it.

`ConcurrentHashMap` locks only one bucket, and reads don't need a lock. So it's much faster with many threads. Its iterator doesn't throw `ConcurrentModificationException`. So in new code, I almost always choose `ConcurrentHashMap`.

**⭐ Q24. What is the difference between Comparable and Comparator?**
`Comparable` is implemented inside the class, with the `compareTo` method. It gives one natural order. For example, `String` and `Integer` are Comparable.

`Comparator` is a separate object with the `compare` method. So I can have many orders. I can also use it for classes I can't change. For example, I use a Comparator to sort employees by salary, or by name.

Since Java 8, I write it with `Comparator.comparing(Employee::getName)`.

**If they ask more:** `compareTo` should be consistent with `equals`. That's important for `TreeSet` and `TreeMap`, because they use `compareTo` to find duplicates, and not `equals`.

**Q25. How do you sort employees by salary in descending order, and then by name?**
`Comparator.comparing(Employee::getSalary, Comparator.reverseOrder()).thenComparing(Employee::getName)`

The first part sorts by salary, highest first. If two salaries are equal, `thenComparing` sorts them by name.

I don't put `reversed()` at the end. It would reverse the whole chain, so the name would also be in descending order.

**⭐ Q26. What is the difference between fail-fast and fail-safe iterators?**
A fail-fast iterator throws `ConcurrentModificationException` if the collection changes during the loop. The only safe way is to change it through the iterator itself. `ArrayList` and `HashMap` work like this.

A fail-safe iterator works on a copy, or on a weakly consistent view. So it doesn't throw. `ConcurrentHashMap` and `CopyOnWriteArrayList` work like this.

The fail-fast check is only on a best-effort basis. It's for finding bugs. I shouldn't depend on it.

**If they ask more:** A fail-safe iterator may not show the latest changes. With `CopyOnWriteArrayList`, the iterator shows a snapshot from the time it was created. With `ConcurrentHashMap`, it may or may not show the new entries.

**⭐ Q27. What causes ConcurrentModificationException and how do you avoid it?**
Collections like `ArrayList` keep a counter called `modCount`. It changes on every add or remove. The iterator remembers the count when it starts, and checks it on each step. If it changed, it throws this exception.

It can happen even in one thread. For example, removing an element inside a for-each loop. To avoid it, I use `Iterator.remove()`, or the simpler `removeIf()`. For many threads, I use a concurrent collection.

For example, `list.removeIf(x -> x < 0)` removes all negative numbers safely.

**If they ask more:** Another way is to collect the items to remove in a second list, and then call `removeAll`. Or I can use a stream with `filter` and make a new list.

**Q28. What is CopyOnWriteArrayList? When should you use it?**
`CopyOnWriteArrayList` is a thread-safe list. On every write, like `add` or `remove`, it makes a new copy of the internal array.

Reads don't need a lock, so they're fast. Its iterator works on a snapshot, so it never throws `ConcurrentModificationException`. But writes are costly, because of the copy. So I use it only when reads are many and writes are rare. For example, a list of listeners or a small config list.

**Q29. How does PriorityQueue work?**
`PriorityQueue` uses a binary heap inside. By default, it's a min-heap, so `poll()` always gives the smallest element. For a max-heap, I pass `Comparator.reverseOrder()`.

`add` and `poll` are O(log n), and `peek` is O(1). It doesn't allow null. The elements must be comparable, or I must give a `Comparator`.

**If they ask more:** The iterator of a `PriorityQueue` doesn't give a sorted order. Only `poll` gives the right order. A common use is finding the top K elements.

**Q30. Why use ArrayDeque instead of Stack?**
`Stack` extends `Vector`. So it's synchronized, which makes it slower, and it's a legacy class. It also exposes methods like `get(index)`, which don't belong to a stack.

`ArrayDeque` is faster and cleaner. It works as both a stack, with `push` and `pop`, and a queue, with `offer` and `poll`. The Java docs also recommend it over `Stack`. It doesn't allow null.

**Q31. What is the difference between poll() and remove() in a Queue?**
Both take out the head element of the queue. The difference is in the empty queue. `poll()` returns null, but `remove()` throws a `NoSuchElementException`.

Other methods work the same way. `offer` returns false when the queue is full, and `add` throws an exception. `peek` returns null for an empty queue, and `element` throws an exception. So I use the null-returning ones when an empty queue is normal.

**⭐ Q32. What is the difference between List.of() and Collections.unmodifiableList()?**
`List.of()` creates a truly unmodifiable list. I can't add, remove or set. It doesn't allow null elements either.

`Collections.unmodifiableList()` gives only a read-only view of another list. I can't change the view. But if someone changes the original list, the view shows the change.

So for a real immutable list, I use `List.of()`, or I copy first with `List.copyOf()`. For a safe getter in a class, I return `Collections.unmodifiableList(list)`, or `List.copyOf(list)`.

**If they ask more:** `List.of()` throws a NullPointerException if I pass a null, and also on `contains(null)`. `Arrays.asList()` is different from both, because it's fixed-size but allows `set`.

**⭐ Q33. What is the problem with Arrays.asList()?**
`Arrays.asList()` returns a fixed-size list, and the array is behind it. So `add` and `remove` throw `UnsupportedOperationException`.

`set` works, but it changes the original array too, and the other way round. Also, if I pass a primitive array like `int[]`, I get a list with one element, the array itself.

If I need a normal list, I wrap it: `new ArrayList<>(Arrays.asList(arr))`.

**If they ask more:** In Java 9 and above, I can use `List.of(...)` for an unmodifiable list. For a list from an array that I can change, the wrapping with `new ArrayList<>` is the safe way.

**Q34. Which collection would you use for unique elements in sorted order?**
I use a `TreeSet`. It removes the duplicates and keeps the elements sorted. Its operations are O(log n).

If I only need to keep the insertion order, I use a `LinkedHashSet`. If I don't need any order, `HashSet` is the fastest. For my own class, the objects must be Comparable, or I pass a `Comparator`.

**Q35. What is the time complexity of HashMap get?**
It's O(1) on average. HashMap finds the bucket directly from the hash. Then it checks only a few keys in that bucket.

In the worst case, many keys land in one bucket. Then it's O(log n) from Java 8, because the bucket becomes a tree. Before Java 8, it was O(n), because it was a linked list. A good `hashCode()` keeps it close to O(1).
