# 21 — Coding Problems

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. How to handle a live coding round

The interviewer does not only look at your answer. He looks at how you think, and whether you talk while you work. The biggest mistake is to type quietly for ten minutes. So use the same seven steps for every problem. First, make the question clear. Ask about the input, the output and the edge cases. You can say, "Just to confirm, can the input be empty or null?" or "Is it case-sensitive?" or "Can there be duplicates or negative numbers?" Second, take a small example and write it down. You can say, "Let me take a small example. For 'aabcc', the answer should be 'a2b1c2'." Third, tell the brute force way first, even if it is slow. You can say, "Let me first try a simple brute-force way. The simple way is to check every pair. That's O(n²)." Fourth, make it better with a good data structure or pattern. You can say, "I can do better with a HashMap. That brings it down to O(n)." Fifth, write clean code with good names, and handle the edge case first. You can say, "I'll handle the empty case first, and then write the main loop." Sixth, do a dry run. That means you run your example through the code, line by line. You can say, "Let me dry run it with the example." Seventh, tell the time and the space complexity. You can say, "The time is O(n), and the space is O(n) because of the map."

If you get stuck, do not go silent. You can say, "Let me think about this for a moment." If you need help, you can say, "Could you give me a small hint?" If you forget an exact method name, you can say, "I don't remember the exact method name, but the idea is this." The interviewer wants to see the idea. Always get a working solution first, and then improve it. Writing nothing because you want a perfect answer is the worst result. And keep your names clear, like `count`, `left`, `right` and `seen`, and not `a1` or `x2`.

---

### 2. Big-O in simple words

Big-O tells you how slow your code becomes when the input grows. It does not tell you the seconds. It tells you the growth. O(1) means the work stays the same, like an array index or `HashMap.get()`. O(log n) is very small growth, like binary search, which takes about 10 steps for 1,000 items. O(n) is one loop, so 1,000 steps. O(n log n) is sorting, like `Arrays.sort`, so about 10,000 steps. O(n²) is a loop inside a loop, so about 1,000,000 steps. O(2ⁿ) is something like a recursive fibonacci without memo, and it grows very fast. There are three simple rules. Drop the constants, so O(2n) is O(n). Keep only the biggest part, so O(n² + n) is O(n²). Two loops one after the other are O(n + m), but a loop inside a loop is O(n × m). Space complexity is the extra memory you use, and the input does not count. If you create a map or a new array, it is O(n). If you use only a few variables, it is O(1). Recursion also uses stack space, so it is O(depth).

It also helps to know the cost of common operations. `ArrayList.get(i)` is O(1), but `ArrayList.contains()` and `remove(i)` are O(n). For `HashMap` and `HashSet`, get, put and contains are O(1) on average. For `TreeMap`, get and put are O(log n). Sorting with `Arrays.sort()` or `Collections.sort()` is O(n log n). One more trap is `String +=` inside a loop. It makes a new string every time, so the total is O(n²), and that is why you use `StringBuilder`. You can say, "Big-O tells how the running time grows when the input grows. We drop the constants and keep only the biggest term."

---

### 3. Pattern 1: counting with a HashMap

Use a HashMap when the question says "how many times did it come", "is there a duplicate", "have I seen this before" or "find a pair". You keep a count for each item, and every lookup is O(1).

```java
Map<Character, Integer> count = new HashMap<>();
for (char c : s.toCharArray()) {
    count.merge(c, 1, Integer::sum);     // or: count.put(c, count.getOrDefault(c, 0) + 1)
}
```

If you need the order, like the first non-repeated character, use a `LinkedHashMap`. If you need sorted keys, use a `TreeMap`. If the input has only lowercase letters, an `int[26]` is even faster, like `freq[c - 'a']++`. If you only need to know "have I seen it before", use a `HashSet`, because `set.add(x)` returns false when the item was already there. To make groups, write `map.computeIfAbsent(key, k -> new ArrayList<>()).add(item)`. If the key is missing, it creates a new list and then adds the item. The classic example is two sum. For each number, you check if `target - num` was already seen, and this changes two loops, O(n²), into one loop, O(n). You can say, "I'm using a HashMap, so each lookup is O(1). That makes the whole solution O(n)." In LBMS, I used `computeIfAbsent` and `LinkedHashMap` with Java streams to group rows. `LinkedHashMap` keeps the insertion order, and I used `BigDecimal` for money.

---

### 4. Pattern 2: two pointers

In this pattern, you move two indexes through the data. You do not need an extra array, so the space is O(1). One way is to start from both ends and move towards the middle. This works for reverse, palindrome, and finding a pair sum in a sorted array.

```java
int left = 0, right = arr.length - 1;
while (left < right) {
    int sum = arr[left] + arr[right];
    if (sum == target) {
        return true;
    } else if (sum < target) {
        left++;          // sum is too small, so take a bigger number
    } else {
        right--;         // sum is too big, so take a smaller number
    }
}
```

The other way is slow and fast, also called read and write. The `fast` pointer reads every element, and the `slow` pointer writes at the place where the next good element should go. You use it for move zeros and for removing duplicates from a sorted array.

---

### 5. Pattern 3: sliding window

Use a sliding window when the question is about a continuous substring or subarray, like "longest substring without repeating characters" or "maximum sum of size k". You keep a window from `left` to `right`. You move `right` forward, and when the rule of the window breaks, you move `left` forward. Every element goes in once and comes out once, so the time is O(n). If you count the whole window again each time, it becomes O(n²).

```java
int left = 0;
for (int right = 0; right < s.length(); right++) {
    // 1. take s.charAt(right) into the window
    // 2. while the window is wrong, do left++
    // 3. update the answer: right - left + 1
}
```

---

### 6. Pattern 4: sort first

After sorting, equal values come together, and you can use two pointers or binary search. The cost is O(n log n). For an anagram, you sort the characters of both strings and compare them. To find duplicates, you sort and compare the neighbours. But remember that sorting loses the original order and the original index. In two sum you need the index, so a HashMap is better there.

---

### 7. Pattern 5: stack

Use a stack when the last item that came must go out first, which is called LIFO. It is used for matching brackets, undo, and "next greater element". Use `ArrayDeque` as a stack, because the old `Stack` class is synchronized and legacy.

```java
Deque<Character> stack = new ArrayDeque<>();
stack.push('(');
stack.peek();      // look at the top, do not remove
stack.pop();       // remove the top
stack.isEmpty();
```

---

### 8. Pattern 6: binary search

Use binary search to find something in sorted data. In each step, half of the data is thrown away, so the time is O(log n). Even for one million items, it takes only about 20 steps. Write `mid` as `low + (high - low) / 2`, because `(low + high) / 2` can overflow for big numbers.

```java
int low = 0, high = arr.length - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;     // (low + high) / 2 can overflow for big numbers
    // arr[mid] == target → found
    // arr[mid] < target  → low = mid + 1
    // arr[mid] > target  → high = mid - 1
}
```

---

### 9. Pattern 7: prefix sum

The `prefix[i]` is the sum of the first `i` elements. You build it once in O(n), and after that you get the sum of any range in O(1).

```java
int[] prefix = new int[arr.length + 1];
for (int i = 0; i < arr.length; i++) {
    prefix[i + 1] = prefix[i] + arr[i];
}
int sum = prefix[r + 1] - prefix[l];     // sum of arr[l..r]
```

For example, `arr = [2, 4, 1, 3]` gives `prefix = [0, 2, 6, 7, 10]`, and the sum of `arr[1..2]` is `7 - 2 = 5`. A smaller form of the same idea is a running total, which is the sum up to the current step.

---

### 10. Pattern 8: recursion

In recursion, a function calls itself with a smaller input. You need two things. The first is a base case, which tells when to stop, and if you forget it, you get `StackOverflowError`. The second is the recursive case, where you make the problem smaller and call the function again. Every call takes space on the stack, so the space is O(depth). A recursive fibonacci makes the same values again and again, so it is O(2ⁿ). You can fix it with memoization, which means you save each result in an array or a map, or you can use a simple loop to get O(n). In an interview, explain the recursion idea first, and then give the loop version, because it is safer. You can say, "Recursion needs a base case to stop. Every call uses stack space, so the space is O(depth)."

```java
static long factorial(int n) {
    if (n <= 1) {
        return 1;                    // base case
    }
    return n * factorial(n - 1);     // recursive case
}
```

---

### 11. Some famous tricks

A few problems have a well-known trick, and it is good to remember them. For the maximum subarray sum, use Kadane. Do `current = max(num, current + num)` and `best = max(best, current)`. If the old sum is hurting you, start a new sum from here. For a missing number from 1 to n, take `n × (n + 1) / 2` and subtract the sum of the array. To rotate an array by k, reverse the whole array, then reverse the first k items, then reverse the rest. For the digits of a number, `n % 10` gives the last digit and `n / 10` removes it. For a prime check, divide only up to `√n`, like `i * i <= n`. To swap without a temp, do `a = a + b; b = a - b; a = a - b;`. To merge two sorted arrays, keep one pointer on each, and always take the smaller one. To reverse a linked list, use three pointers, `prev`, `curr` and `next`, and turn the `next` of every node around.

---

### 12. Java 8 streams: patterns for the coding round

Stream questions usually come on a list of `Employee(name, dept, salary)`. The next code block shows the collectors to remember. I left out `Collectors.` and `Comparator.` to keep it short.

```java
groupingBy(Employee::getDept, counting())                           // group and count
groupingBy(Employee::getDept, averagingDouble(Employee::getSalary)) // group and average
groupingBy(..., maxBy(comparingDouble(Employee::getSalary)))        // max in group, gives Optional
collectingAndThen(maxBy(...), Optional::get)                        // remove the Optional
partitioningBy(n -> n % 2 == 0)                                     // split in two, Map<Boolean, List<...>>
map(Employee::getName).collect(joining(", "))                       // join strings
groupingBy(Function.identity(), counting())                         // count every item
toMap(keyFn, valueFn, (a, b) -> a, LinkedHashMap::new)              // map that keeps order
sorted(comparingDouble(Employee::getSalary).reversed().thenComparing(Employee::getName)) // two-level sort
distinct().sorted(...).skip(n - 1).findFirst()                      // nth item
```

Keep a few points in mind. By default, `groupingBy` gives a `HashMap`, so the order is random. If you need an order, write `groupingBy(key, LinkedHashMap::new, counting())` or use `TreeMap::new`. In `toMap`, if the same key comes two times, you get `IllegalStateException`, so give the third argument, which is the merge function. `counting()` gives a `Long`, not an `Integer`. A stream can be used only one time, so make a new stream if you need it again. And with `comparing(e -> e.getSalary()).reversed()`, the compiler cannot find the type of the lambda and gives an error, so write the method reference, `Employee::getSalary`.

---

### 13. Multithreading classic: odd-even with two threads

Here you have two threads, one shared lock object and one shared counter. The thread whose turn it is, for example the odd thread when the counter is odd, prints the number, increases the counter and calls `notify()`. The other thread calls `wait()`. The `wait()` method releases the lock and waits, and `notify()` wakes one waiting thread. Always call `wait()` inside a `while` loop and not an `if`, because a thread can wake up for no reason, which is called a spurious wakeup, and then it must check the condition again. Both `wait()` and `notify()` work only inside `synchronized`, or you get `IllegalMonitorStateException`. With two threads, `notify()` is enough, but with more threads you should use `notifyAll()`.

---

### 14. Common mistakes

The first mistake is overflow. For a big sum or a factorial, use `long`, but only up to 20! fits in a `long`, and after that you need `BigInteger`. The second is off-by-one, where you are not sure about `<` or `<=`, so dry run a small example. Third, always think about the edge cases, like null, an empty string or array, one element, all the same values, and negative numbers. Fourth, compare strings with `equals()` and not `==`. Fifth, if you remove from a collection inside a loop, you get `ConcurrentModificationException`, so use `removeIf()` or `Iterator.remove()`. Sixth, in char maths, `c - 'a'` gives an index from 0 to 25, and `(char) c` turns an int back into a char. And for money, do not use `double`, use `BigDecimal`.

---

### Quick revision

