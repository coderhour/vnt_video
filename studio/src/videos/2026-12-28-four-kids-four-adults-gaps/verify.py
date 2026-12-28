"""Verify 2026-12-28-four-kids-four-adults-gaps (amc_practice_amc10_counting_template:c1-105).

Four different adults and four different kids stand in a row; every kid stands next to at least one adult.
Choices 2880, 11520, 14976, 17280, 25920; correct_index 2 (14976).
"""
import json
from itertools import combinations, permutations, product
from math import comb, factorial
from pathlib import Path

CHOICES = [2880, 11520, 14976, 17280, 25920]
CORRECT_INDEX = 2


def ok(p):
    """p: string of 'A'/'K'. Every K has an A neighbour."""
    return all(c == "A" or "A" in p[max(0, i - 1):i + 2] for i, c in enumerate(p))


def patterns(adults, kids):
    n = adults + kids
    return ["".join("K" if i in ks else "A" for i in range(n)) for ks in combinations(range(n), kids)]


def brute_people(adults, kids):
    """Every order of distinct people, checked one by one (people 0..adults-1 are adults)."""
    n = adults + kids
    return sum(all(o[i] < adults or (i and o[i - 1] < adults) or (i < n - 1 and o[i + 1] < adults) for i in range(n))
               for o in permutations(range(n)))


def shares(caps, kids):
    return [g for g in product(*[range(c + 1) for c in caps]) if sum(g) == kids]


def row(g):
    return "A".join("K" * k for k in g)


CAPS = [1, 2, 2, 2, 1]
pairs = lambda g: g.count(2)

# ---- the question ----
assert factorial(8) == 40320 > 40000                                   # intro
good = [p for p in patterns(4, 4) if ok(p)]
gaps = shares(CAPS, 4)
assert len(good) == 26 and sorted(map(row, gaps)) == sorted(good)      # gap model = exactly the valid patterns
fill = factorial(4) ** 2
assert factorial(4) == 4 * 3 * 2 * 1 == 24 and fill == 576
answer = 26 * fill
assert answer == 14976 == CHOICES[CORRECT_INDEX] == brute_people(4, 4)
# caps: two at an end, or three in a middle gap, break the rule; two in a middle gap are fine
assert not ok("KKAAAAKK") and not ok("KKAKAKAA") and not ok("AKKKAAKA") and ok("AKKAAKAK")

# Solution 1: by end gaps
case = lambda l, r: [g[1:4] for g in gaps if (g[0], g[4]) == (l, r)]
none, left, right, both = case(0, 0), case(1, 0), case(0, 1), case(1, 1)
assert (len(none), len(left), len(right), len(both)) == (6, 7, 7, 6) and left == right
assert sorted(none) == sorted(set(permutations((2, 2, 0))) | set(permutations((2, 1, 1))))
assert [sum(pairs(g) == k for g in none) for k in (2, 1)] == [3, 3]
assert left.count((1, 1, 1)) == 1 and sum(pairs(g) == 1 for g in left) == 3 * 2 == 6
assert [sum(pairs(g) == k for g in both) for k in (1, 0)] == [3, 3]
assert 6 + 7 + 7 + 6 == 26

# Solution 2: by pairs
by_pairs = [sum(pairs(g) == k for g in gaps) for k in range(3)]
assert by_pairs == [5, 18, 3] and sum(by_pairs) == 26
assert comb(4, 2) == 4 * 3 // 2 == 6 and 3 * 6 == 18

# ---- traps ----
assert 5 * fill == CHOICES[0] and sum("KK" not in p for p in patterns(4, 4)) == 5      # A: no two kids together
assert (6 + 7 + 7) * fill == 20 * fill == CHOICES[1]                                  # B: forgot "both ends"
loose = shares([2] * 5, 4)                                                            # pairs allowed at the ends
assert sum(pairs(g) == 1 for g in loose) == 5 * 6 == 30 and 30 * fill == CHOICES[3]   # D: exactly one pair, any gap
assert [sum(pairs(g) == k for g in loose) for k in range(3)] == [5, 30, 10]
assert len(loose) == 45 and 45 * fill == CHOICES[4]                                   # E: end pairs allowed too

# ---- variant: 4 adults, 3 kids ----
vg = shares(CAPS, 3)
assert sorted(map(row, vg)) == sorted(p for p in patterns(4, 3) if ok(p))
assert [sum(pairs(g) == k for g in vg) for k in range(3)] == [10, 12, 0]
assert comb(5, 3) == 5 * 4 * 3 // (3 * 2 * 1) == 10 and 3 * 4 == 12 and 10 + 12 == 22
variant = 22 * 24 * 6
assert factorial(3) == 6 and variant == 3168 == brute_people(4, 3)

# ---- script shape ----
f = Path(__file__).with_name("narration.json")
n = json.loads(f.read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines), set(n["captions"]) - set(lines)

if __name__ == "__main__":
    for name, (l, r) in {"no ends": (0, 0), "left end": (1, 0), "right end": (0, 1), "both ends": (1, 1)}.items():
        print(name, *[row((l, *g, r)) for g in case(l, r)])
    print("variant no pair", *[row(g) for g in vg if not pairs(g)])
    print("variant one pair", *[row(g) for g in vg if pairs(g)])
    print("question:", answer, "| variant:", variant, "| lines:", len(lines))
    print("all checks pass")
