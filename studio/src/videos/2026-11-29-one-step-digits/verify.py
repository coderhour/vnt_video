"""Verify amc_practice_amc8_counting_template:c1-707 (step numbers) and every number the narration states."""
import json, subprocess
from itertools import product

def walks(first, lo, hi, n=4, check=None):
    """All digit strings: first digit in `first`, n digits, each step +-1, every digit in [lo, hi]."""
    out = []
    for f in first:
        for p in product([1, -1], repeat=n - 1):
            ds = [f]
            for s in p:
                ds.append(ds[-1] + s)
            if (check or (lambda d: all(lo <= x <= hi for x in d)))(ds):
                out.append(tuple(ds))
    return out

# --- brute force over all four-digit numbers ---
brute = [n for n in range(1000, 10000)
         if all(abs(int(a) - int(b)) == 1 for a, b in zip(str(n), str(n)[1:]))]
assert len(brute) == 61
assert 3454 in brute
assert len(walks(range(1, 10), 0, 9)) == 61

# bank choices / correct index
q = json.loads(subprocess.run(
    ["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
     "amc_practice_amc8_counting_template:c1-707"], capture_output=True, text=True, check=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [56, 61, 64, 69, 72]
assert choices[q["correct_index"]] == 61

# --- Solution 1: by first digit ---
assert 2 * 2 * 2 == 8
per = {d: len(walks([d], 0, 9)) for d in range(1, 10)}
assert per == {1: 6, 2: 7, 3: 8, 4: 8, 5: 8, 6: 8, 7: 7, 8: 6, 9: 3}
assert 3 - 3 == 0 and 3 + 3 == 6 and 6 + 3 == 9          # middle digits never escape
assert 4 * 8 == 32
# start 1: down,down -> 1,0,-1 ; kills 2 patterns
bad1 = [p for p in product([1, -1], repeat=3) if p[:2] == (-1, -1)]
assert len(bad1) == 2 and 8 - 2 == 6
assert 1 - 1 - 1 == -1
# start 2: only down,down,down reaches -1
assert 2 - 3 == -1 and 8 - 1 == 7
# start 7: only up,up,up hits 10
assert 7 + 3 == 10
# start 8: up,up then anything -> 10
assert 8 + 2 == 10 and 8 - 2 == 6
# start 9: first move up (4 patterns) + down,up,up (1) = 5 broken, 3 left
assert 9 + 1 == 10 and 9 - 1 + 2 == 10 and 4 + 1 == 5 and 8 - 5 == 3
assert 6 + 7 + 7 + 6 + 3 == 29 and 32 + 29 == 61

# --- Solution 2: step table ---
def table(lo, hi, first, rows=4):
    r = [1 if (d in first) else 0 for d in range(lo, hi + 1)]
    out = [r]
    for _ in range(rows - 1):
        r = [(r[i - 1] if i > 0 else 0) + (r[i + 1] if i + 1 < len(r) else 0) for i in range(len(r))]
        out.append(r)
    return out
T = table(0, 9, range(1, 10))
assert T[0] == [0, 1, 1, 1, 1, 1, 1, 1, 1, 1]
assert T[1] == [1, 1, 2, 2, 2, 2, 2, 2, 2, 1]
assert T[2] == [1, 3, 3, 4, 4, 4, 4, 4, 3, 2]
assert T[3] == [3, 4, 7, 7, 8, 8, 8, 7, 6, 3]
assert sum(T[3]) == 61
# row four = count by last digit
from collections import Counter
last = Counter(w[-1] for w in walks(range(1, 10), 0, 9))
assert [last[d] for d in range(10)] == T[3]

# --- Traps (as spoken) ---
assert 9 * 8 == 72                                            # no range check at all
assert (9, 10, 11, 10) in walks([9], -99, 99)                 # example spoken
assert len(walks(range(1, 10), 0, 10**9)) == 69               # only guard the bottom edge
assert len(walks(range(1, 10), 0, 9, check=lambda d: 0 <= d[-1] <= 9)) == 64  # only check last digit
assert (1, 0, -1, 0) in walks([1], 0, 9, check=lambda d: 0 <= d[-1] <= 9)    # counted by that mistake
assert (1, 0, -1, 0) not in walks([1], 0, 9)
assert len(walks(range(1, 10), 1, 9)) == 56                   # zero kept out
assert 1010 in brute

# --- Variant: only digits 1..5 ---
V = table(1, 5, range(1, 6))
assert V[0] == [1, 1, 1, 1, 1]
assert V[1] == [1, 2, 2, 2, 1]
assert V[2] == [2, 3, 4, 3, 2]
assert V[3] == [3, 6, 6, 6, 3]
vbrute = [n for n in range(1000, 10000) if set(str(n)) <= set("12345")
          and all(abs(int(a) - int(b)) == 1 for a, b in zip(str(n), str(n)[1:]))]
assert len(vbrute) == sum(V[3]) == 24

print("all checks pass: answer 61 (choice B), variant 24")
