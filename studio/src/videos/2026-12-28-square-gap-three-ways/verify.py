"""Verify every number in 2026-12-28-square-gap-three-ways.

Question (amc_practice_amc10_number_theory_template:c4-107): how many n <= 200 are x^2 - y^2 with integers
x > y > 0 in exactly 3 ways? Choices 17, 19, 28, 34, 40; answer 17 (A, index 0).
"""
import json
from collections import Counter, defaultdict
from pathlib import Path

N = 200
CHOICES = [17, 19, 28, 34, 40]

# ---- brute force over (x, y) ----
reps = defaultdict(list)
for x in range(1, 102):                       # smallest value for x is 2x - 1 <= 200, so x <= 100
    for y in range(1, x):
        if x * x - y * y <= N:
            reps[x * x - y * y].append((x, y))
ways = Counter({n: len(r) for n, r in reps.items()})
three = [n for n in range(1, N + 1) if ways[n] == 3]
assert three == [45, 48, 63, 72, 75, 80, 99, 112, 117, 128, 147, 153, 171, 175, 176, 180, 200]
assert len(three) == 17 and CHOICES.index(17) == 0


def pairs(n, ties=False, parity=True):
    return [(d, n // d) for d in range(1, n + 1) if n % d == 0 and (d < n // d or ties and d * d == n)
            and (not parity or (n // d - d) % 2 == 0)]


# ---- hook ----
assert sorted(reps[45]) == [(7, 2), (9, 6), (23, 22)]
assert (7**2, 2**2, 9**2, 6**2, 23**2, 22**2) == (49, 4, 81, 36, 529, 484)
assert [(x - y, x + y) for x, y in sorted(reps[45])] == [(5, 9), (3, 15), (1, 45)]
assert all(ways[n] == len(pairs(n)) for n in range(1, N + 1))

# ---- Solution 1: gap rows ----
rows = {g: [g * s for s in range(g + 2, N + 1, 2) if g * s <= N] for g in range(1, 20)}
rows = {g: r for g, r in rows.items() if r}
assert sorted(rows) == list(range(1, 14)) and 14 * 16 == 224
assert rows[1] == list(range(3, 200, 2)) and rows[2] == list(range(8, 201, 4))
assert rows[3] == [3 * s for s in range(5, 66, 2)] and rows[13] == [13 * 15] == [195]
assert Counter(n for r in rows.values() for n in r) == ways
assert (ways[15], ways[45], ways[96], ways[192]) == (2, 3, 4, 5) and max(ways.values()) == 5
lens = [len(rows[g]) for g in sorted(rows)]
assert all(a > b for a, b in zip(lens, lens[1:]))        # each row is shorter than the one before
per_row = [sum(20 * k < n <= 20 * k + 20 for n in three) for k in range(10)]   # 20-wide chart
assert per_row == [0, 0, 2, 4, 1, 2, 1, 2, 4, 1] and sum(per_row) == 17
print("gap rows (first, last, length):", {g: (r[0], r[-1], len(r)) for g, r in rows.items()})

# ---- Solution 2: three families ----
assert all(ways[n] == 0 for n in range(2, N + 1, 4))
odd = [n for n in three if n % 2]
nine, tf, fn = [9 * p for p in (5, 7, 11, 13, 17, 19)], [25 * 3, 25 * 7], [49 * 3]
assert (len(nine), len(tf), len(fn)) == (6, 2, 1) and sorted(nine + tf + fn) == odd and len(odd) == 9
assert all(pairs(n) == pairs(n, parity=False) for n in range(1, N + 1, 2))
assert min(9 * 23, 25 * 11, 49 * 5, 121 * 3, 3**5) > N and 3**5 == 243 and len(pairs(243)) == 3
ms = [m for m in range(1, 51) if len(pairs(m, parity=False)) == 3]
assert ms == [12, 18, 20, 28, 32, 44, 45, 50] == sorted(
    [4 * p for p in (3, 5, 7, 11)] + [9 * 2, 9 * 5] + [25 * 2] + [2**5])
assert [4 * m for m in ms] == [n for n in three if n % 4 == 0] == [48, 72, 80, 112, 128, 176, 180, 200]
assert pairs(32, parity=False) == [(1, 32), (2, 16), (4, 8)] and 9 + 8 == 17
assert min(4 * 13, 9 * 7, 25 * 3, 49 * 2) > 50

# ---- traps ----
tie = [n for n in range(1, N + 1) if len(pairs(n, ties=True)) == 3]                    # B: y = 0 allowed
assert len(tie) == 19 and sorted(set(tie) - set(three)) == [64, 81] and set(three) <= set(tie)
assert pairs(81, ties=True) == [(1, 81), (3, 27), (9, 9)] and pairs(64, ties=True) == [(2, 32), (4, 16), (8, 8)]
assert sum(w >= 3 for w in ways.values()) == 28 == 17 + 10 + 1                          # C: three or more
assert [sum(w == k for w in ways.values()) for k in (3, 4, 5)] == [17, 10, 1]
assert sum(len(pairs(n, parity=False)) == 3 for n in range(1, N + 1)) == 28             # C: matching rule forgotten
assert pairs(12, parity=False) == [(1, 12), (2, 6), (3, 4)] and pairs(12) == [(2, 6)]
assert 2 * 17 == 34 and 34 > 28 and 40 > 28                                            # D doubled, E too many

# ---- variant: exactly FOUR ways, 1..150 ----
four = [n for n in range(1, 151) if ways[n] == 4]
assert four == [96, 105, 120, 135, 144] and [4 * m for m in (24, 30, 36)] == [96, 120, 144]
assert pairs(105) == [(1, 105), (3, 35), (5, 21), (7, 15)] and pairs(135) == [(1, 135), (3, 45), (5, 27), (9, 15)]
assert pairs(24, parity=False) == [(1, 24), (2, 12), (3, 8), (4, 6)]
assert pairs(30, parity=False) == [(1, 30), (2, 15), (3, 10), (5, 6)]
assert pairs(36, ties=True, parity=False) == [(1, 36), (2, 18), (3, 12), (4, 9), (6, 6)]
assert [3, 4, 5, 6, 7].index(len(four)) == 2

# ---- narration contract ----
nar = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(nar["captions"]) <= set(lines)

print("answer:", len(three), "variant:", len(four), "lines:", len(lines))
print("all checks pass")
