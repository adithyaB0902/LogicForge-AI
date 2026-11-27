# Data Structures

An array stores elements in contiguous memory and provides constant-time indexed access. Inserting or deleting from the middle may require shifting elements, so it is often O(n).

Linked lists store nodes with references to the next node. Traversal is O(n), while insertion at the head is O(1). Linked lists use extra memory for pointers and lose cache locality.

Stacks use LIFO behavior. They support push and pop in O(1). Typical uses include expression evaluation, undo actions, recursion, and backtracking.

Queues use FIFO behavior. Simple queues support enqueue and dequeue in O(1). Circular arrays and deques avoid unnecessary shifting.

Hash tables provide average O(1) lookup, insertion, and deletion. Chained collision resolution stores multiple entries in buckets. Open addressing searches for another available slot.

Trees organize hierarchical data. A balanced binary search tree provides O(log n) search, insertion, and deletion. An unbalanced tree may degrade to O(n).

Heaps maintain an ordering invariant: the minimum or maximum remains at the root. Heap operations are O(log n), and heap sort uses O(n log n) time.