- Steps: clarify, example, brute force, optimise, code, dry run, complexity. Talk while you code.
- "How many times" or "seen before" → HashMap or HashSet.
- Both ends, or a sorted array → two pointers.
- Continuous substring or subarray → sliding window.
- Brackets and LIFO → stack (`ArrayDeque`).
- Search in sorted data → binary search, O(log n).
- Range sum → prefix sum.
- Recursion = base case + smaller call. Use a loop or memo for fibonacci.
- String joining in a loop → `StringBuilder`.
- Max subarray → Kadane.
- Streams: `groupingBy`, `counting`, `partitioningBy`, `joining`, `toMap` + `LinkedHashMap`.
- `wait()` always in a while loop, inside synchronized.

---

## Part 2: Problems & Solutions

> ⭐ = asked most often. Learn these first.

Most solutions are `static` methods, so you can call them directly from `main`. Imports: `java.util.*`, `java.util.function.*`, `java.util.stream.*`.

### Strings

**⭐ P1. Reverse a string without using reverse()**
Approach: Turn the string into a char array, put one pointer at the start and one at the end, and swap them until they meet in the middle. `"java"` → `"avaj"`.
```java
static String reverse(String s) {
    char[] chars = s.toCharArray();
    int left = 0, right = chars.length - 1;
    while (left < right) {
        char temp = chars[left];
        chars[left] = chars[right];
        chars[right] = temp;
        left++;
        right--;
    }
    return new String(chars);
}
```
Time: O(n), Space: O(n) (char array)
**Explain:** I use two pointers, one at the start and one at the end of the char array. I swap them and move both towards the middle until they meet.

**⭐ P2. Check if a string is a palindrome**
Approach: Use two pointers and compare one character from each side, ignoring case, and return false at the first mismatch. `"Madam"` → true.
```java
static boolean isPalindrome(String s) {
    int left = 0, right = s.length() - 1;
    while (left < right) {
        if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}
```
Time: O(n), Space: O(1)
**Explain:** I use two pointers from both ends and compare the characters, ignoring case. If any pair does not match, it is not a palindrome.

**⭐ P3. Check if two strings are anagrams**
Approach: Return false if the lengths differ, then use an `int[26]` and add 1 for each letter of the first string and subtract 1 for each letter of the second, and if all counts are 0 it is an anagram. (This assumes only lowercase letters. Sorting both strings and comparing also works, in O(n log n).) `"listen"`, `"silent"` → true.
```java
static boolean isAnagram(String a, String b) {
    if (a.length() != b.length()) {
        return false;
    }
    int[] count = new int[26];
    for (int i = 0; i < a.length(); i++) {
        count[a.charAt(i) - 'a']++;
        count[b.charAt(i) - 'a']--;
    }
    for (int c : count) {
        if (c != 0) {
            return false;
        }
    }
    return true;
}
```
Time: O(n), Space: O(1) (the array is always size 26)
**Explain:** First I check the lengths. Then I use a count array of 26 letters. I add one for each letter of the first word and subtract one for the second word. If all counts are zero, they are anagrams.

**⭐ P4. Count the frequency of each character**
Approach: Count each character with `merge` in a `LinkedHashMap`, which also keeps the order, or use `groupingBy` + `counting()` in streams. `"banana"` → `{b=1, a=3, n=2}`.
```java
static Map<Character, Integer> charFrequency(String s) {
    Map<Character, Integer> freq = new LinkedHashMap<>();
    for (char c : s.toCharArray()) {
        freq.merge(c, 1, Integer::sum);
    }
    return freq;
}

static Map<Character, Long> charFrequencyStream(String s) {
    return s.chars()
            .mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
}
```
Time: O(n), Space: O(k) (k = different characters)
**Explain:** I go through the string and count each character in a map. I use a LinkedHashMap, so the order of the characters is kept.

**⭐ P5. Find the first non-repeated character**
Approach: Count every character in a first loop, then read the string again in a second loop and return the first character with count 1. In streams, count in a `LinkedHashMap` and take the first entry with value 1. `"swiss"` → `'w'`.
```java
static Character firstNonRepeated(String s) {
    Map<Character, Integer> freq = new HashMap<>();
    for (char c : s.toCharArray()) {
        freq.merge(c, 1, Integer::sum);
    }
    for (char c : s.toCharArray()) {
        if (freq.get(c) == 1) {
            return c;
        }
    }
    return null;
}

static Optional<Character> firstNonRepeatedStream(String s) {
    return s.chars()
            .mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()))
            .entrySet().stream()
            .filter(e -> e.getValue() == 1)
            .map(Map.Entry::getKey)
            .findFirst();
}
```
Time: O(n), Space: O(k)
**Explain:** I count each character in the first loop. In the second loop, I go through the string again and return the first character with count 1.

**⭐ P6. Remove duplicate characters from a string**
Approach: Add each character to a `StringBuilder` only when `HashSet.add()` returns true, which means the character is new, and the order stays the same. In streams, use `distinct()`. `"programming"` → `"progamin"`.
```java
static String removeDuplicateChars(String s) {
    Set<Character> seen = new HashSet<>();
    StringBuilder sb = new StringBuilder();
    for (char c : s.toCharArray()) {
        if (seen.add(c)) {
            sb.append(c);
        }
    }
    return sb.toString();
}

static String removeDuplicateCharsStream(String s) {
    return s.chars()
            .distinct()
            .mapToObj(c -> String.valueOf((char) c))
            .collect(Collectors.joining());
}
```
Time: O(n), Space: O(n)
**Explain:** I keep a HashSet of the characters I have seen. If add returns true, it is a new character, so I append it to the StringBuilder.

**P7. Count vowels and consonants**
Approach: Lowercase each character and look only at letters, and if `"aeiou".indexOf(c) >= 0` it is a vowel, otherwise it is a consonant. `"Hello World"` → 3 vowels, 7 consonants.
```java
static int[] countVowelsAndConsonants(String s) {
    int vowels = 0, consonants = 0;
    for (int i = 0; i < s.length(); i++) {
        char c = Character.toLowerCase(s.charAt(i));
        if (c >= 'a' && c <= 'z') {
            if ("aeiou".indexOf(c) >= 0) {
                vowels++;
            } else {
                consonants++;
            }
        }
    }
    return new int[]{vowels, consonants};
}
```
Time: O(n), Space: O(1)
**Explain:** I check each letter in lowercase. If it is in the string "aeiou", it is a vowel. Otherwise it is a consonant. I ignore spaces and digits.

**⭐ P8. Reverse the words in a sentence**
Approach: Use `trim()` and `split("\\s+")` to get the words (this also handles extra spaces), then add them to a `StringBuilder` in reverse order. `"Java is fun"` → `"fun is Java"`.
```java
static String reverseWords(String sentence) {
    String[] words = sentence.trim().split("\\s+");
    StringBuilder sb = new StringBuilder();
    for (int i = words.length - 1; i >= 0; i--) {
        sb.append(words[i]);
        if (i > 0) {
            sb.append(' ');
        }
    }
    return sb.toString();
}
```
Time: O(n), Space: O(n)
**Explain:** I trim the sentence and split it into words. Then I add the words to a StringBuilder from the last word to the first.

**⭐ P9. Valid parentheses**
Approach: Use a stack, push the matching closing bracket when an opening bracket comes, and when a closing bracket comes it must equal the top of the stack, and at the end the stack must be empty. `"{[()]}"` → true, `"(]"` → false.
```java
static boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(') {
            stack.push(')');
        } else if (c == '{') {
            stack.push('}');
        } else if (c == '[') {
            stack.push(']');
        } else if (stack.isEmpty() || stack.pop() != c) {
            return false;
        }
    }
    return stack.isEmpty();
}
```
Time: O(n), Space: O(n)
**Explain:** I use a stack. For every opening bracket, I push the matching closing bracket. For a closing bracket, I pop and compare. At the end, the stack must be empty.

**⭐ P10. Longest substring without repeating characters**
Approach: Use a sliding window and keep the last index of each character in a map, and when a repeated character is inside the window, move `left` one step after its old position, and update the best length with `right - left + 1` at every step. `"abcabcbb"` → 3 (`"abc"`).
```java
static int longestUniqueSubstring(String s) {
    Map<Character, Integer> lastIndex = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        char c = s.charAt(right);
        if (lastIndex.containsKey(c) && lastIndex.get(c) >= left) {
            left = lastIndex.get(c) + 1;
        }
        lastIndex.put(c, right);
        best = Math.max(best, right - left + 1);
    }
    return best;
}
```
Time: O(n), Space: O(k)
**Explain:** I use a sliding window and a map of the last index of each character. When a character repeats inside the window, I move the left side after its old position. I keep the best window size.

**⭐ P11. String compression (aabcc → a2b1c2)**
Approach: Count while the same character keeps coming, then add the character and its count to a `StringBuilder` and move to the next character. `"aabcc"` → `"a2b1c2"`.
```java
static String compress(String s) {
    StringBuilder sb = new StringBuilder();
    int i = 0;
    while (i < s.length()) {
        char c = s.charAt(i);
        int count = 0;
        while (i < s.length() && s.charAt(i) == c) {
            i++;
            count++;
        }
        sb.append(c).append(count);
    }
    return sb.toString();
}
```
Time: O(n), Space: O(n)
**Explain:** I count how many times the same character comes in a row. Then I append the character and its count, and move to the next character.

### Arrays

**⭐ P12. Two sum (return the indexes)**
Approach: Keep number → index in a HashMap and, for each number, check if `target - num` was already seen, because the brute force with two loops is O(n²). `[2, 7, 11, 15]`, target 9 → `[0, 1]`.
```java
static int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        if (seen.containsKey(need)) {
            return new int[]{seen.get(need), i};
        }
        seen.put(nums[i], i);
    }
    return new int[0];
}
```
Time: O(n), Space: O(n)
**Explain:** I use a HashMap to store the numbers I have seen with their index. For each number, I check if target minus the number is already in the map. This is O(n) instead of O(n squared).

**⭐ P13. Find the largest and second largest number**
Approach: Use one loop and two variables, and when a new biggest number comes, the old `first` becomes `second`. If all numbers are the same, `second` stays `MIN_VALUE`, which means there is no second largest. `[12, 35, 1, 10, 34, 1]` → 35, 34.
```java
static int[] largestAndSecond(int[] arr) {
    int first = Integer.MIN_VALUE, second = Integer.MIN_VALUE;
    for (int num : arr) {
        if (num > first) {
            second = first;
            first = num;
        } else if (num > second && num != first) {
            second = num;
        }
    }
    return new int[]{first, second};
}
```
Time: O(n), Space: O(1)
**Explain:** I keep two variables, first and second. When I find a bigger number, the old first becomes second. I do it in one loop.

**⭐ P14. Find the missing number from 1 to n**
Approach: The sum from 1 to n is `n * (n + 1) / 2`, so subtract the sum of the array and what is left is the missing number. Use `long` to avoid overflow. `[1, 2, 4, 5]`, n = 5 → 3.
```java
static int missingNumber(int[] arr, int n) {
    long expected = (long) n * (n + 1) / 2;
    long actual = 0;
    for (int num : arr) {
        actual += num;
    }
    return (int) (expected - actual);
}
```
Time: O(n), Space: O(1)
**Explain:** The sum of 1 to n is n times n plus 1, divided by 2. I subtract the sum of the array from it, and the answer is the missing number.

**⭐ P15. Find duplicate elements in an array**
Approach: When `HashSet.add()` returns false, the number was already seen, so keep the duplicates in a separate set so each duplicate comes only once. `[4, 3, 2, 7, 8, 2, 3, 1, 3]` → `[2, 3]`.
```java
static Set<Integer> findDuplicates(int[] arr) {
    Set<Integer> seen = new HashSet<>();
    Set<Integer> duplicates = new LinkedHashSet<>();
    for (int num : arr) {
        if (!seen.add(num)) {
            duplicates.add(num);
        }
    }
    return duplicates;
}
```
Time: O(n), Space: O(n)
**Explain:** I keep a set of the numbers I have seen. If add returns false, the number is a duplicate, so I put it in a second set.

**⭐ P16. Move all zeros to the end**
Approach: Keep a `write` pointer, write each non-zero number at the `write` position and move it forward, then fill the rest with 0, and the order stays the same. `[0, 1, 0, 3, 12]` → `[1, 3, 12, 0, 0]`.
```java
static void moveZeros(int[] arr) {
    int write = 0;
    for (int num : arr) {
        if (num != 0) {
            arr[write++] = num;
        }
    }
    while (write < arr.length) {
        arr[write++] = 0;
    }
}
```
Time: O(n), Space: O(1)
**Explain:** I use a write pointer. I copy every non-zero number to the write position and move it forward. At the end, I fill the rest with zeros.

