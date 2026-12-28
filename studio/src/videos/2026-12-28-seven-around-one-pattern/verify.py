"""Checks for 2026-12-28-seven-around-one-pattern (amc_practice_amc10_mock_test_template:c1-617).

1..7 around a circle of 7 spots; turns are the same, mirror images differ.
Count placements where no two neighbors sum to a multiple of 3.  Answer: 24 (choice B).
Run: python3 verify.py
"""
import json
from collections import Counter
from itertools import permutations
from math import factorial
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = {"A": 12, "B": 24, "C": 48, "D": 72, "E": 144}


def good(p):
    return all((p[i - 1] + p[i]) % 3 for i in range(len(p)))


def turn(p):
    return min(p[i:] + p[:i] for i in range(len(p)))


def colors(p):
    return tuple(x % 3 for x in p)


# ---- brute force: all 7! placements at fixed spots, then merge turns ----
fixed = [p for p in permutations(range(1, 8)) if good(p)]
classes = {turn(p) for p in fixed}
assert len(classes) == 24 == CHOICES["B"]
assert set(Counter(turn(p) for p in fixed).values()) == {7}  # every placement has 7 different turns

# ---- remainders and color rules ----
assert [[n for n in range(1, 8) if n % 3 == r] for r in range(3)] == [[3, 6], [1, 4, 7], [2, 5]]
ok = {(a, b): (a + b) % 3 != 0 for a in range(3) for b in range(3)}
assert not ok[0, 0] and not ok[1, 2] and ok[1, 1] and ok[2, 2] and ok[0, 1] and ok[0, 2]
assert (4 + 5) % 3 == 0 and 4 % 3 + 5 % 3 == 3  # the brief's example row

# ---- Solution 1: pin 3 at the top ----
pinned = [p for p in fixed if p[0] == 3]
assert len(pinned) == 24
G, P = (1, 1, 1), (2, 2)
pats = Counter(colors(p) for p in pinned)
assert set(pats) == {(0, *G, 0, *P), (0, *P, 0, *G)}  # green run first or purple run first; 6 is forced
assert set(pats.values()) == {factorial(3) * factorial(2)}
assert 2 * 6 * 2 == 24

# ---- Solution 2: one color pattern up to turns (the hook) ----
assert {turn(colors(p)) for p in fixed} == {turn((*G, 0, *P, 0))}
assert factorial(3) * factorial(2) * factorial(2) == 24

# ---- Traps ----
# C 48: pin 3, then also swap 3 and 6. The swap, turned back, only trades the sides of the runs.
assert 2 * 6 * 2 * 2 == CHOICES["C"]
for p in pinned:
    q = tuple({3: 6, 6: 3}.get(x, x) for x in p)
    i = q.index(3)
    q = q[i:] + q[:i]
    assert q in pinned and colors(q) != colors(p)
# D 72: pin 3, order three pieces (6, greens, purples) freely: 6 orders instead of 2.
pieces = {"6": (0,), "G": G, "P": P}
orders = list(permutations("6GP"))
bad = [o for o in orders if not good((0, *(c for k in o for c in pieces[k])))]
assert len(orders) == 6 and len(bad) == 4
assert all("GP" in "".join(o) or "PG" in "".join(o) for o in bad)  # green touches purple in all four
assert 6 * 6 * 2 == CHOICES["D"]
# E 144: both slips.
assert 6 * 6 * 2 * 2 == CHOICES["E"]
# A 12: mirror images merged too; no placement is its own mirror.
assert all(turn(p[::-1]) != turn(p) for p in pinned)
assert len({min(turn(p), turn(p[::-1])) for p in fixed}) == 24 // 2 == CHOICES["A"]

# ---- Variant: 1..6 ----
v = {turn(p) for p in permutations(range(1, 7)) if good(p)}
assert len(v) == 8 == 2 * 2 * 2
assert all(p[3] == 6 for p in permutations(range(1, 7)) if good(p) and p[0] == 3)  # 6 straight across

# ---- examples drawn on screen (brief.md) ----
assert good((3, 1, 4, 7, 6, 2, 5)) and good((3, 1, 4, 6, 2, 5))

# ---- script limits ----
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58
assert set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)
print(f"all checks pass: answer 24 (B); variant 8; {len(lines)} lines")
