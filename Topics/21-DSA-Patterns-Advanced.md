# 21 — DSA Patterns: Trees, Graphs & DP

> **How to use this page:** Read Part 1 slowly and understand it. Then practise the Part 2 answers by saying them out loud.

---

## Part 1: Understand the topic

### 1. Linked list patterns

A linked list is a chain of nodes. Each node holds a value and a pointer to the next node. The last node points to null. You cannot jump to index 5 like an array. You must walk from the head.

**Reverse a linked list (iterative).** You keep three pointers: prev, curr and next. At each step, you save the next, point curr back to prev, and move forward.

```java
ListNode prev = null, curr = head;
while (curr != null) {
    ListNode next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
}
return prev;
```

Time is O(n), space is O(1).

**Detect a cycle (Floyd's algorithm).** Use a slow pointer that moves one step and a fast pointer that moves two steps. If they meet, there is a cycle. If fast reaches null, there is no cycle. To find the start of the cycle, move one pointer back to the head and walk both one step at a time. They meet at the cycle start.

```java
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;
}
return false;
```

**Find the middle.** Use slow and fast. When fast reaches the end, slow is at the middle.

**Merge two sorted lists.** Use a dummy head. Compare the two fronts, attach the smaller one, and move that pointer forward. At the end, attach whatever is left.

```java
ListNode dummy = new ListNode(0), tail = dummy;
while (l1 != null && l2 != null) {
    if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
    else { tail.next = l2; l2 = l2.next; }
    tail = tail.next;
}
tail.next = (l1 != null) ? l1 : l2;
return dummy.next;
```

---

### 2. Tree basics: BFS and DFS

A binary tree has nodes where each node has at most two children, left and right. The top node is the root.

**BFS (level order traversal).** You use a Queue. Start with the root. At each step, take a node out, process it, and add its children.

```java
List<List<Integer>> result = new ArrayList<>();
Queue<TreeNode> queue = new LinkedList<>();
queue.offer(root);
while (!queue.isEmpty()) {
    int size = queue.size();
    List<Integer> level = new ArrayList<>();
    for (int i = 0; i < size; i++) {
        TreeNode node = queue.poll();
        level.add(node.val);
        if (node.left != null) queue.offer(node.left);
        if (node.right != null) queue.offer(node.right);
    }
    result.add(level);
}
```

BFS gives you the tree level by level. It is useful for shortest path in unweighted graphs, level order questions, and finding the minimum depth.

**DFS (depth first).** There are three orders. Inorder is left, root, right. For a BST, inorder gives sorted output. Preorder is root, left, right. It is useful for copying a tree. Postorder is left, right, root. It is useful for deleting a tree or computing sizes bottom-up.

```java
void inorder(TreeNode node) {
    if (node == null) return;
    inorder(node.left);
    process(node.val);
    inorder(node.right);
}
```

**Height of a tree.** The height is the longest path from the root to a leaf. It is `1 + max(height(left), height(right))`. Base case: null returns 0 or -1, depending on the definition.

```java
int height(TreeNode node) {
    if (node == null) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}
```

**Check if balanced.** A tree is balanced if for every node, the height difference of its left and right subtrees is at most 1. A naive way checks the height at every node, which is O(n²). A better way computes the height bottom-up and returns -1 as soon as an imbalance is found.

```java
int check(TreeNode node) {
    if (node == null) return 0;
    int left = check(node.left);
    if (left == -1) return -1;
    int right = check(node.right);
    if (right == -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
}
```

---

### 3. BST patterns

A Binary Search Tree has a rule: for every node, all values in the left subtree are smaller, and all values in the right subtree are bigger. This gives O(log n) search, insert and delete on average, but O(n) in the worst case if the tree becomes a straight line.

**Validate a BST.** Pass a valid range (min, max) down. For the root, the range is negative infinity to positive infinity. When you go left, the max becomes the current node's value. When you go right, the min becomes the current node's value.

```java
boolean isValid(TreeNode node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return isValid(node.left, min, node.val) && isValid(node.right, node.val, max);
}
```

**Kth smallest.** Do an inorder traversal. The kth element you visit is the answer, because inorder on a BST is sorted.

**Lowest Common Ancestor (LCA) in a BST.** If both values are smaller than the current node, go left. If both are bigger, go right. Otherwise the current node is the LCA.

```java
TreeNode lca(TreeNode root, TreeNode p, TreeNode q) {
    while (root != null) {
        if (p.val < root.val && q.val < root.val) root = root.left;
        else if (p.val > root.val && q.val > root.val) root = root.right;
        else return root;
    }
    return null;
}
```

For a general binary tree (not BST), LCA uses recursion: search left and right. If both return non-null, the current node is the LCA. If only one returns non-null, return that one.

---

### 4. Graph basics

A graph has nodes (vertices) and edges. It can be directed or undirected, weighted or unweighted.

**Adjacency list.** The most common way to store a graph in Java. You use a `Map<Integer, List<Integer>>` or a `List<List<Integer>>`.

```java
Map<Integer, List<Integer>> graph = new HashMap<>();
for (int[] edge : edges) {
    graph.computeIfAbsent(edge[0], k -> new ArrayList<>()).add(edge[1]);
    graph.computeIfAbsent(edge[1], k -> new ArrayList<>()).add(edge[0]);
}
```

**BFS for shortest path (unweighted).** Use a Queue and a visited set. BFS explores level by level, so the first time you reach a node, that is the shortest path.

```java
Queue<Integer> queue = new LinkedList<>();
Set<Integer> visited = new HashSet<>();
queue.offer(start);
visited.add(start);
int distance = 0;
while (!queue.isEmpty()) {
    int size = queue.size();
    for (int i = 0; i < size; i++) {
        int node = queue.poll();
        if (node == target) return distance;
        for (int neighbor : graph.getOrDefault(node, List.of())) {
            if (visited.add(neighbor)) {
                queue.offer(neighbor);
            }
        }
    }
    distance++;
}
```

**DFS for connected components.** Start from an unvisited node, run DFS to mark all reachable nodes, then increment the count.

```java
int components = 0;
boolean[] visited = new boolean[n];
for (int i = 0; i < n; i++) {
    if (!visited[i]) {
        dfs(graph, i, visited);
        components++;
    }
}
```

**Cycle detection in a directed graph.** Use three states: unvisited, in-progress, and done. If you visit a node that is in-progress, there is a cycle.

**Cycle detection in an undirected graph.** During DFS, if you visit a neighbor that is already visited and it is not the parent, there is a cycle.

---

### 5. Topological sort

Topological sort gives an ordering of nodes where every edge goes from earlier to later. It works only on a Directed Acyclic Graph (DAG). If there is a cycle, topological sort is not possible.

Use it when the question says "order of tasks", "prerequisites", "dependencies", or "build order".

**Kahn's algorithm (BFS).** Count the in-degree (number of incoming edges) of every node. Add all nodes with in-degree 0 to a queue. Process the queue: for each node, reduce the in-degree of its neighbors. If a neighbor's in-degree becomes 0, add it to the queue. If the result has fewer nodes than the total, there is a cycle.

```java
int[] inDegree = new int[numCourses];
Map<Integer, List<Integer>> graph = new HashMap<>();
for (int[] pre : prerequisites) {
    graph.computeIfAbsent(pre[1], k -> new ArrayList<>()).add(pre[0]);
    inDegree[pre[0]]++;
}

Queue<Integer> queue = new LinkedList<>();
for (int i = 0; i < numCourses; i++) {
    if (inDegree[i] == 0) queue.offer(i);
}

List<Integer> order = new ArrayList<>();
while (!queue.isEmpty()) {
    int node = queue.poll();
    order.add(node);
    for (int neighbor : graph.getOrDefault(node, List.of())) {
        if (--inDegree[neighbor] == 0) queue.offer(neighbor);
    }
}

return order.size() == numCourses;
```

This is the classic "Course Schedule" problem.

---

### 6. Dynamic Programming: the idea

Dynamic Programming (DP) is for problems where you make choices, and the choices have overlapping subproblems. The idea is: solve each subproblem once, store the result, and reuse it.

A problem is a DP problem when it has two things. First, **optimal substructure**: the best answer to the big problem comes from the best answers to smaller problems. Second, **overlapping subproblems**: the same smaller problems appear again and again. For example, in fibonacci, `fib(5)` calls `fib(4)` and `fib(3)`, and `fib(4)` also calls `fib(3)`. Without DP, you compute `fib(3)` many times.

**Memoization (top-down).** Write the recursion naturally, but before computing, check if the answer is already stored. If yes, return it. If no, compute it and store it. This uses a map or an array as cache.

```java
int[] memo = new int[n + 1];
Arrays.fill(memo, -1);

int fib(int n) {
    if (n <= 1) return n;
    if (memo[n] != -1) return memo[n];
    memo[n] = fib(n - 1) + fib(n - 2);
    return memo[n];
}
```

**Tabulation (bottom-up).** Fill a table from the smallest subproblem to the biggest. No recursion, no stack overflow risk.

```java
int[] dp = new int[n + 1];
dp[0] = 0;
dp[1] = 1;
for (int i = 2; i <= n; i++) {
    dp[i] = dp[i - 1] + dp[i - 2];
}
return dp[n];
```

Both give the same result. Memoization is easier to write. Tabulation is usually faster because it avoids recursion overhead.

**How to identify a DP problem.** The question asks for the minimum, maximum, number of ways, or "can you reach" something. You have choices at each step, and the choices lead to smaller problems. Brute force would try all possibilities, and many subproblems repeat. If you see these signs, think DP.

---

### 7. Classic DP problems

**Climbing stairs.** You can take 1 or 2 steps. How many ways to reach step n? The state is `dp[i]` = number of ways to reach step i. The transition is `dp[i] = dp[i-1] + dp[i-2]`. This is exactly fibonacci.

```java
int climbStairs(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}
```

**Coin change.** Given coins and a target amount, find the minimum number of coins. The state is `dp[i]` = minimum coins to make amount i. The transition is `dp[i] = min(dp[i], dp[i - coin] + 1)` for every coin.

```java
int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1);
dp[0] = 0;
for (int i = 1; i <= amount; i++) {
    for (int coin : coins) {
        if (coin <= i && dp[i - coin] + 1 < dp[i]) {
            dp[i] = dp[i - coin] + 1;
        }
    }
}
return dp[amount] > amount ? -1 : dp[amount];
```

**Longest Common Subsequence (LCS).** Given two strings, find the longest subsequence that appears in both. The state is `dp[i][j]` = LCS of the first i characters of s1 and the first j characters of s2. If `s1[i-1] == s2[j-1]`, then `dp[i][j] = dp[i-1][j-1] + 1`. Otherwise, `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`.

```java
int[][] dp = new int[m + 1][n + 1];
for (int i = 1; i <= m; i++) {
    for (int j = 1; j <= n; j++) {
        if (s1.charAt(i - 1) == s2.charAt(j - 1)) {
            dp[i][j] = dp[i - 1][j - 1] + 1;
        } else {
            dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
        }
    }
}
return dp[m][n];
```

**0/1 Knapsack.** You have items with weight and value. You can take each item once. Find the maximum value within a weight limit. The state is `dp[i][w]` = max value using the first i items with capacity w. For each item, you either skip it (`dp[i-1][w]`) or take it (`dp[i-1][w - weight[i]] + value[i]`).

```java
int[][] dp = new int[n + 1][capacity + 1];
for (int i = 1; i <= n; i++) {
    for (int w = 0; w <= capacity; w++) {
        dp[i][w] = dp[i - 1][w];
        if (weight[i - 1] <= w) {
            dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weight[i - 1]] + value[i - 1]);
        }
    }
}
return dp[n][capacity];
```

For all these, the key is to define the state clearly, write the transition, and handle the base cases.

---

### 8. Greedy approach

A greedy algorithm picks the best local choice at each step, hoping it leads to the global best. It works when the problem has the **greedy choice property**: choosing the locally optimal option always leads to a globally optimal solution.

**When greedy works vs when it does not.** Greedy works for interval scheduling (pick the one that ends earliest), activity selection, and jump game (always jump as far as you can). Greedy does NOT work for 0/1 knapsack (taking the highest value-per-weight item greedily can miss the optimal combination) or coin change with arbitrary denominations (greedy works for standard denominations like 1, 5, 10, 25 but not for arbitrary ones like 1, 3, 4 with target 6).

**Interval scheduling / merge intervals.** Sort by start time. Walk through, and if the current interval overlaps the previous one, merge them.

```java
Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
List<int[]> merged = new ArrayList<>();
merged.add(intervals[0]);
for (int i = 1; i < intervals.length; i++) {
    int[] last = merged.get(merged.size() - 1);
    if (intervals[i][0] <= last[1]) {
        last[1] = Math.max(last[1], intervals[i][1]);
    } else {
        merged.add(intervals[i]);
    }
}
```

**Jump game.** At each index you can jump up to `nums[i]` steps. Can you reach the last index? Track the farthest you can reach. If you ever reach a position beyond farthest, you are stuck.

```java
int farthest = 0;
for (int i = 0; i < nums.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + nums[i]);
}
return true;
```

**Greedy vs DP.** If you can prove the greedy choice is always safe, use greedy because it is simpler and faster. If you are not sure, use DP because it considers all possibilities.

---

### 9. Backtracking

Backtracking explores all possible choices, but it prunes branches that cannot lead to a valid answer. It is "try, check, undo". The template is: at each step, try all options. If the option is valid, go deeper. After coming back, undo the choice.

```java
void backtrack(List<List<Integer>> result, List<Integer> current, int[] nums, int start) {
    result.add(new ArrayList<>(current));
    for (int i = start; i < nums.length; i++) {
        current.add(nums[i]);
        backtrack(result, current, nums, i + 1);
        current.remove(current.size() - 1);
    }
}
```

This template generates all subsets. For permutations, you use a `boolean[] used` instead of a `start` index. For combinations, you pass a remaining count.

**N-Queens concept.** Place N queens on an N×N board so that no two queens attack each other. At each row, try every column. Check if the column, the left diagonal and the right diagonal are free. If yes, place the queen and move to the next row. If no valid column, backtrack.

**Subsets vs permutations vs combinations.** Subsets: order does not matter, use `start` to avoid duplicates. Permutations: order matters, use `used[]` to track which items are taken. Combinations: like subsets but with a fixed size k.

---

### 10. Matrix patterns

A matrix (2D grid) is a graph where each cell connects to its 4 neighbors (up, down, left, right). Many tree and graph patterns work here.

**Number of islands.** Given a grid of '1' (land) and '0' (water), count the groups of connected land. For each unvisited '1', run BFS or DFS to mark all connected land as visited. Each time you start a new BFS, increment the count.

```java
int numIslands(char[][] grid) {
    int count = 0;
    for (int i = 0; i < grid.length; i++) {
        for (int j = 0; j < grid[0].length; j++) {
            if (grid[i][j] == '1') {
                dfs(grid, i, j);
                count++;
            }
        }
    }
    return count;
}

void dfs(char[][] grid, int i, int j) {
    if (i < 0 || i >= grid.length || j < 0 || j >= grid[0].length || grid[i][j] != '1') return;
    grid[i][j] = '0';
    dfs(grid, i, j + 1);
    dfs(grid, i, j - 1);
    dfs(grid, i + 1, j);
    dfs(grid, i - 1, j);
}
```

**Rotate a matrix 90 degrees clockwise.** First transpose the matrix (swap rows and columns), then reverse each row. This is O(n²) time and O(1) space.

```java
int n = matrix.length;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++) {
        int temp = matrix[i][j];
        matrix[i][j] = matrix[j][i];
        matrix[j][i] = temp;
    }
for (int[] row : matrix) {
    int l = 0, r = n - 1;
    while (l < r) { int t = row[l]; row[l++] = row[r]; row[r--] = t; }
}
```

**BFS on a grid for shortest path.** Use BFS with a queue of `int[]{row, col}` and a visited array. It finds the shortest path in an unweighted grid.

The direction array `int[][] dirs = {{0,1},{0,-1},{1,0},{-1,0}}` makes the code clean.

---

### 11. How to pick the right pattern

When you see a problem, ask yourself these questions.

Is the input **sorted**, or can I sort it? → Think **binary search** or **two pointers**.

Does it ask about a **contiguous subarray or substring**? → Think **sliding window** or **prefix sum**.

Does it ask about **pairs or duplicates**? → Think **HashMap** or **HashSet**.

Does it ask about the **shortest path in an unweighted graph or grid**? → Think **BFS**.

Does it involve **dependencies or ordering**? → Think **topological sort**.

Does it ask for the **minimum, maximum, number of ways, or can you reach** something, and you have choices at each step? → Think **DP**.

Does it ask to **generate all** valid combinations, permutations or subsets? → Think **backtracking**.

Does it involve a **linked list**? → Think **two pointers (slow/fast)** or **reverse**.

Does it involve a **tree**? → Think **DFS** (recursion) or **BFS** (queue).

Does picking the **local best always give the global best**? → Think **greedy**.

Does it need something in **sorted order at all times**? → Think **heap (PriorityQueue)** or **TreeMap**.

If you are stuck, start with brute force and see which pattern can optimize it.

---

## Part 2: Questions & Answers

> ⭐ = asked most often. Learn these first.

**⭐ Q1. Reverse a linked list.**

Use three pointers: prev, curr, next. At each step, save the next, reverse the link, and move forward.

```java
ListNode prev = null, curr = head;
while (curr != null) {
    ListNode next = curr.next;
    curr.next = prev;
    prev = curr;
    curr = next;
}
return prev;
```

Time O(n), space O(1).

**⭐ Q2. Detect a cycle in a linked list.**

Use Floyd's slow and fast pointer. Slow moves one step, fast moves two. If they meet, there is a cycle.

```java
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
    if (slow == fast) return true;
}
return false;
```

Time O(n), space O(1).

**Q3. Find the middle of a linked list.**

Use slow and fast. When fast reaches the end, slow is at the middle.

```java
ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next.next;
}
return slow;
```

**Q4. Merge two sorted linked lists.**

Use a dummy node. Compare the fronts, attach the smaller one.

```java
ListNode dummy = new ListNode(0), tail = dummy;
while (l1 != null && l2 != null) {
    if (l1.val <= l2.val) { tail.next = l1; l1 = l1.next; }
    else { tail.next = l2; l2 = l2.next; }
    tail = tail.next;
}
tail.next = (l1 != null) ? l1 : l2;
return dummy.next;
```

**⭐ Q5. Level order traversal of a binary tree.**

Use BFS with a queue. Process one level at a time by looping `queue.size()` times.

```java
List<List<Integer>> result = new ArrayList<>();
Queue<TreeNode> queue = new LinkedList<>();
queue.offer(root);
while (!queue.isEmpty()) {
    int size = queue.size();
    List<Integer> level = new ArrayList<>();
    for (int i = 0; i < size; i++) {
        TreeNode node = queue.poll();
        level.add(node.val);
        if (node.left != null) queue.offer(node.left);
        if (node.right != null) queue.offer(node.right);
    }
    result.add(level);
}
```

**Q6. Find the height of a binary tree.**

Use recursion. The height is 1 + the max of the left and right heights. Base case: null returns 0.

```java
int height(TreeNode node) {
    if (node == null) return 0;
    return 1 + Math.max(height(node.left), height(node.right));
}
```

**Q7. Check if a binary tree is balanced.**

A tree is balanced if for every node the height difference of left and right is at most 1. Compute height bottom-up and return -1 on imbalance.

```java
int check(TreeNode node) {
    if (node == null) return 0;
    int left = check(node.left);
    if (left == -1) return -1;
    int right = check(node.right);
    if (right == -1) return -1;
    if (Math.abs(left - right) > 1) return -1;
    return 1 + Math.max(left, right);
}
```

If `check(root)` returns -1, the tree is not balanced.

**⭐ Q8. Validate a Binary Search Tree.**

Pass a range (min, max) down the recursion. For the root, the range is Long.MIN_VALUE to Long.MAX_VALUE. When going left, the max becomes the node's value. When going right, the min becomes the node's value.

```java
boolean isValid(TreeNode node, long min, long max) {
    if (node == null) return true;
    if (node.val <= min || node.val >= max) return false;
    return isValid(node.left, min, node.val) && isValid(node.right, node.val, max);
}
```

**Q9. Find the kth smallest element in a BST.**

Do an inorder traversal. The kth element you visit is the answer, because inorder on a BST gives sorted order.

```java
int count = 0, result = 0;

void inorder(TreeNode node, int k) {
    if (node == null) return;
    inorder(node.left, k);
    count++;
    if (count == k) { result = node.val; return; }
    inorder(node.right, k);
}
```

**⭐ Q10. Lowest Common Ancestor of a BST.**

If both values are less than the current node, go left. If both are greater, go right. Otherwise the current node is the LCA.

```java
TreeNode lca(TreeNode root, TreeNode p, TreeNode q) {
    while (root != null) {
        if (p.val < root.val && q.val < root.val) root = root.left;
        else if (p.val > root.val && q.val > root.val) root = root.right;
        else return root;
    }
    return null;
}
```

For a general binary tree, use recursion: search both subtrees, and if both return non-null, the current node is the LCA.

**⭐ Q11. Number of islands.**

For each unvisited '1', run DFS to mark all connected land. Each new DFS start is one island.

```java
int numIslands(char[][] grid) {
    int count = 0;
    for (int i = 0; i < grid.length; i++) {
        for (int j = 0; j < grid[0].length; j++) {
            if (grid[i][j] == '1') {
                dfs(grid, i, j);
                count++;
            }
        }
    }
    return count;
}

void dfs(char[][] grid, int i, int j) {
    if (i < 0 || i >= grid.length || j < 0 || j >= grid[0].length || grid[i][j] != '1') return;
    grid[i][j] = '0';
    dfs(grid, i, j + 1);
    dfs(grid, i, j - 1);
    dfs(grid, i + 1, j);
    dfs(grid, i - 1, j);
}
```

**⭐ Q12. Course Schedule (can you finish all courses?).**

This is cycle detection in a directed graph. Use topological sort (Kahn's algorithm). If the sorted result has fewer nodes than the total courses, there is a cycle and you cannot finish.

```java
int[] inDegree = new int[numCourses];
Map<Integer, List<Integer>> graph = new HashMap<>();
for (int[] pre : prerequisites) {
    graph.computeIfAbsent(pre[1], k -> new ArrayList<>()).add(pre[0]);
    inDegree[pre[0]]++;
}
Queue<Integer> queue = new LinkedList<>();
for (int i = 0; i < numCourses; i++) {
    if (inDegree[i] == 0) queue.offer(i);
}
int count = 0;
while (!queue.isEmpty()) {
    int node = queue.poll();
    count++;
    for (int neighbor : graph.getOrDefault(node, List.of())) {
        if (--inDegree[neighbor] == 0) queue.offer(neighbor);
    }
}
return count == numCourses;
```

**Q13. Find the shortest path in an unweighted graph.**

Use BFS. The first time you reach a node is the shortest path.

```java
int bfs(Map<Integer, List<Integer>> graph, int start, int target) {
    Queue<Integer> queue = new LinkedList<>();
    Set<Integer> visited = new HashSet<>();
    queue.offer(start);
    visited.add(start);
    int distance = 0;
    while (!queue.isEmpty()) {
        int size = queue.size();
        for (int i = 0; i < size; i++) {
            int node = queue.poll();
            if (node == target) return distance;
            for (int neighbor : graph.getOrDefault(node, List.of())) {
                if (visited.add(neighbor)) queue.offer(neighbor);
            }
        }
        distance++;
    }
    return -1;
}
```

For weighted graphs, use Dijkstra's algorithm with a PriorityQueue.

**⭐ Q14. Climbing stairs.**

You can take 1 or 2 steps. The number of ways to reach step n is `dp[n] = dp[n-1] + dp[n-2]`. This is fibonacci.

```java
int climbStairs(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
        int c = a + b;
        a = b;
        b = c;
    }
    return b;
}
```

**⭐ Q15. Coin change (minimum coins).**

`dp[i]` = minimum coins to make amount i. For each amount, try every coin.

```java
int[] dp = new int[amount + 1];
Arrays.fill(dp, amount + 1);
dp[0] = 0;
for (int i = 1; i <= amount; i++) {
    for (int coin : coins) {
        if (coin <= i && dp[i - coin] + 1 < dp[i]) {
            dp[i] = dp[i - coin] + 1;
        }
    }
}
return dp[amount] > amount ? -1 : dp[amount];
```

**Q16. Longest Common Subsequence.**

`dp[i][j]` = LCS of the first i chars of s1 and first j chars of s2. If the characters match, `dp[i][j] = dp[i-1][j-1] + 1`. Otherwise, `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`.

```java
int[][] dp = new int[m + 1][n + 1];
for (int i = 1; i <= m; i++) {
    for (int j = 1; j <= n; j++) {
        if (s1.charAt(i - 1) == s2.charAt(j - 1))
            dp[i][j] = dp[i - 1][j - 1] + 1;
        else
            dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
}
return dp[m][n];
```

**Q17. 0/1 Knapsack.**

`dp[i][w]` = max value using first i items with capacity w. For each item, either skip it or take it.

```java
int[][] dp = new int[n + 1][capacity + 1];
for (int i = 1; i <= n; i++) {
    for (int w = 0; w <= capacity; w++) {
        dp[i][w] = dp[i - 1][w];
        if (weight[i - 1] <= w) {
            dp[i][w] = Math.max(dp[i][w], dp[i - 1][w - weight[i - 1]] + value[i - 1]);
        }
    }
}
return dp[n][capacity];
```

**⭐ Q18. How do you identify a DP problem?**

I look for three signs. First, the question asks for minimum, maximum, number of ways, or "can you reach". Second, at each step I have choices, and each choice leads to a smaller subproblem. Third, brute force would repeat the same subproblems. When I see this, I define the state, write the transition, and handle the base case. I decide between top-down (memoization) and bottom-up (tabulation). I usually start with top-down because it is easier to write, and convert to bottom-up if needed.

**Q19. Greedy vs DP — when to use which?**

Greedy makes the locally optimal choice at each step and never looks back. DP considers all possibilities and picks the best. Greedy works when the local optimal leads to the global optimal, like in interval scheduling or the jump game. If I am not sure, I use DP because it is always correct. Greedy is simpler and faster but can give wrong answers if the greedy property does not hold. For example, coin change with coins [1, 3, 4] and target 6: greedy picks 4+1+1 = 3 coins, but the optimal is 3+3 = 2 coins.

**⭐ Q20. Generate all subsets of an array.**

Use backtracking. At each index, choose to include or exclude the element.

```java
List<List<Integer>> result = new ArrayList<>();

void backtrack(int[] nums, int start, List<Integer> current) {
    result.add(new ArrayList<>(current));
    for (int i = start; i < nums.length; i++) {
        current.add(nums[i]);
        backtrack(nums, i + 1, current);
        current.remove(current.size() - 1);
    }
}
```

For an input [1, 2, 3], this gives [], [1], [1,2], [1,2,3], [1,3], [2], [2,3], [3].

**Q21. Generate all permutations of an array.**

Use backtracking with a `used` array. At each position, try every unused element.

```java
void permute(int[] nums, boolean[] used, List<Integer> current, List<List<Integer>> result) {
    if (current.size() == nums.length) {
        result.add(new ArrayList<>(current));
        return;
    }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true;
        current.add(nums[i]);
        permute(nums, used, current, result);
        current.remove(current.size() - 1);
        used[i] = false;
    }
}
```

**Q22. Rotate a matrix 90 degrees clockwise.**

Transpose the matrix, then reverse each row. No extra space needed.

```java
int n = matrix.length;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++) {
        int temp = matrix[i][j];
        matrix[i][j] = matrix[j][i];
        matrix[j][i] = temp;
    }
for (int[] row : matrix) {
    int l = 0, r = n - 1;
    while (l < r) { int t = row[l]; row[l++] = row[r]; row[r--] = t; }
}
```

**Q23. What is the time complexity of BFS and DFS on a graph?**

Both are O(V + E) where V is the number of vertices and E is the number of edges. BFS uses a queue and DFS uses a stack (or recursion). BFS finds the shortest path in an unweighted graph. DFS is easier to write with recursion and is better for exploring all paths.

**Q24. When would you use a PriorityQueue?**

When I need to always access the smallest or largest element efficiently. PriorityQueue gives O(log n) insert and O(1) peek. I use it for Dijkstra's shortest path, merge K sorted lists, finding the kth largest element, and scheduling problems.

```java
PriorityQueue<Integer> minHeap = new PriorityQueue<>();
PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Collections.reverseOrder());
```

**⭐ Q25. Merge intervals.**

Sort by start time. Walk through, merge overlapping intervals.

```java
Arrays.sort(intervals, (a, b) -> a[0] - b[0]);
List<int[]> merged = new ArrayList<>();
merged.add(intervals[0]);
for (int i = 1; i < intervals.length; i++) {
    int[] last = merged.get(merged.size() - 1);
    if (intervals[i][0] <= last[1]) {
        last[1] = Math.max(last[1], intervals[i][1]);
    } else {
        merged.add(intervals[i]);
    }
}
```

**Q26. Jump game — can you reach the last index?**

Track the farthest index you can reach. If you ever pass it, you are stuck.

```java
int farthest = 0;
for (int i = 0; i < nums.length; i++) {
    if (i > farthest) return false;
    farthest = Math.max(farthest, i + nums[i]);
}
return true;
```

**Q27. What is backtracking and when do you use it?**

Backtracking is a way to explore all possible solutions by trying each option, checking if it is valid, and undoing it if it is not. I use it when the question says "generate all", "find all valid", or "count all". Examples are subsets, permutations, N-queens, Sudoku solver, and word search. The time is usually exponential, but pruning makes it faster in practice.

**⭐ Q28. What is topological sort and when do you use it?**

Topological sort gives an ordering of nodes where every directed edge goes from earlier to later. I use it when the problem has dependencies: build order, task scheduling, course prerequisites. It works only on a DAG. If there is a cycle, topological sort fails, which is how I detect cycles in directed graphs. I use Kahn's algorithm with in-degrees and a queue.

**Q29. How do you detect a cycle in a directed graph?**

I use topological sort with Kahn's algorithm. If the number of processed nodes is less than the total, there is a cycle. Alternatively, I use DFS with three states: unvisited, in-progress, and done. If I visit a node that is in-progress, there is a cycle.

**Q30. What is the difference between memoization and tabulation?**

Both are DP techniques. Memoization is top-down: I write the natural recursion and cache the results. Tabulation is bottom-up: I fill a table iteratively from the smallest subproblem. Memoization is easier to write and only computes the states that are needed. Tabulation has no recursion overhead, so it is usually faster and avoids stack overflow on deep recursion. I start with memoization and convert to tabulation if performance matters.