**P17. Reverse an array in place**
Approach: Use two pointers and swap the start and the end items while moving to the middle. `[1, 2, 3, 4]` → `[4, 3, 2, 1]`.
```java
static void reverseArray(int[] arr) {
    int left = 0, right = arr.length - 1;
    while (left < right) {
        int temp = arr[left];
        arr[left] = arr[right];
        arr[right] = temp;
        left++;
        right--;
    }
}
```
Time: O(n), Space: O(1)
**Explain:** I use two pointers, one at each end. I swap the two numbers and move both towards the middle.

**⭐ P18. Rotate an array to the right by k**
Approach: Do `k = k % n` because k can be big, then reverse the whole array, then reverse the first k items, then reverse the rest. `[1, 2, 3, 4, 5, 6, 7]`, k = 3 → `[5, 6, 7, 1, 2, 3, 4]`.
```java
static void rotate(int[] arr, int k) {
    int n = arr.length;
    if (n == 0) {
        return;
    }
    k = k % n;
    reverseRange(arr, 0, n - 1);
    reverseRange(arr, 0, k - 1);
    reverseRange(arr, k, n - 1);
}

static void reverseRange(int[] arr, int start, int end) {
    while (start < end) {
        int temp = arr[start];
        arr[start] = arr[end];
        arr[end] = temp;
        start++;
        end--;
    }
}
```
Time: O(n), Space: O(1)
**Explain:** First I do k modulo n. Then I reverse the whole array, then the first k elements, and then the rest. This gives the rotation in place.

**P19. Merge two sorted arrays**
Approach: Keep one pointer on each array, put the smaller item in the result and move its pointer, and when one array ends, copy the rest of the other. `[1, 3, 5]` + `[2, 4, 6, 8]` → `[1, 2, 3, 4, 5, 6, 8]`.
```java
static int[] mergeSorted(int[] a, int[] b) {
    int[] result = new int[a.length + b.length];
    int i = 0, j = 0, k = 0;
    while (i < a.length && j < b.length) {
        if (a[i] <= b[j]) {
            result[k++] = a[i++];
        } else {
            result[k++] = b[j++];
        }
    }
    while (i < a.length) {
        result[k++] = a[i++];
    }
    while (j < b.length) {
        result[k++] = b[j++];
    }
    return result;
}
```
Time: O(n + m), Space: O(n + m)
**Explain:** I keep one pointer in each array and always take the smaller number. When one array is finished, I copy the rest of the other array.

