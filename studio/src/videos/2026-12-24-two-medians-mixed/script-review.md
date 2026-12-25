# Script review: two-medians-mixed

Blind solve (own code, before opening the script): 9 (A); variant 31. (The variant was solved separately, from its spoken wording.) Agrees with the bank, the script and the variant.

1. MUST recap L1-L2: "below your target ... too few, so it can't be the median" is false: only four numbers can be below 10, yet 10 can be the median. Say "at or below".
2. NICE sol2 L2-L3: "three numbers are ten or more" is "at least three".
3. NICE sol2 L4: "The fifth and sixth are in both groups" -> spots five and six.
4. NICE sol2 L6: the fence gives the limits, not every possible value.
5. NICE variant-answer L3: at most six numbers need not fill the last six spots -> "fit in".

## Fixed
- 1: recap L1, brief recap, new asserts in verify.py.
- 2: "at least three numbers in each list".
- 3: "Spots five and six are in both groups".
- 4: "When you want both limits for a median".
- 5: "they fit in the last six spots".
