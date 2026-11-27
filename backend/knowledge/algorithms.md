# Algorithms and complexity

Big-O notation describes how resource use grows with input size n.
O(1) is constant, O(log n) logarithmic, O(n) linear, O(n log n) linearithmic,
O(n^2) quadratic, and O(2^n) exponential.

A single loop over n items is usually O(n). Two nested loops each running n times
are usually O(n^2). Consecutive loops add their costs, and the dominant term is kept.
Binary search on sorted data is O(log n). Linear search is O(n).

Space complexity describes additional memory used as input grows. Count auxiliary
structures and recursion stack space; do not automatically count the input itself
unless the question asks for total space.

For recursion, write the recurrence or count the number of calls and the work per call.
Complexity depends on input assumptions and implementation details, so explain reasoning.