**⭐ P20. Maximum subarray sum (Kadane's algorithm)**
Approach: For each number, decide whether to carry the old sum or to start fresh from here with `max(num, current + num)`, and keep updating `best`, which also works when all numbers are negative. `[-2, 1, -3, 4, -1, 2, 1, -5, 4]` → 6 (`[4, -1, 2, 1]`).
```java
static int maxSubarraySum(int[] arr) {
    int current = arr[0], best = arr[0];
    for (int i = 1; i < arr.length; i++) {
        current = Math.max(arr[i], current + arr[i]);
        best = Math.max(best, current);
    }
    return best;
}
```
Time: O(n), Space: O(1)
**Explain:** At each number, I decide to either continue the old sum or start a new sum from this number. I keep the best sum seen so far. This is Kadane's algorithm.

**⭐ P21. Binary search**
Approach: In a sorted array, look at `mid` and go to the right half if the target is bigger or to the left half if it is smaller, and return -1 if it is not found. `[1, 3, 5, 7, 9]`, 7 → 3.
```java
static int binarySearch(int[] arr, int target) {
    int low = 0, high = arr.length - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) {
            return mid;
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return -1;
}
```
Time: O(log n), Space: O(1)
**Explain:** I look at the middle element. If the target is bigger, I search the right half, and if it is smaller, I search the left half. Each step cuts the array in half, so it is O(log n).

**P22. Remove duplicates from a sorted array (in place)**
Approach: Use slow-fast pointers, where `fast` reads every element, and when a new value comes, move `slow` forward and write it there, and the new length is `slow + 1`. `[1, 1, 2, 2, 3]` → 3, and the array starts with `[1, 2, 3]`.
```java
static int removeDuplicatesSorted(int[] arr) {
    if (arr.length == 0) {
        return 0;
    }
    int slow = 0;
    for (int fast = 1; fast < arr.length; fast++) {
        if (arr[fast] != arr[slow]) {
            slow++;
            arr[slow] = arr[fast];
        }
    }
    return slow + 1;
}
```
Time: O(n), Space: O(1)
**Explain:** I use a slow and a fast pointer. When the fast pointer finds a new value, I move slow forward and write the value there. The new length is slow plus one.

### Numbers

**⭐ P23. Fibonacci series**
Approach: Use two variables `a = 0` and `b = 1`, add `a` to the list at each step and move on with `next = a + b`. The recursive version is shorter but O(2ⁿ), because it makes the same values again and again. n = 10 → `0 1 1 2 3 5 8 13 21 34`.
```java
static List<Long> fibonacci(int n) {
    List<Long> series = new ArrayList<>();
    long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        series.add(a);
        long next = a + b;
        a = b;
        b = next;
    }
    return series;
}

static long fib(int n) {
    if (n <= 1) {
        return n;
    }
    return fib(n - 1) + fib(n - 2);
}
```
Time: O(n), Space: O(n) (loop version). Recursive: Time O(2ⁿ), Space O(n) (stack)
**Explain:** I keep two numbers, a and b. In each step I add a to the list and move forward by setting next to a plus b. The recursive version is slow because it repeats the same work.

**P24. Factorial**
Approach: Multiply from 2 to n using a `long`, but even `long` holds only up to 20!, and after that you need `BigInteger`. The recursive version is in Part 1. 5 → 120.
```java
static long factorial(int n) {
    long result = 1;
    for (int i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}
```
Time: O(n), Space: O(1)
**Explain:** I start with 1 and multiply by every number from 2 to n. I use long, because the result grows very fast.

**⭐ P25. Check if a number is prime**
Approach: Numbers below 2 are not prime, so divide from 2 up to `√n` (`i * i <= n`), and if any number divides it, it is not prime. 29 → true, 21 → false.
```java
static boolean isPrime(int n) {
    if (n < 2) {
        return false;
    }
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) {
            return false;
        }
    }
    return true;
}
```
Time: O(√n), Space: O(1)
**Explain:** A number below 2 is not prime. For others, I try to divide by every number up to the square root. If any number divides it, it is not prime.

**P26. Swap two numbers without a third variable**
Approach: With a sum, do `a = a + b`, then `b = a - b` (this is the old a), then `a = a - b` (this is the old b). You cannot swap two `int` with a method in Java because of pass by value, so write it directly. Even if it overflows, Java gives the right result, because int maths wraps around.
```java
int a = 5, b = 10;
a = a + b;      // a = 15
b = a - b;      // b = 5
a = a - b;      // a = 10
System.out.println(a + " " + b);
```
XOR also works: `a = a ^ b; b = a ^ b; a = a ^ b;`
Time: O(1), Space: O(1)
**Explain:** I add both numbers and store the sum in a. Then b becomes sum minus b, which is the old a. Then a becomes sum minus b, which is the old b.

**⭐ P27. Reverse a number**
Approach: Take the last digit with `n % 10`, do `reversed * 10 + digit`, then remove the last digit with `n / 10`. This works for negative numbers too, and for a very big number it can overflow, so use `long`. To check a palindrome number, use `reverseNumber(n) == n`. 12345 → 54321.
```java
static int reverseNumber(int n) {
    int reversed = 0;
    while (n != 0) {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }
    return reversed;
}
```
Time: O(d) (d = digits), Space: O(1)
**Explain:** I take the last digit with modulo 10 and add it to the reversed number after multiplying that number by 10. Then I remove the last digit with division by 10.

**P28. Armstrong number**
Approach: Count the digits, add the power of each digit (to the number of digits), and if the sum equals the number, it is an Armstrong number. 153 = 1³ + 5³ + 3³ → true.
```java
static boolean isArmstrong(int n) {
    int digits = String.valueOf(n).length();
    int sum = 0, temp = n;
    while (temp > 0) {
        int digit = temp % 10;
        sum += (int) Math.pow(digit, digits);
        temp /= 10;
    }
    return sum == n;
}
```
Time: O(d), Space: O(1)
**Explain:** I count the digits and raise each digit to that power. If the sum of these powers is equal to the number, it is an Armstrong number.

### Java 8 Streams (Employee list)

All the stream problems use this class and list. From Java 16, `record Employee(String name, String dept, double salary)` also works, and then you write `Employee::dept` instead of the getter.
```java
class Employee {
    private final String name;
    private final String dept;
    private final double salary;

    Employee(String name, String dept, double salary) {
        this.name = name;
        this.dept = dept;
        this.salary = salary;
    }

    public String getName() { return name; }
    public String getDept() { return dept; }
    public double getSalary() { return salary; }

    @Override
    public String toString() { return name; }
}

List<Employee> employees = List.of(
        new Employee("Amit", "IT", 90000),
        new Employee("Neha", "HR", 60000),
        new Employee("Ravi", "IT", 70000),
        new Employee("Priya", "HR", 75000),
        new Employee("Karan", "Sales", 60000));
```

**⭐ P29. Count employees in each department**
Approach: Use `groupingBy(dept, counting())`. Result: IT=2, HR=2, Sales=1.
```java
static Map<String, Long> countByDept(List<Employee> employees) {
    return employees.stream()
            .collect(Collectors.groupingBy(Employee::getDept, Collectors.counting()));
}
```
Time: O(n), Space: O(d) (d = departments)
**Explain:** I group the employees by department and count each group. The result is a map of department to count.

**⭐ P30. Average salary in each department**
Approach: Use `groupingBy(dept, averagingDouble(salary))`. Result: IT=80000.0, HR=67500.0, Sales=60000.0.
```java
static Map<String, Double> avgSalaryByDept(List<Employee> employees) {
    return employees.stream()
            .collect(Collectors.groupingBy(Employee::getDept,
                    Collectors.averagingDouble(Employee::getSalary)));
}
```
Time: O(n), Space: O(d)
**Explain:** I group the employees by department and use averagingDouble on the salary. So I get the average salary for each department.

**⭐ P31. Highest paid employee in each department**
Approach: Use `groupingBy` + `maxBy`, and because `maxBy` gives an `Optional`, use `collectingAndThen(..., Optional::get)` to get the Employee directly. Result: IT=Amit, HR=Priya, Sales=Karan.
```java
static Map<String, Employee> highestPaidByDept(List<Employee> employees) {
    return employees.stream()
            .collect(Collectors.groupingBy(Employee::getDept,
                    Collectors.collectingAndThen(
                            Collectors.maxBy(Comparator.comparingDouble(Employee::getSalary)),
                            Optional::get)));
}
```
Time: O(n), Space: O(d)
**Explain:** I group by department and use maxBy on the salary. maxBy gives an Optional, so I use collectingAndThen to get the employee directly.

**⭐ P32. Sort employees by salary (high to low), then by name**
Approach: Use `comparingDouble(salary).reversed()` and then `thenComparing(name)`, so Karan comes before Neha because both have 60000. Result: Amit, Priya, Ravi, Karan, Neha.
```java
static List<Employee> sortBySalaryThenName(List<Employee> employees) {
    return employees.stream()
            .sorted(Comparator.comparingDouble(Employee::getSalary).reversed()
                    .thenComparing(Employee::getName))
            .collect(Collectors.toList());
}
```
Time: O(n log n), Space: O(n)
**Explain:** I sort by salary in reverse order. When two salaries are the same, I use thenComparing to sort by name.

**⭐ P33. Find the Nth highest salary**
Approach: Take the salaries, use `distinct()` so the same salary is not counted twice, sort in reverse, then `skip(n - 1)` and `findFirst()`. n = 2 → 75000.0.
```java
static Optional<Double> nthHighestSalary(List<Employee> employees, int n) {
    return employees.stream()
            .map(Employee::getSalary)
            .distinct()
            .sorted(Comparator.reverseOrder())
            .skip(n - 1)
            .findFirst();
}
```
Time: O(n log n), Space: O(n)
**Explain:** I take the salaries, remove the duplicates, and sort them from high to low. Then I skip n minus 1 salaries and take the first one.

**P34. Partition numbers into even and odd**
Approach: Use `partitioningBy(n -> n % 2 == 0)`, where the `true` key holds the even numbers and `false` holds the odd ones. `[1, 2, 3, 4, 5, 6]` → `{false=[1, 3, 5], true=[2, 4, 6]}`.
```java
static Map<Boolean, List<Integer>> partitionEvenOdd(List<Integer> numbers) {
    return numbers.stream()
            .collect(Collectors.partitioningBy(n -> n % 2 == 0));
}
```
Time: O(n), Space: O(n)
**Explain:** I use partitioningBy with a condition for even numbers. It gives a map with two lists, true for even and false for odd.

**⭐ P35. Count the frequency of each word**
Approach: Lowercase the text, use `split("\\s+")`, then `groupingBy(Function.identity(), LinkedHashMap::new, counting())` so the order stays the same. `"Java is fun and java is easy"` → `{java=2, is=2, fun=1, and=1, easy=1}`.
```java
static Map<String, Long> wordFrequency(String text) {
    return Arrays.stream(text.toLowerCase().split("\\s+"))
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
}
```
Time: O(n), Space: O(w) (w = different words)
**Explain:** I convert the text to lowercase and split it into words. Then I group the words and count each group in a LinkedHashMap.

**⭐ P36. Sort a map by its values (high to low)**
Approach: Use `entrySet().stream()`, sort with `comparingByValue(Comparator.reverseOrder())`, and collect with `toMap(..., LinkedHashMap::new)`, because a normal `HashMap` would lose the sorted order. `{a=3, b=1, c=2}` → `{a=3, c=2, b=1}`.
```java
static Map<String, Integer> sortByValueDesc(Map<String, Integer> map) {
    return map.entrySet().stream()
            .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))
            .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue,
                    (a, b) -> a, LinkedHashMap::new));
}
```
Time: O(n log n), Space: O(n)
**Explain:** I stream the entries of the map and sort them by value in reverse order. Then I collect them into a LinkedHashMap, so the sorted order stays.

**P37. Join all employee names with a comma**
Approach: Use `map(getName)` and then `joining(", ")`, and if you also want brackets, use `joining(", ", "[", "]")`. Result: `"Amit, Neha, Ravi, Priya, Karan"`.
```java
static String joinNames(List<Employee> employees) {
    return employees.stream()
            .map(Employee::getName)
            .collect(Collectors.joining(", "));
}
```
Time: O(n), Space: O(n)
**Explain:** I take the name of each employee and join them with the joining collector. The separator is a comma and a space.

### Linked list and multithreading

**⭐ P38. Reverse a linked list**
Approach: Use three pointers `prev`, `curr` and `next`, turn the `next` of every node back to the previous node, then move forward, and at the end `prev` is the new head. `1 → 2 → 3` → `3 → 2 → 1`.
```java
class Node {
    int val;
    Node next;

    Node(int val) {
        this.val = val;
    }
}

static Node reverseList(Node head) {
    Node prev = null;
    Node curr = head;
    while (curr != null) {
        Node next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}
```
Time: O(n), Space: O(1)
**Explain:** I use three pointers, prev, curr and next. For each node, I make its next point to the previous node, and then I move forward. At the end, prev is the new head.

**⭐ P39. Print odd and even numbers alternately with two threads**
Approach: Use one shared object as the lock and one counter, and the thread whose turn it is (the odd thread when the counter is odd) prints, increases the counter and calls `notify()`, while the other thread calls `wait()` in a `while` loop. Output: `Odd: 1`, `Even: 2`, ... `Even: 10`.
```java
class OddEvenPrinter {
    private final int max;
    private int current = 1;

    OddEvenPrinter(int max) {
        this.max = max;
    }

    synchronized void print(int remainder) {
        while (current <= max) {
            if (current % 2 == remainder) {
                System.out.println(Thread.currentThread().getName() + ": " + current);
                current++;
                notify();
            } else {
                try {
                    wait();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
        }
    }

    public static void main(String[] args) {
        OddEvenPrinter printer = new OddEvenPrinter(10);
        new Thread(() -> printer.print(1), "Odd").start();
        new Thread(() -> printer.print(0), "Even").start();
    }
}
```
Time: O(n), Space: O(1)
**Explain:** Two threads share one object and one lock. A thread prints only when it is its turn. Otherwise it waits, and after printing it calls notify to wake the other thread.

---

## Part 3: More Problems & Solutions

> All of these compile on Java 8 (where a different version is needed, it is written there). I used `Arrays.asList` and not `List.of`, because `List.of` came in Java 9. Imports: `java.util.*`, `java.util.function.*`, `java.util.stream.*`, `java.util.concurrent.*`.

### A. Java 8 Streams (more)

This class is used in P47, P48 and P49. It also has an `id`, because we need to make an `id → name` map. The collectors are written in full (with `Collectors.`) so you remember where they come from.
```java
class Emp {
    private final int id;
    private final String name;
    private final String dept;
    private final double salary;

    Emp(int id, String name, String dept, double salary) {
        this.id = id;
        this.name = name;
        this.dept = dept;
        this.salary = salary;
    }

    public int getId() { return id; }
    public String getName() { return name; }
    public String getDept() { return dept; }
    public double getSalary() { return salary; }
}

List<Emp> emps = Arrays.asList(
        new Emp(1, "Amit", "IT", 90000),
        new Emp(2, "Neha", "HR", 60000),
        new Emp(3, "Ravi", "IT", 70000),
        new Emp(4, "Priya", "HR", 75000),
        new Emp(5, "Karan", "Sales", 60000));
```

**⭐ P40. Count occurrences of each element in a list**
Approach: Use `groupingBy(Function.identity(), LinkedHashMap::new, counting())`, and the `LinkedHashMap` keeps the order. `["a", "b", "a", "c", "a"]` → `{a=3, b=1, c=1}`.
```java
static Map<String, Long> countOccurrences(List<String> items) {
    return items.stream()
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
}
```
Time: O(n), Space: O(k) (k = different elements)
**Explain:** I group the elements by themselves and count each group. I use a LinkedHashMap so the order of first appearance is kept.

**⭐ P41. Find duplicate elements using groupingBy**
Approach: First count every element, then keep only the entries with a count bigger than 1 and take their keys. `["a", "b", "a", "c", "b"]` → `[a, b]`.
```java
static List<String> findDuplicatesStream(List<String> items) {
    return items.stream()
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()))
            .entrySet().stream()
            .filter(e -> e.getValue() > 1)
            .map(Map.Entry::getKey)
            .collect(Collectors.toList());
}
```
Time: O(n), Space: O(k)
**Explain:** First I count how many times each element appears. Then I keep only the elements whose count is more than one.

**⭐ P42. Sum of squares of even numbers**
Approach: Take the even numbers with `filter`, square them with `mapToInt`, and add them with `sum()`. `[1, 2, 3, 4, 5, 6]` → 4 + 16 + 36 = 56.
```java
static int sumOfSquaresOfEvens(List<Integer> numbers) {
    return numbers.stream()
            .filter(n -> n % 2 == 0)
            .mapToInt(n -> n * n)
            .sum();
}
```
Time: O(n), Space: O(1)
**Explain:** I keep only the even numbers and square each one. Then I add them all up with sum.

**P43. Find the longest string in a list**
Approach: Use `max(Comparator.comparingInt(String::length))`, which gives an `Optional` because the list can be empty. `["java", "spring", "sql"]` → `"spring"`.
```java
static Optional<String> longestString(List<String> words) {
    return words.stream()
            .max(Comparator.comparingInt(String::length));
}
```
Time: O(n), Space: O(1)
**Explain:** I compare the strings by their length and take the maximum. The result is an Optional because the list can be empty.

**⭐ P44. Flatten a list of lists (flatMap)**
Approach: `flatMap(List::stream)` turns each inner list into a stream and joins them into one stream. `[[1, 2], [3], [4, 5]]` → `[1, 2, 3, 4, 5]`.
```java
static List<Integer> flatten(List<List<Integer>> lists) {
    return lists.stream()
            .flatMap(List::stream)
            .collect(Collectors.toList());
}
```
Time: O(n) (n = total elements), Space: O(n)
**Explain:** flatMap turns each inner list into a stream and joins all of them into one stream. So I get one simple list at the end.

**⭐ P45. Remove duplicates from a list, keeping the order**
Approach: `distinct()` keeps the first time an element comes and keeps the order. `[3, 1, 3, 2, 1]` → `[3, 1, 2]`.
```java
static List<Integer> removeDuplicatesKeepOrder(List<Integer> numbers) {
    return numbers.stream()
            .distinct()
            .collect(Collectors.toList());
}
```
Time: O(n), Space: O(n)
**Explain:** distinct keeps only the first time each element appears. The order of the list stays the same.

**P46. Strings starting with a given letter, in uppercase**
Approach: Match the first letter with `filter`, ignoring case, and then use `map(String::toUpperCase)`. `["apple", "Banana", "avocado"]`, letter `'a'` → `[APPLE, AVOCADO]`.
```java
static List<String> startingWithToUpper(List<String> words, char letter) {
    return words.stream()
            .filter(w -> !w.isEmpty()
                    && Character.toLowerCase(w.charAt(0)) == Character.toLowerCase(letter))
            .map(String::toUpperCase)
            .collect(Collectors.toList());
}
```
Time: O(n), Space: O(n)
**Explain:** I keep the words whose first letter matches, ignoring case. Then I change each of them to uppercase.

**⭐ P47. Group employees by department and collect only names**
Approach: Use `groupingBy(dept, mapping(name, toList()))`, where `mapping` changes the values inside each group. Result: IT=[Amit, Ravi], HR=[Neha, Priya], Sales=[Karan].
```java
static Map<String, List<String>> namesByDept(List<Emp> emps) {
    return emps.stream()
            .collect(Collectors.groupingBy(Emp::getDept,
                    Collectors.mapping(Emp::getName, Collectors.toList())));
}
```
Time: O(n), Space: O(n)
**Explain:** I group the employees by department. Inside each group, mapping changes every employee to just the name.

**⭐ P48. Employees with salary above the average**
Approach: First find the average with `mapToDouble(...).average()`, then use `filter` to keep those with a bigger salary. The average is 71000, so the answer is Amit and Priya.
```java
static List<String> aboveAverageSalary(List<Emp> emps) {
    double average = emps.stream()
            .mapToDouble(Emp::getSalary)
            .average()
            .orElse(0);
    return emps.stream()
            .filter(e -> e.getSalary() > average)
            .map(Emp::getName)
            .collect(Collectors.toList());
}
```
Time: O(n), Space: O(n)
**Explain:** First I calculate the average salary. Then I filter the employees who earn more than that average.

**⭐ P49. List of Employee to Map of id to name (handle duplicate keys)**
Approach: Use `toMap(Emp::getId, Emp::getName)`, and if the same key comes twice you get `IllegalStateException`, so give a third argument (merge function), where `(first, second) -> first` keeps the old value. Result: `{1=Amit, 2=Neha, ...}`.
```java
static Map<Integer, String> idToName(List<Emp> emps) {
    return emps.stream()
            .collect(Collectors.toMap(Emp::getId, Emp::getName, (first, second) -> first));
}
```
Time: O(n), Space: O(n)
**Explain:** toMap uses the id as the key and the name as the value. If two employees have the same id, the merge function decides which name to keep. Without it, Java throws an exception.

**P50. Common elements of two lists**
Approach: Make a `HashSet` of the second list so `contains` is O(1), then keep only the items of the first list that are in the set, with `distinct()`. `[1, 2, 3, 4]` and `[3, 4, 5]` → `[3, 4]`.
```java
static List<Integer> commonElements(List<Integer> a, List<Integer> b) {
    Set<Integer> setB = new HashSet<>(b);
    return a.stream()
            .filter(setB::contains)
            .distinct()
            .collect(Collectors.toList());
}
```
Time: O(n + m), Space: O(m)
**Explain:** I put the second list in a HashSet so lookups are fast. Then I keep the elements of the first list that are in that set.

**P51. Check that a string contains only digits (allMatch)**
Approach: Use `s.chars().allMatch(Character::isDigit)`, and because `allMatch` gives true for an empty string, check `isEmpty()` separately. `"12345"` → true, `"12a45"` → false.
```java
static boolean isOnlyDigits(String s) {
    return s != null && !s.isEmpty() && s.chars().allMatch(Character::isDigit);
}
```
Time: O(n), Space: O(1)
**Explain:** allMatch returns true only if every character is a digit. I check for null and empty first, because allMatch is true for an empty string.

**⭐ P52. Character with the highest frequency**
Approach: Count the characters in a `LinkedHashMap`, then take the entry with the biggest count using `max(Map.Entry.comparingByValue())`, and when counts are equal you get the one that came first. `"success"` → `'s'` (3 times).
```java
static Optional<Character> mostFrequentChar(String s) {
    return s.chars()
            .mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()))
            .entrySet().stream()
            .max(Map.Entry.comparingByValue())
            .map(Map.Entry::getKey);
}
```
Time: O(n), Space: O(k)
**Explain:** I count every character in a map. Then I pick the entry with the biggest count and return its key.

**⭐ P53. Top 3 most frequent words**
Approach: Count the words, sort in reverse by value, use `limit(3)` and take the keys. The sort is stable, so with equal counts the word that came first stays first.
```java
static List<String> top3Words(String text) {
    return Arrays.stream(text.toLowerCase().split("\\s+"))
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()))
            .entrySet().stream()
            .sorted(Map.Entry.comparingByValue(Comparator.reverseOrder()))
            .limit(3)
            .map(Map.Entry::getKey)
            .collect(Collectors.toList());
}
```
Time: O(n + k log k), Space: O(k)
**Explain:** I count each word, then sort the counts from high to low. I take the first three words.

**P54. Sort strings by length, then alphabetically**
Approach: Use `comparingInt(String::length)` first and then `thenComparing(Comparator.naturalOrder())`. `["pear", "fig", "apple", "kiwi", "date"]` → `[fig, date, kiwi, pear, apple]`.
```java
static List<String> sortByLengthThenAlpha(List<String> words) {
    return words.stream()
            .sorted(Comparator.comparingInt(String::length)
                    .thenComparing(Comparator.naturalOrder()))
            .collect(Collectors.toList());
}
```
Time: O(n log n), Space: O(n)
**Explain:** I sort by length first. When two strings have the same length, I sort them in alphabetical order.

**⭐ P55. Find the first repeated element**
Approach: When `HashSet.add()` returns false, the element was already seen, so it is the first repeated one, and you return it inside the loop. Keeping state in a stream is not good practice, so the loop is cleaner. `[5, 3, 4, 3, 5]` → 3.
```java
static Optional<Integer> firstRepeated(List<Integer> numbers) {
    Set<Integer> seen = new HashSet<>();
    for (int number : numbers) {
        if (!seen.add(number)) {
            return Optional.of(number);
        }
    }
    return Optional.empty();
}
```
Time: O(n), Space: O(n)
**Explain:** I go through the list and keep the numbers I have seen in a set. The first number that is already in the set is the first repeated one.

**P56. Fibonacci with Stream.iterate**
Approach: Keep a pair of two numbers at each step, so `{a, b}` becomes `{b, a + b}`, then apply `limit(n)` and take the first number of each pair. n = 8 → `[0, 1, 1, 2, 3, 5, 8, 13]`.
```java
static List<Long> fibonacciStream(int n) {
    return Stream.iterate(new long[]{0, 1}, pair -> new long[]{pair[1], pair[0] + pair[1]})
            .limit(n)
            .map(pair -> pair[0])
            .collect(Collectors.toList());
}
```
Time: O(n), Space: O(n)
**Explain:** Stream.iterate keeps a pair of the last two numbers and makes the next pair from them. I take the first n pairs and keep the first number of each.

**P57. Sum of digits of a number**
Approach: Turn the number into a string, subtract `'0'` from each character to get the digit, and use `sum()`. The loop way also works: add `n % 10` and then do `n / 10`. 4321 → 10.
```java
static int sumOfDigits(int n) {
    return String.valueOf(Math.abs(n))
            .chars()
            .map(c -> c - '0')
            .sum();
}

static int sumOfDigitsLoop(int n) {
    n = Math.abs(n);
    int sum = 0;
    while (n > 0) {
        sum += n % 10;
        n /= 10;
    }
    return sum;
}
```
Time: O(d) (d = digits), Space: O(d) (stream version). Loop version: Space O(1)
**Explain:** I turn the number into a string and convert each character into its digit. Then I add all the digits. The loop version takes the last digit with modulo 10 and then removes it.

### B. Arrays & Strings (more)

**⭐ P58. Maximum sum subarray of size k (sliding window)**
Approach: Take the sum of the first k elements, then slide the window by adding the new element and removing the oldest one, and update the best each time. `[2, 1, 5, 1, 3, 2]`, k = 3 → 9 (`5 + 1 + 3`).
```java
static int maxSumOfSizeK(int[] arr, int k) {
    if (k <= 0 || arr.length < k) {
        return 0;
    }
    int windowSum = 0;
    for (int i = 0; i < k; i++) {
        windowSum += arr[i];
    }
    int best = windowSum;
    for (int i = k; i < arr.length; i++) {
        windowSum += arr[i] - arr[i - k];
        best = Math.max(best, windowSum);
    }
    return best;
}
```
Time: O(n), Space: O(1)
**Explain:** I calculate the sum of the first k elements. Then I slide the window by adding the new element and removing the old one. I keep the biggest sum I see.

**⭐ P59. Longest common prefix**
Approach: Take the first word as the prefix, and for each next word, remove the last character of the prefix until the word starts with the prefix. `["flower", "flow", "flight"]` → `"fl"`.
```java
static String longestCommonPrefix(String[] words) {
    if (words.length == 0) {
        return "";
    }
    String prefix = words[0];
    for (int i = 1; i < words.length; i++) {
        while (!words[i].startsWith(prefix)) {
            prefix = prefix.substring(0, prefix.length() - 1);
        }
    }
    return prefix;
}
```
Time: O(total characters), Space: O(1)
**Explain:** I take the first word as the prefix. For each next word, I cut the last letter of the prefix until the word starts with it.

**P60. All pairs with a given sum**
Approach: This is like two sum, so for each number check if `target - num` was already seen, and if yes, add the pair as a `min+max` string to a `LinkedHashSet` so the same pair does not come twice. `[1, 5, 7, -1, 5]`, target 6 → `[1+5, -1+7]`.
```java
static Set<String> pairsWithSum(int[] arr, int target) {
    Set<Integer> seen = new HashSet<>();
    Set<String> pairs = new LinkedHashSet<>();
    for (int num : arr) {
        int need = target - num;
        if (seen.contains(need)) {
            pairs.add(Math.min(num, need) + "+" + Math.max(num, need));
        }
        seen.add(num);
    }
    return pairs;
}
```
Time: O(n), Space: O(n)
**Explain:** For each number, I check if the number I need to reach the target is already in the set. If yes, I save the pair. A set of pairs makes sure no pair repeats.

**⭐ P61. Majority element (Boyer-Moore voting)**
Approach: Keep a `candidate` and a `count`, and when the count is 0 make the current number the candidate, then add to the count for the same number and subtract for a different one, so the majority element (more than n/2 times) always survives. `[2, 2, 1, 1, 1, 2, 2]` → 2.
```java
static int majorityElement(int[] arr) {
    int candidate = 0, count = 0;
    for (int num : arr) {
        if (count == 0) {
            candidate = num;
        }
        count += (num == candidate) ? 1 : -1;
    }
    return candidate;
}
```
Time: O(n), Space: O(1)
**Explain:** I keep one candidate and a count. Same number adds one and a different number removes one. The majority element always stays at the end, because it has more votes than all others together.

**⭐ P62. Best time to buy and sell stock**
Approach: In one pass, remember the cheapest price so far (`minPrice`), and each day the profit is `price - minPrice`, so take the maximum of these. `[7, 1, 5, 3, 6, 4]` → 5 (buy at 1, sell at 6).
```java
static int maxProfit(int[] prices) {
    int minPrice = Integer.MAX_VALUE, profit = 0;
    for (int price : prices) {
        minPrice = Math.min(minPrice, price);
        profit = Math.max(profit, price - minPrice);
    }
    return profit;
}
```
Time: O(n), Space: O(1)
**Explain:** I remember the lowest price so far. On each day, I check the profit if I sell today and keep the best one.

**⭐ P63. Product of array except self (without division)**
Approach: Use two passes. Left to right, `result[i]` holds the product of everything to the left of `i`. Right to left, keep the product of everything to the right in a `right` variable and multiply it into `result[i]`. `[1, 2, 3, 4]` → `[24, 12, 8, 6]`.
```java
static int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] result = new int[n];
    int left = 1;
    for (int i = 0; i < n; i++) {
        result[i] = left;
        left *= nums[i];
    }
    int right = 1;
    for (int i = n - 1; i >= 0; i--) {
        result[i] *= right;
        right *= nums[i];
    }
    return result;
}
```
Time: O(n), Space: O(1) (not counting the result array)
**Explain:** In the first pass, each place stores the product of everything on its left. In the second pass, I multiply it by the product of everything on its right.

**P64. Intersection of two arrays**
Approach: Make a `HashSet` of the first array, check each number of the second array, and if it is in the set, add it to the result set. `[1, 2, 2, 1]` and `[2, 2]` → `[2]`.
```java
static int[] intersection(int[] a, int[] b) {
    Set<Integer> setA = new HashSet<>();
    for (int num : a) {
        setA.add(num);
    }
    Set<Integer> common = new LinkedHashSet<>();
    for (int num : b) {
        if (setA.contains(num)) {
            common.add(num);
        }
    }
    return common.stream().mapToInt(Integer::intValue).toArray();
}
```
Time: O(n + m), Space: O(n + m)
**Explain:** I put the first array in a set. Then I check each number of the second array against that set and keep the common ones.

**⭐ P65. Sort 0s, 1s and 2s (Dutch national flag)**
Approach: Use three pointers `low`, `mid` and `high`. If `mid` is 0, swap with `low` and move both forward. If it is 1, just move `mid`. If it is 2, swap with `high` and move `high` back, but `mid` does not move yet, because the swapped number is still to be checked. `[2, 0, 2, 1, 1, 0]` → `[0, 0, 1, 1, 2, 2]`.
```java
static void sortColors(int[] arr) {
    int low = 0, mid = 0, high = arr.length - 1;
    while (mid <= high) {
        if (arr[mid] == 0) {
            swap(arr, low++, mid++);
        } else if (arr[mid] == 1) {
            mid++;
        } else {
            swap(arr, mid, high--);
        }
    }
}

static void swap(int[] arr, int i, int j) {
    int temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
}
```
Time: O(n), Space: O(1)
**Explain:** I use three pointers. Zeros go to the left side, twos go to the right side, and ones stay in the middle. I do it in one pass with no extra array.

**P66. Leaders in an array**
Approach: Go from right to left and remember the biggest number so far (`maxFromRight`), and a number bigger than that is a leader (bigger than everything to its right). Use `addFirst` to keep the order straight. `[16, 17, 4, 3, 5, 2]` → `[17, 5, 2]`.
```java
static List<Integer> leaders(int[] arr) {
    LinkedList<Integer> result = new LinkedList<>();
    int maxFromRight = Integer.MIN_VALUE;
    for (int i = arr.length - 1; i >= 0; i--) {
        if (arr[i] > maxFromRight) {
            maxFromRight = arr[i];
            result.addFirst(arr[i]);
        }
    }
    return result;
}
```
Time: O(n), Space: O(1) (not counting the result)
**Explain:** I walk from the right and remember the biggest number seen so far. A number bigger than that is a leader, because nothing on its right is bigger.

**⭐ P67. Check if a string is a rotation of another**
Approach: Join the first string with itself (`a + a`), and if the second string is a rotation, it will be found inside it, and the lengths must be equal. `"waterbottle"` and `"erbottlewat"` → true.
```java
static boolean isRotation(String a, String b) {
    return a.length() == b.length() && (a + a).contains(b);
}
```
Time: O(n), Space: O(n)
**Explain:** If I join the first string with itself, every rotation of it appears inside. So I only check the lengths and then use contains.

**P68. Capitalize the first letter of each word**
Approach: Split into words, make the first character of each word uppercase and the rest lowercase, then join them with spaces in a `StringBuilder`. `"hello java WORLD"` → `"Hello Java World"`.
```java
static String capitalizeWords(String sentence) {
    String trimmed = sentence.trim();
    if (trimmed.isEmpty()) {
        return "";
    }
    StringBuilder sb = new StringBuilder();
    for (String word : trimmed.split("\\s+")) {
        if (sb.length() > 0) {
            sb.append(' ');
        }
        sb.append(Character.toUpperCase(word.charAt(0)))
          .append(word.substring(1).toLowerCase());
    }
    return sb.toString();
}
```
Time: O(n), Space: O(n)
**Explain:** I split the sentence into words. For each word, I make the first letter big and the rest small. Then I join the words back with spaces.

**P69. Reverse each word but keep the word order**
Approach: Split into words, reverse each word with `StringBuilder.reverse()`, and join them back. `"Java is fun"` → `"avaJ si nuf"`.
```java
static String reverseEachWord(String sentence) {
    StringBuilder sb = new StringBuilder();
    for (String word : sentence.trim().split("\\s+")) {
        if (sb.length() > 0) {
            sb.append(' ');
        }
        sb.append(new StringBuilder(word).reverse());
    }
    return sb.toString();
}
```
Time: O(n), Space: O(n)
**Explain:** I split the sentence into words and reverse every word on its own. The words stay in the same order.

**⭐ P70. Group anagrams**
Approach: Sort the characters of each word and use the sorted string as the key, because anagrams have the same sorted string, then use `computeIfAbsent` to keep a list of words under the key. `["eat", "tea", "tan", "ate", "nat", "bat"]` → `[[eat, tea, ate], [tan, nat], [bat]]`.
```java
static List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> groups = new LinkedHashMap<>();
    for (String word : words) {
        char[] chars = word.toCharArray();
        Arrays.sort(chars);
        groups.computeIfAbsent(new String(chars), key -> new ArrayList<>()).add(word);
    }
    return new ArrayList<>(groups.values());
}
```
Time: O(n * k log k) (k = word length), Space: O(n * k)
**Explain:** Anagrams have the same letters, so their sorted form is the same. I use the sorted word as a key and collect all the words with that key in one list.

**⭐ P71. Valid palindrome (ignore non-alphanumeric characters)**
Approach: Use two pointers, skip any character that is not a letter or digit on both sides, then compare in lowercase. `"A man, a plan, a canal: Panama"` → true.
```java
static boolean isPalindromeAlphaNum(String s) {
    int left = 0, right = s.length() - 1;
    while (left < right) {
        while (left < right && !Character.isLetterOrDigit(s.charAt(left))) {
            left++;
        }
        while (left < right && !Character.isLetterOrDigit(s.charAt(right))) {
            right--;
        }
        if (Character.toLowerCase(s.charAt(left)) != Character.toLowerCase(s.charAt(right))) {
            return false;
        }
        left++;
        right--;
    }
    return true;
}
```
Time: O(n), Space: O(1)
**Explain:** I use two pointers from both ends. I skip anything that is not a letter or a digit, and then compare the two characters without case.

**P72. First and last position in a sorted array (binary search)**
Approach: Do binary search two times, and when you find the target, save the answer and keep searching on the left for the first position and on the right for the last position. `[5, 7, 7, 8, 8, 10]`, 8 → `[3, 4]`. If it is not found, return `[-1, -1]`.
```java
static int[] searchRange(int[] arr, int target) {
    return new int[]{findBound(arr, target, true), findBound(arr, target, false)};
}

static int findBound(int[] arr, int target, boolean findFirst) {
    int low = 0, high = arr.length - 1, answer = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) {
            answer = mid;
            if (findFirst) {
                high = mid - 1;
            } else {
                low = mid + 1;
            }
        } else if (arr[mid] < target) {
            low = mid + 1;
        } else {
            high = mid - 1;
        }
    }
    return answer;
}
```
Time: O(log n), Space: O(1)
**Explain:** I run binary search two times. When I find the target, I save the index and keep searching on the left side for the first position, or on the right side for the last position.

**⭐ P73. Merge overlapping intervals**
Approach: Sort by start first and keep a current interval, and if the next interval starts before the end of the current one, make the end bigger (merge), otherwise put the current one in the result and make the next one current. `[[1,3],[2,6],[8,10],[15,18]]` → `[[1,6],[8,10],[15,18]]`.
```java
static int[][] mergeIntervals(int[][] intervals) {
    if (intervals.length == 0) {
        return new int[0][];
    }
    int[][] sorted = intervals.clone();
    Arrays.sort(sorted, (x, y) -> Integer.compare(x[0], y[0]));
    List<int[]> merged = new ArrayList<>();
    int[] current = sorted[0].clone();
    for (int i = 1; i < sorted.length; i++) {
        if (sorted[i][0] <= current[1]) {
            current[1] = Math.max(current[1], sorted[i][1]);
        } else {
            merged.add(current);
            current = sorted[i].clone();
        }
    }
    merged.add(current);
    return merged.toArray(new int[0][]);
}
```
Time: O(n log n), Space: O(n)
**Explain:** I sort the intervals by their start. Then I go one by one. If the next interval starts before the current one ends, I merge them. Otherwise I save the current one and start a new one.

**P74. GCD and LCM**
Approach: For GCD use Euclid, `gcd(a, b) = gcd(b, a % b)`, until `b` is 0, and LCM = `a / gcd * b` (divide first to reduce overflow). 12 and 18 → GCD 6, LCM 36.
```java
static int gcd(int a, int b) {
    while (b != 0) {
        int temp = a % b;
        a = b;
        b = temp;
    }
    return a;
}

static long lcm(int a, int b) {
    return (long) a / gcd(a, b) * b;
}
```
Time: O(log(min(a, b))), Space: O(1)
**Explain:** For GCD I use the Euclid method. I keep replacing the pair with the second number and the remainder until the remainder is zero. Then LCM is the product divided by the GCD.

**P75. Palindrome number**
Approach: A negative number is not a palindrome, so reverse the number digit by digit (`n % 10`, `n / 10`) and compare with the original, using `long` so reversing does not overflow. 121 → true, 123 → false.
```java
static boolean isPalindromeNumber(int n) {
    if (n < 0) {
        return false;
    }
    int original = n;
    long reversed = 0;
    while (n > 0) {
        reversed = reversed * 10 + n % 10;
        n /= 10;
    }
    return reversed == original;
}
```
Time: O(d), Space: O(1)
**Explain:** I reverse the digits of the number and compare the result with the original. Negative numbers are never palindromes.

**P76. Check if a number is a power of two**
Approach: A power of two has only one bit set to 1 in binary (8 = `1000`), and `n - 1` has that bit as 0 and all the bits below it as 1 (`0111`), so check `n & (n - 1) == 0`, and the number must be positive. 16 → true, 18 → false.
```java
static boolean isPowerOfTwo(int n) {
    return n > 0 && (n & (n - 1)) == 0;
}
```
Time: O(1), Space: O(1)
**Explain:** A power of two has only one bit set in binary. When I subtract one, that bit turns off. So AND of the two numbers is zero only for powers of two.

### C. Linked List, Stack, Queue, Tree

First these two small classes, and all the problems in this section use them (P38 had `Node`, and here the name is `ListNode`).
```java
class ListNode {
    int val;
    ListNode next;

    ListNode(int val) {
        this.val = val;
    }
}

class TreeNode {
    int val;
    TreeNode left, right;

    TreeNode(int val) {
        this.val = val;
    }
}
```

**⭐ P77. Detect a cycle in a linked list (Floyd)**
Approach: `slow` moves one step and `fast` moves two steps, and if there is a cycle, `fast` will meet `slow` at some point, and if there is no cycle, `fast` reaches the end of the list (`null`).
```java
static boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) {
            return true;
        }
    }
    return false;
}
```
Time: O(n), Space: O(1)
**Explain:** I move a slow pointer by one step and a fast pointer by two steps. If there is a cycle, the fast pointer will meet the slow one. If not, the fast pointer reaches the end.

**⭐ P78. Find the middle of a linked list**
Approach: `slow` moves one step and `fast` moves two, and when `fast` reaches the end, `slow` is in the middle, and for an even length it gives the second middle. `1→2→3→4→5` → 3.
```java
static ListNode middleNode(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    return slow;
}
```
Time: O(n), Space: O(1)
**Explain:** The fast pointer moves twice as fast as the slow one. When the fast pointer reaches the end, the slow pointer is in the middle.

**⭐ P79. Merge two sorted linked lists**
Approach: Start with a `dummy` node so the head needs no special case, look at the heads of both lists, attach the smaller one after `tail`, and when one list ends, attach the rest of the other list directly. `1→3→5` and `2→4→6` → `1→2→3→4→5→6`.
```java
static ListNode mergeLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0);
    ListNode tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) {
            tail.next = a;
            a = a.next;
        } else {
            tail.next = b;
            b = b.next;
        }
        tail = tail.next;
    }
    tail.next = (a != null) ? a : b;
    return dummy.next;
}
```
Time: O(n + m), Space: O(1)
**Explain:** I use a dummy node and a tail pointer. Each time I attach the smaller node of the two lists. At the end I attach the rest of the list that is not finished.

**P80. Remove the Nth node from the end**
Approach: Use a `dummy` node so removing the first node also works, send `fast` n steps ahead first, then move both together until `fast` reaches the last node, and now `slow` is just before the node to remove, so do `slow.next = slow.next.next`. `1→2→3→4→5`, n = 2 → `1→2→3→5`.
```java
static ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0);
    dummy.next = head;
    ListNode fast = dummy, slow = dummy;
    for (int i = 0; i < n; i++) {
        fast = fast.next;
    }
    while (fast.next != null) {
        fast = fast.next;
        slow = slow.next;
    }
    slow.next = slow.next.next;
    return dummy.next;
}
```
Time: O(n), Space: O(1)
**Explain:** I move the fast pointer n steps ahead first. Then I move both pointers together until fast reaches the last node. Now slow is just before the node I want to remove.

**⭐ P81. Min stack (getMin in O(1))**
Approach: Use two stacks, one normal and one only for minimums, and on push, if the new number is smaller than or equal to the current min, push it to the min stack too, and on pop, if the same number is on top of the min stack, remove it from there too.
```java
class MinStack {
    private final Deque<Integer> stack = new ArrayDeque<>();
    private final Deque<Integer> minStack = new ArrayDeque<>();

    void push(int x) {
        stack.push(x);
        if (minStack.isEmpty() || x <= minStack.peek()) {
            minStack.push(x);
        }
    }

    int pop() {
        int x = stack.pop();
        if (x == minStack.peek()) {
            minStack.pop();
        }
        return x;
    }

    int top() {
        return stack.peek();
    }

    int getMin() {
        return minStack.peek();
    }
}
```
Time: O(1) har operation, Space: O(n)
**Explain:** I keep a second stack that stores the minimum values. The top of that stack is always the current minimum. So getMin is just a peek.

**⭐ P82. Queue using two stacks**
Approach: Enqueue by pushing to `inStack`, and on dequeue or peek, if `outStack` is empty, move everything from `inStack` to `outStack` (this reverses the order and makes it FIFO like a queue), then pop from `outStack`.
```java
class MyQueue {
    private final Deque<Integer> inStack = new ArrayDeque<>();
    private final Deque<Integer> outStack = new ArrayDeque<>();

    void enqueue(int x) {
        inStack.push(x);
    }

    int dequeue() {
        shift();
        return outStack.pop();
    }

    int peek() {
        shift();
        return outStack.peek();
    }

    boolean isEmpty() {
        return inStack.isEmpty() && outStack.isEmpty();
    }

    private void shift() {
        if (outStack.isEmpty()) {
            while (!inStack.isEmpty()) {
                outStack.push(inStack.pop());
            }
        }
    }
}
```
Time: O(1) amortized har operation, Space: O(n)
**Explain:** I push new items into the first stack. When I need to remove, I move everything to the second stack, which reverses the order. Then the oldest item is on top.

**⭐ P83. Binary tree inorder traversal (recursive)**
Approach: Visit left first, then the current node, then right, and in a BST inorder gives the sorted order. The tree `4(2(1,3), 6(5,7))` → `[1, 2, 3, 4, 5, 6, 7]`.
```java
static void inorder(TreeNode node, List<Integer> result) {
    if (node == null) {
        return;
    }
    inorder(node.left, result);
    result.add(node.val);
    inorder(node.right, result);
}
```
Time: O(n), Space: O(h) (h = height, recursion stack)
**Explain:** For each node, I visit the left side first, then the node itself, then the right side. For a binary search tree this gives the values in sorted order.

**⭐ P84. Height of a binary tree**
Approach: The height of an empty node is 0, and for the others it is `1 + max(left height, right height)`. The height of the tree above is 3.
```java
static int height(TreeNode node) {
    if (node == null) {
        return 0;
    }
    return 1 + Math.max(height(node.left), height(node.right));
}
```
Time: O(n), Space: O(h)
**Explain:** An empty tree has height zero. For any other node, the height is one plus the bigger height of its two children.

**⭐ P85. Level-order traversal (BFS)**
Approach: Use a queue, and in each round take the current `size` of the queue, remove that many nodes (one level), and add their children to the queue. The result is a list for each level. For the tree above, `[[4], [2, 6], [1, 3, 5, 7]]`.
```java
static List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> levels = new ArrayList<>();
    if (root == null) {
        return levels;
    }
    Queue<TreeNode> queue = new LinkedList<>();
    queue.add(root);
    while (!queue.isEmpty()) {
        int size = queue.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode node = queue.poll();
            level.add(node.val);
            if (node.left != null) {
                queue.add(node.left);
            }
            if (node.right != null) {
                queue.add(node.right);
            }
        }
        levels.add(level);
    }
    return levels;
}
```
Time: O(n), Space: O(w) (w = the widest level)
**Explain:** I use a queue. In each round I take out all the nodes of one level and add their children to the queue. So I go level by level.

**⭐ P86. Check if a binary tree is a BST**
Approach: Comparing only "left smaller, right bigger" with the parent is not enough, so keep an allowed range (`min`, `max`) for each node, where going left sets `max` to the parent value and going right sets `min` to the parent value, and a node outside the range means it is not a BST. Use a `long` range so the value `Integer.MIN_VALUE` also works.
```java
static boolean isValidBst(TreeNode node) {
    return isValidBst(node, Long.MIN_VALUE, Long.MAX_VALUE);
}

static boolean isValidBst(TreeNode node, long min, long max) {
    if (node == null) {
        return true;
    }
    if (node.val <= min || node.val >= max) {
        return false;
    }
    return isValidBst(node.left, min, node.val) && isValidBst(node.right, node.val, max);
}
```
Time: O(n), Space: O(h)
**Explain:** Every node must stay inside a range. Going left makes the upper limit smaller, and going right makes the lower limit bigger. If any node breaks its range, the tree is not a BST.

### D. Java design coding (very common for 2–4 years experience)

These are all full classes, and you can run the one with `main` directly.

**⭐ P87. Thread-safe Singleton**
Approach: There are three ways. (1) Double-checked locking, where `volatile` is a must, or another thread can see a half-built object. (2) Holder idiom, where the object is created only when the inner class loads, JVM class loading is thread-safe, and no lock is needed. (3) Enum, which is the safest and cannot be broken even by reflection or serialization.
```java
class Singleton {
    private static volatile Singleton instance;

    private Singleton() {
    }

    static Singleton getInstance() {
        if (instance == null) {
            synchronized (Singleton.class) {
                if (instance == null) {
                    instance = new Singleton();
                }
            }
        }
        return instance;
    }
}

class HolderSingleton {
    private HolderSingleton() {
    }

    private static class Holder {
        static final HolderSingleton INSTANCE = new HolderSingleton();
    }

    static HolderSingleton getInstance() {
        return Holder.INSTANCE;
    }
}

enum EnumSingleton {
    INSTANCE;

    void doWork() {
        System.out.println("Working");
    }
}
```
Time: O(1), Space: O(1)
**Explain:** The constructor is private, so nobody else can create the object. In double-checked locking I check twice and lock only when the object is null. The volatile keyword makes sure other threads never see a half-built object.

**⭐ P88. Immutable class**
Approach: Follow 5 rules. Make the class `final`, make all fields `private final`, have no setters, take a **copy** of any mutable thing (like a list) in the constructor, and in the getter return an unmodifiable view and not the original list.
```java
final class Person {
    private final String name;
    private final List<String> skills;

    Person(String name, List<String> skills) {
        this.name = name;
        this.skills = Collections.unmodifiableList(new ArrayList<>(skills));
    }

    String getName() {
        return name;
    }

    List<String> getSkills() {
        return skills;
    }
}
```
Time: O(n) (copy in the constructor), Space: O(n)
**Explain:** The class is final and all fields are private final, so nothing can change after creation. I copy the list in the constructor and return it as unmodifiable. So the caller cannot change the inside data.

**⭐ P89. LRU cache with LinkedHashMap**
Approach: Create the `LinkedHashMap` in access order mode (third argument `true`), so each `get` or `put` moves the entry to the end, then override `removeEldestEntry` so the oldest entry (least recently used) is removed by itself when the size goes above the capacity.
```java
class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LruCache(int capacity) {
        super(16, 0.75f, true);
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        return size() > capacity;
    }
}
```
Time: O(1) get and put, Space: O(capacity)
**Explain:** LinkedHashMap can keep entries in the order they were used. After each put, I remove the oldest entry if the size is more than the capacity. So the least recently used item is removed first.

**⭐ P90. Producer-consumer with BlockingQueue**
Approach: `BlockingQueue` handles wait-notify by itself, so `put()` waits when the queue is full and `take()` waits when it is empty, and at the end the producer puts a special value (a poison pill, here `-1`) so the consumer knows the work is finished.
```java
class ProducerConsumer {
    public static void main(String[] args) throws InterruptedException {
        BlockingQueue<Integer> queue = new ArrayBlockingQueue<>(3);

        Thread producer = new Thread(() -> {
            try {
                for (int i = 1; i <= 5; i++) {
                    queue.put(i);
                }
                queue.put(-1);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });

        Thread consumer = new Thread(() -> {
            try {
                while (true) {
                    int item = queue.take();
                    if (item == -1) {
                        break;
                    }
                    System.out.println("Consumed " + item);
                }
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
            }
        });

        producer.start();
        consumer.start();
        producer.join();
        consumer.join();
    }
}
```
Output: `Consumed 1` to `Consumed 5`, in order.
Time: O(n), Space: O(capacity)
**Explain:** The producer puts items in a blocking queue and the consumer takes them out. The queue makes the threads wait by itself when it is full or empty. The producer sends a special value at the end to tell the consumer to stop.

**⭐ P91. Deadlock example and how to fix it**
Approach: A deadlock happens when thread 1 holds lock A and asks for lock B, while thread 2 holds lock B and asks for lock A, and both keep waiting for each other. Fix: **take the locks in the same order in both threads** (first A, then B). (Other fixes: `tryLock` with a timeout, or only one lock.)
```java
class DeadlockDemo {
    private final Object lockA = new Object();
    private final Object lockB = new Object();

    void task1() {
        synchronized (lockA) {
            pause();
            synchronized (lockB) {
                System.out.println("task1 done");
            }
        }
    }

    void task2Deadlock() {
        synchronized (lockB) {
            pause();
            synchronized (lockA) {
                System.out.println("task2 done");
            }
        }
    }

    void task2Fixed() {
        synchronized (lockA) {
            pause();
            synchronized (lockB) {
                System.out.println("task2 done");
            }
        }
    }

    private void pause() {
        try {
            Thread.sleep(100);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
    }
}
```
Time: n/a, Space: O(1)
**Explain:** Thread one holds lock A and waits for lock B. Thread two holds lock B and waits for lock A. They wait for each other forever. The fix is to take the locks in the same order in both threads.

**⭐ P92. Run two tasks in parallel with CompletableFuture and combine (with timeout)**
Approach: Run both tasks on different threads with `supplyAsync`, join their results with `thenCombine`, and set a limit with `get(timeout, unit)`, so it gives `TimeoutException` if it is late. (Java 9+ also has `orTimeout()`.) The total time is about the same as the slowest task (300 ms), not 500 ms.
```java
class ParallelTasks {
    static int slow(int value, long millis) {
        try {
            Thread.sleep(millis);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        }
        return value;
    }

    static int total(long timeoutMillis) throws Exception {
        CompletableFuture<Integer> price = CompletableFuture.supplyAsync(() -> slow(100, 200));
        CompletableFuture<Integer> tax = CompletableFuture.supplyAsync(() -> slow(18, 300));
        return price.thenCombine(tax, Integer::sum)
                .get(timeoutMillis, TimeUnit.MILLISECONDS);
    }
}
```
`ParallelTasks.total(2000)` → 118. `total(50)` → `TimeoutException`.
Time: O(max(task1, task2)), Space: O(1)
**Explain:** I start both tasks at the same time on different threads. thenCombine waits for both and adds the results. The get method with a timeout stops waiting if it takes too long.

**⭐ P93. Print 1 to 9 in order using 3 threads**
Approach: This is the same idea as P39. Use one shared counter, and thread 1 prints only the numbers where `% 3 == 1` (1, 4, 7), thread 2 where `% 3 == 2`, and thread 3 where `% 3 == 0`, and if it is not your turn, call `wait()` in a `while` loop, and after printing call `notifyAll()` (now there are 3 threads, and `notify()` may wake the wrong thread).
```java
class PrintInOrder {
    private final int max;
    private int current = 1;

    PrintInOrder(int max) {
        this.max = max;
    }

    synchronized void print(int remainder) {
        while (current <= max) {
            if (current % 3 == remainder) {
                System.out.println(Thread.currentThread().getName() + ": " + current);
                current++;
                notifyAll();
            } else {
                try {
                    wait();
                } catch (InterruptedException e) {
                    Thread.currentThread().interrupt();
                    return;
                }
            }
        }
    }

    public static void main(String[] args) {
        PrintInOrder printer = new PrintInOrder(9);
        new Thread(() -> printer.print(1), "T1").start();
        new Thread(() -> printer.print(2), "T2").start();
        new Thread(() -> printer.print(0), "T3").start();
    }
}
```
Output: `T1: 1`, `T2: 2`, `T3: 3`, `T1: 4` ... `T3: 9`.
Time: O(n), Space: O(1)
**Explain:** All threads share one counter and one lock. A thread prints only when the counter matches its turn. Otherwise it waits, and notifyAll wakes the others after every print.

**P94. Custom checked and unchecked exceptions**
Approach: A checked exception extends `Exception`, and the caller must use `try-catch` or `throws`, so use it where the caller can recover (for example, not enough money). An unchecked exception extends `RuntimeException`, and it is for programmer mistakes (for example, a negative amount).
```java
class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(String message) {
        super(message);
    }
}

class InvalidAmountException extends RuntimeException {
    InvalidAmountException(String message) {
        super(message);
    }
}

class Account {
    private int balance;

    Account(int balance) {
        this.balance = balance;
    }

    void withdraw(int amount) throws InsufficientBalanceException {
        if (amount <= 0) {
            throw new InvalidAmountException("Amount must be positive");
        }
        if (amount > balance) {
            throw new InsufficientBalanceException("Balance " + balance + " is less than " + amount);
        }
        balance -= amount;
    }
}

class AccountDemo {
    static void tryWithdraw(Account account, int amount) {
        try {
            account.withdraw(amount);
            System.out.println("Withdrawn " + amount);
        } catch (InsufficientBalanceException e) {
            System.out.println("Checked: " + e.getMessage());
        } catch (InvalidAmountException e) {
            System.out.println("Unchecked: " + e.getMessage());
        }
    }

    public static void main(String[] args) {
        Account account = new Account(500);
        tryWithdraw(account, 200);
        tryWithdraw(account, 400);
        tryWithdraw(account, -5);
    }
}
```
Output: `Withdrawn 200`, `Checked: Balance 300 is less than 400`, `Unchecked: Amount must be positive`.
Time: O(1), Space: O(1)
**Explain:** A checked exception extends Exception, so the caller must handle it. An unchecked exception extends RuntimeException and is used for wrong input from the programmer. I use checked for problems the caller can recover from.

**⭐ P95. Key class with correct equals and hashCode (used in a HashMap)**
Approach: HashMap first finds the bucket with `hashCode()` and then the right key with `equals()`, so write both with the same fields, and remember the contract: **equal objects must have the same hashCode**. Keep the key `final` and immutable, or the value will be lost when the key changes.
```java
final class EmployeeKey {
    private final int id;
    private final String dept;

    EmployeeKey(int id, String dept) {
        this.id = id;
        this.dept = dept;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (o == null || getClass() != o.getClass()) {
            return false;
        }
        EmployeeKey other = (EmployeeKey) o;
        return id == other.id && Objects.equals(dept, other.dept);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id, dept);
    }
}

class KeyDemo {
    public static void main(String[] args) {
        Map<EmployeeKey, String> map = new HashMap<>();
        map.put(new EmployeeKey(1, "IT"), "Amit");
        System.out.println(map.get(new EmployeeKey(1, "IT")));
        System.out.println(map.get(new EmployeeKey(1, "HR")));
    }
}
```
Output: `Amit` and `null`.
Time: O(1), Space: O(1)
**Explain:** A HashMap uses hashCode to find the bucket and equals to find the exact key. I write both methods with the same fields. So two keys with the same values are treated as the same key.

---

## Part 4: Predict the Output

> First think about what the output will be, then look below. Every answer was written by running the real code (on JDK 21, but all of these give the same output on Java 8 too).

**⭐ P96. Predict the output: String pool**
```java
public class Main {
    public static void main(String[] args) {
        String a = "java";
        String b = "java";
        String c = new String("java");
        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));
        System.out.println(a == c.intern());
    }
}
```
**Output:**
```
true
false
true
true
```
**Why:** Literals with the same text share one object in the String pool, so a == b is true. The keyword new always makes a new object on the heap, so a == c is false. The method equals checks the text, and intern() gives back the pool object.

**⭐ P97. Predict the output: Integer cache (127 vs 128)**
```java
public class Main {
    public static void main(String[] args) {
        Integer x = 127, y = 127;
        Integer p = 128, q = 128;
        System.out.println(x == y);
        System.out.println(p == q);
        System.out.println(p.equals(q));
    }
}
```
**Output:**
```
true
false
true
```
**Why:** Java keeps a cache of Integer objects from -128 to 127. So 127 gives the same object two times, but 128 makes two new objects. I always use equals to compare wrapper objects.

**⭐ P98. Predict the output: return inside finally**
```java
public class Main {
    static int returnInFinally() {
        try {
            return 1;
        } finally {
            return 2;
        }
    }

    static int changeInFinally() {
        int x = 1;
        try {
            return x;
        } finally {
            x = 2;
        }
    }

    public static void main(String[] args) {
        System.out.println(returnInFinally());
        System.out.println(changeInFinally());
    }
}
```
**Output:**
```
2
1
```
**Why:** A return inside finally replaces the return of try, so the first method gives 2. In the second method, the value 1 is already saved for return before finally runs, so changing x does not matter. I should never return from finally.

**⭐ P99. Predict the output: Static method hiding with a parent reference**
```java
class Parent {
    static void show() {
        System.out.println("Parent static");
    }

    void greet() {
        System.out.println("Parent greet");
    }
}

class Child extends Parent {
    static void show() {
        System.out.println("Child static");
    }

    @Override
    void greet() {
        System.out.println("Child greet");
    }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        p.show();
        p.greet();
    }
}
```
**Output:**
```
Parent static
Child greet
```
**Why:** Static methods are not overridden, they are hidden. The call is decided by the variable type, which is Parent. Normal methods are decided by the real object, which is Child.

**⭐ P100. Predict the output: Overloading with null**
```java
public class Main {
    static void print(String s) {
        System.out.println("String");
    }

    static void print(Object o) {
        System.out.println("Object");
    }

    public static void main(String[] args) {
        print(null);
        print((Object) null);
        Object text = "hello";
        print(text);
    }
}
```
**Output:**
```
String
Object
Object
```
**Why:** Java chooses the most specific method at compile time. The value null fits both, and String is more specific than Object, so String wins. The choice depends on the variable type, so the Object variable calls print(Object) even though it holds a String.

**P101. Predict the output: char arithmetic**
```java
public class Main {
    public static void main(String[] args) {
        System.out.println('a' + 1);
        System.out.println("" + 'a' + 1);
        System.out.println((char) ('a' + 1));
        System.out.println('a' + 'b');
    }
}
```
**Output:**
```
98
a1
b
195
```
**Why:** A char becomes an int in maths, so 'a' + 1 is 98. When a String comes first, the plus joins text, so we get a1. A cast to char turns the number back into a character.

**⭐ P102. Predict the output: Numbers and Strings with +**
```java
public class Main {
    public static void main(String[] args) {
        System.out.println(1 + 2 + "3" + 4 + 5);
    }
}
```
**Output:**
```
3345
```
**Why:** Java works from left to right. First 1 + 2 is the number 3. Then 3 + "3" makes the text "33", and after that 4 and 5 are joined as text.

**P103. Predict the output: i = i++ + ++i**
```java
public class Main {
    public static void main(String[] args) {
        int i = 5;
        i = i++ + ++i;
        System.out.println(i);
        int j = 5;
        j = j++;
        System.out.println(j);
    }
}
```
**Output:**
```
12
5
```
**Why:** The part i++ gives 5 and then i becomes 6. The part ++i makes i 7 and gives 7. So 5 + 7 is 12. In the second case, j++ gives the old value 5 and that value is saved back into j, so the increment is lost.

**P104. Predict the output: List remove(int) vs remove(Object)**
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(Arrays.asList(10, 20, 30, 1));
        list.remove(1);
        System.out.println(list);
        list.remove(Integer.valueOf(1));
        System.out.println(list);
    }
}
```
**Output:**
```
[10, 30, 1]
[10, 30]
```
**Why:** When I pass an int, Java calls remove(int index), so it removes the item at index 1, which is 20. To remove the value 1, I must pass an Integer object.

**⭐ P105. Predict the output: ConcurrentModificationException**
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(Arrays.asList("a", "b", "c", "d"));
        try {
            for (String name : names) {
                if (name.equals("b")) {
                    names.remove(name);
                }
            }
        } catch (ConcurrentModificationException e) {
            System.out.println("ConcurrentModificationException");
        }
        List<String> fresh = new ArrayList<>(Arrays.asList("a", "b", "c", "d"));
        fresh.removeIf(name -> name.equals("b"));
        System.out.println(fresh);
    }
}
```
**Output:**
```
ConcurrentModificationException
[a, c, d]
```
**Why:** The for-each loop uses an iterator, and the iterator checks that nobody changed the list behind its back. Calling remove on the list directly changes it, so the next step throws the exception. I should use removeIf or Iterator.remove instead.

