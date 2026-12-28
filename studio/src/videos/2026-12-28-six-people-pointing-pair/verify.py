"""Verify 2026-12-28-six-people-pointing-pair (amc_practice_amc10_counting_template:c5-054).

Six people, each points at one of the other five at random. P(at least one mutual pair) = 1653/3125 (choice D).
Variant: four people, each points at one of the other three -> 17/27.
"""
import json
from fractions import Fraction as F
from itertools import combinations, product
from math import comb
from pathlib import Path


def outcomes(n):
    return product(*[[j for j in range(n) if j != i] for i in range(n)])


def mutual(f):
    return [(i, f[i]) for i in range(len(f)) if i < f[i] and f[f[i]] == i]


def matchings(n, k):
    return [s for s in combinations(combinations(range(n), 2), k) if len({x for p in s for x in p}) == 2 * k]


# ---- main question, brute force ----
exact = {}
for f in outcomes(6):
    m = mutual(f)
    assert len({x for p in m for x in p}) == 2 * len(m)  # pairs sharing a person never happen together
    exact[len(m)] = exact.get(len(m), 0) + 1
assert sum(exact.values()) == 5 ** 6 == 15625
ans = 1 - F(exact[0], 15625)
choices = [F(54, 125), F(1472, 3125), F(66, 125), F(1653, 3125), F(3, 5)]
assert ans == F(1653, 3125) and choices.index(ans) == 3
assert round(float(ans) * 100) == 53 and ans > F(1, 2)  # "a bit better than a coin flip"

# ---- solution 1 ----
assert F(1, 5) ** 2 == F(1, 25) and 6 * 5 // 2 == comb(6, 2) == 15
assert [len(matchings(6, k)) for k in (1, 2, 3)] == [15, 45, 15]
assert comb(6, 2) * len(matchings(4, 2)) == 15 * 3 == 45 and 5 * 3 * 1 == 15
assert F(1, 25) ** 2 == F(1, 625) and F(1, 25) ** 3 == F(1, 15625)
assert F(15, 25) - F(45, 625) + F(15, 15625) == ans
assert (F(15, 25), F(45, 625), F(15, 15625)) == (F(1875, 3125), F(225, 3125), F(3, 3125))
assert 1875 - 225 + 3 == 1653
assert comb(3, 1) == comb(3, 2) == 3  # a three-pair outcome: added 3 times, subtracted 3 times

# ---- solution 2 ----
assert exact == {0: 7360, 1: 7170, 2: 1080, 3: 15}
assert 5 * 5 - 1 == 24 and 45 * 24 == 1080
assert 5 ** 4 == 625 and 6 * 24 == 144 and 625 - 144 - 3 == 478 and 15 * 478 == 7170
four = [f for f in outcomes(6) if f[0] == 1 and f[1] == 0]  # Ann and Bo mutual, the other four free
assert len(four) == 625 and [sum(len(mutual(f)) == k for f in four) for k in (1, 2, 3)] == [478, 144, 3]
assert 7170 + 1080 + 15 == 8265 and F(8265, 15625) == ans and (8265 // 5, 15625 // 5) == (1653, 3125)

# ---- traps ----
assert F(15, 25) == choices[4]                                    # E: never removes the overlaps
assert F(15, 25) - F(45, 625) == choices[2]                       # C: skips the triples
assert ans - choices[2] == F(3, 3125)
assert 15 * 14 // 2 == comb(15, 2) == 105 and 105 - 45 == 60      # A: subtracts all 105 couples of pairs
assert sum(bool(set(p) & set(q)) for p, q in combinations(combinations(range(6), 2), 2)) == 60
assert F(15, 25) - F(105, 625) == choices[0] and F(105, 625) == F(21, 125)
assert F(exact[0], 15625) == 1 - ans == choices[1]                # B: the opposite event

# ---- variant: four people ----
var = F(sum(bool(mutual(f)) for f in outcomes(4)), 3 ** 4)
assert 4 * 3 // 2 == len(matchings(4, 1)) == 6 and len(matchings(4, 2)) == 3 and not matchings(4, 3)
assert F(1, 3) ** 2 == F(1, 9) and F(1, 9) ** 2 == F(1, 81)
assert F(6, 9) == F(54, 81) and var == F(6, 9) - F(3, 81) == F(51, 81) == F(17, 27)

# ---- demo outcomes in brief.md ----
N = ["Ann", "Bo", "Cal", "Dee", "Eve", "Fay"]


def demo(**d):
    return [tuple(N[i] for i in p) for p in mutual([N.index(d[n]) for n in N])]


assert demo(Ann="Dee", Bo="Ann", Cal="Fay", Dee="Bo", Eve="Cal", Fay="Ann") == []
assert demo(Ann="Dee", Bo="Ann", Cal="Eve", Dee="Bo", Eve="Cal", Fay="Ann") == [("Cal", "Eve")]
assert demo(Ann="Bo", Bo="Ann", Cal="Dee", Dee="Cal", Eve="Ann", Fay="Cal") == [("Ann", "Bo"), ("Cal", "Dee")]

# ---- script shape ----
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert not any("friend" in x.lower() or "circle" in x.lower() for x in lines)  # parent's wording
print("answer", ans, "variant", var, "lines", len(lines), "- all checks pass")
