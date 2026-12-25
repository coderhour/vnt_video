"""c1-662: k in 1..30 that are never the number of zeros of n!. Answer 6 (index 2, C). Variant 1..60 -> 11."""
import json, os
from math import factorial

CHOICES, IDX = [4, 5, 6, 7, 8], 2
def tz(n):
    s = str(factorial(n)); return len(s) - len(s.rstrip("0"))
def v5(m):
    k = 0
    while m % 5 == 0: m //= 5; k += 1
    return k
Z = {n: tz(n) for n in range(1, 301)}                 # real factorials
for n in range(2, 301):                               # changes only at multiples of 5, always up, by the number of fives
    assert Z[n] - Z[n - 1] == v5(n)
missing = lambda K: [k for k in range(1, K + 1) if k not in Z.values()]
assert Z[300] > 60                                    # counts never fall, so n <= 300 settles k <= 60
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
S = {s["id"]: s["lines"] for s in N["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
w = lambda n: ONES[n] if n < 20 else TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")

m30 = missing(30)
assert m30 == [5, 11, 17, 23, 29, 30] and len(m30) == CHOICES[IDX]
assert S["sol1-count"][0] == "The counts we skipped: " + ", ".join(map(w, m30[:-1])) + " and " + w(m30[-1]) + "."
# solution 1
assert (Z[5], Z[10], Z[20], Z[24], Z[25]) == (1, 2, 4, 4, 6)
assert (Z[49], Z[50], Z[74], Z[75], Z[99], Z[100]) == (10, 12, 16, 18, 22, 24)
assert (Z[124], Z[125]) == (28, 31)
assert all(v5(m) == 1 for m in range(5, 126, 5) if m % 25)
assert all(v5(m) >= 2 for m in range(25, 301, 25))
# solution 2
assert 120 // 5 == 24 and sum(v5(m) - 1 for m in range(5, 121, 5)) == 4 and Z[120] == 28
w3 = lambda n: "one hundred" if n == 100 else w(n)
ex = [m for m in range(5, 121, 5) if v5(m) > 1]
assert "each of " + ", ".join(map(w3, ex[:-1])) + " and " + w3(ex[-1]) + "." in S["sol2"][2]
new = {Z[m] for m in range(5, 121, 5)}
assert len(new) == 24 and min(new) == 1 and max(new) == 28 and 30 - 24 == 6
# traps
assert len([k for k in m30 if k not in (29, 30)]) == CHOICES[0]           # A: no jump at 125
assert len([m for m in range(25, 126, 25)]) == CHOICES[1]                 # B: one skip per multiple of 25
assert len(m30) - 2 + 3 == CHOICES[3] and Z[124] + 3 == 31                # D: jump of three = three skips
assert len(set(m30) | {28, 31}) == CHOICES[4] and {28, 31} <= set(Z.values())   # E: both ends too
# variant
m60 = missing(60)
assert len(m60) == 11 and S["variant-answer"][-1] == "Check the skips: " + ", ".join(map(w, m60)) + "."
assert (245 // 5, 245 // 25, 245 // 125) == (49, 9, 1) and 49 + 9 + 1 == 59 == Z[245] and Z[249] == 59
assert v5(250) == 3 and Z[250] == 62 and len({Z[m] for m in range(5, 246, 5)}) == 49 and 60 - 49 == 11
print("ok:", m30, "->", len(m30), "| variant", m60, "->", len(m60))