**⭐ P106. Predict the output: Field vs method with a parent reference**
```java
class Parent {
    String name = "Parent";

    String getName() {
        return name;
    }
}

class Child extends Parent {
    String name = "Child";

    @Override
    String getName() {
        return name;
    }
}

public class Main {
    public static void main(String[] args) {
        Parent p = new Child();
        System.out.println(p.name);
        System.out.println(p.getName());
    }
}
```
**Output:**
```
Parent
Child
```
**Why:** Methods are chosen by the real object at run time, so the getName of Child runs. Fields are not overridden. They are chosen by the variable type at compile time, so p.name is the field of Parent.

**⭐ P107. Predict the output: String is immutable (concat)**
```java
public class Main {
    public static void main(String[] args) {
        String s = "a";
        s.concat("b");
        System.out.println(s);
        s = s.concat("b");
        System.out.println(s);
    }
}
```
**Output:**
```
a
ab
```
**Why:** A String cannot be changed after it is created. The method concat does not change s, it returns a new String. If I do not save the result, it is lost.

**P108. Predict the output: 0.1 + 0.2 == 0.3**
```java
import java.math.BigDecimal;

public class Main {
    public static void main(String[] args) {
        System.out.println(0.1 + 0.2 == 0.3);
        System.out.println(0.1 + 0.2);
        BigDecimal sum = new BigDecimal("0.1").add(new BigDecimal("0.2"));
        System.out.println(sum.compareTo(new BigDecimal("0.3")) == 0);
    }
}
```
**Output:**
```
false
0.30000000000000004
true
```
**Why:** A double cannot store 0.1 and 0.2 exactly in binary, so the sum is a tiny bit more than 0.3. For exact maths like money, I use BigDecimal made from a String. I compare with compareTo, because equals also checks the scale.

