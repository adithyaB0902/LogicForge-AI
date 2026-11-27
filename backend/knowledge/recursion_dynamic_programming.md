# Recursion and Dynamic Programming

Recursion solves a problem using simpler instances of itself. Every recursive function needs a base case and must move toward that base case.

A recursive call stack can consume O(n) memory. Deep recursion may cause stack overflow even when iterative code would be safe.

Memoization caches results for subproblems and is top-down. Tabulation builds solutions bottom-up. Both are dynamic programming techniques.

Overlapping subproblems occur when a recursive solution repeatedly solves the same state. Optimal substructure means an optimal solution contains optimal solutions to subproblems.

Classic dynamic programming examples include Fibonacci numbers, longest common subsequence, 0/1 knapsack, and shortest paths in DAGs.
