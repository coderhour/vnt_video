"""Verify 2026-12-15-gift-swap-no-trades (amc_practice_amc10_mock_test_template:c2-083)."""
import json, subprocess, itertools
from math import comb, factorial

q = json.loads(subprocess.run(["python3", ".claude/skills/math-explainer/scripts/pick_question.py", "--show",
                               "amc_practice_amc10_mock_test_template:c2-083"], capture_output=True, text=True).stdout)
choices = [int(c.strip("\\()")) for c in q["choices"]]
assert choices == [1050, 1140, 1190, 1854, 2040]

def cycles(p):
    seen, out = set(), []
    for s in range(len(p)):
        if s in seen: continue
        L, x = 0, s
        while x not in seen:
            seen.add(x); x = p[x]; L += 1
        out.append(L)
    return sorted(out)

def count(n, minlen):
    return sum(1 for p in itertools.permutations(range(n)) if min(cycles(p)) >= minlen)

# Brute force: nobody own gift (no 1-cycle), no swap (no 2-cycle)
A = {n: count(n, 3) for n in range(1, 9)}
assert A[7] == 1140 and choices[q["correct_index"]] == 1140

# Solution 1: loop sizes
assert [s for s in [[7], [3, 4]]]  # splits of 7 into parts >= 3
def parts(n, m):
    if n == 0: return [[]]
    return [[k] + r for k in range(m, n + 1) for r in parts(n - k, k)]
assert parts(7, 3) == [[3, 4], [7]]
assert 6 * 5 * 4 * 3 * 2 * 1 == 720 == factorial(6)
assert comb(7, 3) == 35 and 3 * 2 * 1 == 6 and 35 * 2 * 6 == 420
assert 720 + 420 == 1140
# by brute force, per cycle type
from collections import Counter
ct = Counter(tuple(cycles(p)) for p in itertools.permutations(range(7)))
assert ct[(7,)] == 720 and ct[(3, 4)] == 420

# Solution 2: grow the party, a_n = (n-1)a_{n-1} + (n-1)(n-2)a_{n-3}
a = {0: 1, 1: 0, 2: 0}
for n in range(3, 9):
    a[n] = (n - 1) * a[n - 1] + (n - 1) * (n - 2) * a[n - 3]
    assert a[n] == A[n]
assert a[3] == 2 and a[4] == 6
assert 4 * 6 + 12 * 0 == 24 == a[5] and 4 * 3 == 12
assert 5 * 24 + 20 * 2 == 160 == a[6] and 5 * 4 == 20
assert 6 * 5 == 30 and 6 * 160 == 960 and 30 * 6 == 180 and 960 + 180 == 1140

# Traps
der7 = sum(1 for p in itertools.permutations(range(7)) if all(p[i] != i for i in range(7)))
assert der7 == 1854 == choices[3]                    # only ban own gift
assert 30 * 3 == 90 and 960 + 90 == 1050 == choices[0]   # four people "3 ways" not 6
assert 6 * 180 == 1080 and 960 + 1080 == 2040 == choices[4]  # times six twice
assert choices[2] - 1140 == 50                       # 1190: fifty too many
# no simple slip in this script's routes gives 1190
assert 1190 not in {720 + 35 * x * y for x in range(1, 7) for y in range(1, 25)} | {960 + 30 * k for k in range(0, 10)}

# Variant: 8 people, every loop at least four -> 6300
V = count(8, 4)
assert parts(8, 4) == [[4, 4], [8]] and [3, 5] in parts(8, 3)
assert factorial(7) == 5040 and comb(8, 4) == 70 and 70 // 2 == 35
assert 35 * 6 * 6 == 1260 and 5040 + 1260 == 6300 == V
ct8 = Counter(tuple(cycles(p)) for p in itertools.permutations(range(8)))
assert ct8[(8,)] == 5040 and ct8[(4, 4)] == 1260
print("OK: answer 1140 (B), variant 6300; a_n =", a)