**P109. Predict the output: Integer division (5 / 2 vs 5 / 2.0)**
```java
public class Main {
    public static void main(String[] args) {
        System.out.println(5 / 2);
        System.out.println(5 / 2.0);
        System.out.println((double) (5 / 2));
    }
}
```
**Output:**
```
2
2.5
2.0
```
**Why:** Two ints give integer division, and the decimal part is dropped. If one side is a double, the result is a double. In the third line the cast comes after the division, so it is too late.

**⭐ P110. Predict the output: Order of static block, instance block and constructor**
```java
class Parent {
    static {
        System.out.println("Parent static block");
    }

    {
        System.out.println("Parent instance block");
    }

    Parent() {
        System.out.println("Parent constructor");
    }
}

class Child extends Parent {
    static {
        System.out.println("Child static block");
    }

    {
        System.out.println("Child instance block");
    }

    Child() {
        System.out.println("Child constructor");
    }
}

public class Main {
    public static void main(String[] args) {
        new Child();
        System.out.println("---");
        new Child();
    }
}
```
**Output:**

```
Parent static block
Child static block
Parent instance block
Parent constructor
Child instance block
Child constructor
---
Parent instance block
Parent constructor
Child instance block
Child constructor
```
**Why:** Static blocks run only once, when the class is loaded, and the parent goes first. For every new object, the parent instance block and constructor run first, and then the child ones.

