# Search and Sorting

Linear search examines each element and takes O(n) time. It does not require sorted input.

Binary search repeatedly divides a sorted search space in half. It takes O(log n) time and O(1) auxiliary space in its iterative form.

Bubble sort repeatedly swaps adjacent inverted values. It is O(n^2) time and O(1) extra space. An early-exit optimization can make a nearly sorted input faster.

Insertion sort builds a sorted prefix one element at a time. It is efficient for small or nearly sorted arrays, with O(n^2) worst-case time and O(1) extra space.

Selection sort repeatedly selects the minimum remaining value. It always performs O(n^2) comparisons and uses O(1) extra space.

Merge sort divides the array, sorts halves, and merges them. It takes O(n log n) time and usually O(n) auxiliary space.

Quick sort partitions around a pivot. It averages O(n log n) time with O(log n) recursion depth, but an unbalanced pivot can cause O(n^2) worst-case behavior.
