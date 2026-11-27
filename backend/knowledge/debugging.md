# Debugging method

1. Reproduce the problem with the smallest input that still fails.
2. Read the complete error message and traceback.
3. Locate the exact line and inspect the variables used there.
4. Check boundary cases: empty input, one item, duplicates, negative values, and large values.
5. Change one thing at a time and rerun tests.

A syntax error prevents parsing. A runtime error occurs while a program runs.
A logical error allows the program to run but produces an incorrect result.
Do not assume a program is correct merely because it has no syntax error.
