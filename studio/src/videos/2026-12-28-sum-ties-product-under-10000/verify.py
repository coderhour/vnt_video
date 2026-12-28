"""Verify 2026-12-28-sum-ties-product-under-10000 (amc_practice_amc10_number_theory_template:c4-079).

Brute force of all positive integers below 10,000 plus every number, bound, trap story and the variant in narration.json.
"""
import json
from itertools import combinations_with_replacement, permutations
from math import prod
from pathlib import Path

HERE = Path(__file__).resolve().parent
CHOICES = [16, 19, 28, 40, 46]


def digits(n):
    return [int(c) for c in str(n)]


def orders(s):
    return sorted(set(permutations(s)))


# ---------- answer, by length ----------
good = [n for n in range(1, 10000) if prod(digits(n)) == sum(digits(n))]
by_len = {L: [n for n in good if len(str(n)) == L] for L in (1, 2, 3, 4)}
assert len(good) == 28 == CHOICES[2]
assert by_len[1] == list(range(1, 10)) and by_len[2] == [22]
assert [len(by_len[L]) for L in (1, 2, 3, 4)] == [9, 1, 6, 12] and 9 + 1 + 6 + 12 == 28
assert not any("0" in str(n) for n in good)
assert {tuple(sorted(digits(n))) for n in by_len[3]} == {(1, 2, 3)}
assert {tuple(sorted(digits(n))) for n in by_len[4]} == {(1, 1, 2, 4)}
assert (prod([2, 2]), sum([2, 2])) == (4, 4)  # intro
assert (prod(digits(1231)), sum(digits(1231))) == (6, 7)  # asked

# ---------- solution 1: smaller digits multiply to <= length; test each group ----------
groups = {L: [t for t in combinations_with_replacement(range(1, 10), L - 1) if prod(t) <= L] for L in (2, 3, 4)}
assert groups == {2: [(1,), (2,)], 3: [(1, 1), (1, 2), (1, 3)], 4: [(1, 1, 1), (1, 1, 2), (1, 1, 3), (1, 1, 4), (1, 2, 2)]}
for L in (2, 3, 4):
    for n in by_len[L]:
        assert prod(sorted(digits(n))[:-1]) <= L
# spoken "p d = d + s" for each group, and its solution d = s / (p - 1)
spoken = {(1,): (1, 1, None), (2,): (2, 2, 2), (1, 1): (1, 2, None), (1, 2): (2, 3, 3), (1, 3): (3, 4, 2),
          (1, 1, 1): (1, 3, None), (1, 1, 2): (2, 4, 4), (1, 1, 3): (3, 5, 2.5), (1, 1, 4): (4, 6, 2), (1, 2, 2): (4, 5, 5 / 3)}
for t, (p, s, d) in spoken.items():
    assert (prod(t), sum(t)) == (p, s) and (None if p == 1 else s / (p - 1)) == d
assert {t for t, (_, _, d) in spoken.items() if d and d == int(d) and d >= max(t)} == {(2,), (1, 2), (1, 1, 2)}
assert prod((1, 1, 2, 4)) == sum((1, 1, 2, 4)) == 8
assert len(orders((1, 2, 3))) == 3 * 2 * 1 == 6 and len(orders((1, 1, 2, 4))) == 4 * 3 == 12


# ---------- solution 2: big digits (>= 2) plus `gap` ones ----------
def gap(b):
    return prod(b) - sum(b)


assert [gap(b) for b in ((2, 2), (2, 3), (2, 4), (2, 5), (3, 3))] == [0, 1, 2, 3, 3]
assert all(gap((d,)) == 0 for d in range(2, 10))
assert 2 + gap((2, 5)) == 2 + gap((3, 3)) == 5
big = [b for k in range(2, 5) for b in combinations_with_replacement(range(2, 10), k)]
assert {b for b in big if len(b) + gap(b) <= 4} == {(2, 2), (2, 3), (2, 4)}
assert min(len(b) + gap(b) for b in big if b not in {(2, 2), (2, 3), (2, 4)}) == 5  # "at least five digits"

# ---------- traps ----------
assert 28 - 9 == 19 == CHOICES[1]  # B: no one-digit numbers
assert 28 - 12 == 9 + 1 + 6 == 16 == CHOICES[0]  # A: no four-digit numbers
assert len(list(permutations((1, 1, 2, 4)))) == 24 and 24 // 2 == 12
assert 9 + 1 + 6 + 24 == 40 == CHOICES[3]  # D: 24 orders instead of 12
assert (prod((1, 1, 3, 3)), sum((1, 1, 3, 3))) == (9, 8) and len(orders((1, 1, 3, 3))) == 6
assert 40 + 6 == 46 == CHOICES[4]  # E: D's slip plus the orders of 1, 1, 3, 3

# ---------- variant: below 1000, product = sum + 1 ----------
v = [n for n in range(1, 1000) if prod(digits(n)) == sum(digits(n)) + 1]
assert v == [23, 32, 124, 142, 214, 241, 412, 421] and len(v) == 2 + 6 == 8 and 8 not in CHOICES
assert 2 * 3 == 2 + 3 + 1 and 2 * 4 == 8 == (2 + 4 + 1) + 1
# ones needed = gap - 1; negative = impossible (single digits and 2, 2)
assert gap((2, 2)) - 1 < 0
assert min(len(b) + gap(b) - 1 for b in big if b not in {(2, 2), (2, 3), (2, 4)}) == 4  # "at least four digits"

# ---------- script format ----------
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
assert max(map(len, n["captions"].values())) <= 95
print("all checks pass;", len(lines), "lines")