**P111. Predict the output: HashSet of a custom object without equals and hashCode**
```java
import java.util.*;

class Person {
    String name;

    Person(String name) {
        this.name = name;
    }
}

class SmartPerson {
    String name;

    SmartPerson(String name) {
        this.name = name;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (o == null || getClass() != o.getClass()) {
            return false;
        }
        return Objects.equals(name, ((SmartPerson) o).name);
    }

    @Override
    public int hashCode() {
        return Objects.hash(name);
    }
}

public class Main {
    public static void main(String[] args) {
        Set<Person> people = new HashSet<>();
        people.add(new Person("Amit"));
        people.add(new Person("Amit"));
        System.out.println(people.size());

        Set<SmartPerson> smartPeople = new HashSet<>();
        smartPeople.add(new SmartPerson("Amit"));
        smartPeople.add(new SmartPerson("Amit"));
        System.out.println(smartPeople.size());
    }
}
```
**Output:**
```
2
1
```
**Why:** Without equals and hashCode, Java uses the object address, so two Person objects with the same name are different. After I write both methods, the two objects are equal and the set keeps only one.

**P112. Predict the output: Optional.of(null)**
```java
import java.util.*;

public class Main {
    public static void main(String[] args) {
        try {
            Optional.of(null);
        } catch (NullPointerException e) {
            System.out.println("NullPointerException");
        }
        System.out.println(Optional.ofNullable(null).isPresent());
        System.out.println(Optional.empty().orElse("default"));
    }
}
```
**Output:**
```
NullPointerException
false
default
```
**Why:** Optional.of does not accept null and throws NullPointerException right away. If the value can be null, I use Optional.ofNullable, which gives an empty Optional.

**P113. Predict the output: Reusing a stream**
```java
import java.util.stream.Stream;

public class Main {
    public static void main(String[] args) {
        Stream<String> stream = Stream.of("a", "b", "c");
        System.out.println(stream.count());
        try {
            stream.forEach(System.out::println);
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage());
        }
    }
}
```
**Output:**
```
3
stream has already been operated upon or closed
```
**Why:** A stream can be used only one time. After count() finishes, the stream is closed, and the next operation throws IllegalStateException. If I need it again, I must create a new stream.

**P114. Predict the output: Math.round with negative numbers**
```java
public class Main {
    public static void main(String[] args) {
        System.out.println(Math.round(1.5));
        System.out.println(Math.round(-1.5));
        System.out.println(Math.round(2.5));
        System.out.println(Math.round(-2.5));
    }
}
```
**Output:**
```
2
-1
3
-2
```
**Why:** Math.round(x) works like floor(x + 0.5). So a value ending in .5 always goes up toward the bigger number. That is why 1.5 gives 2, but -1.5 gives -1.

**P115. Predict the output: StringBuilder equals and reverse**
```java
public class Main {
    public static void main(String[] args) {
        StringBuilder first = new StringBuilder("madam");
        StringBuilder second = new StringBuilder("madam");
        System.out.println(first.equals(second));
        System.out.println(first.toString().equals(second.toString()));
        System.out.println(first.reverse().toString().equals("madam"));
    }
}
```
**Output:**
```
false
true
true
```
**Why:** StringBuilder does not override equals, so equals compares the references, and two different objects are not equal. I use toString().equals() to compare the text. The reverse() method changes the same object and returns it, so this is also a quick palindrome check.
