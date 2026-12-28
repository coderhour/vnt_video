"""Checks for amc_practice_amc10_counting_template:c5-093 (answer B = 216)."""
import json
from itertools import combinations, permutations
from math import factorial as f
from pathlib import Path


def bad_pairs(nums):
    return [(a, 2 * a) for a in nums if 2 * a in nums]


def adj(r, p):
    return abs(r.index(p[0]) - r.index(p[1])) == 1


def broken(r):
    return [p for p in bad_pairs(r) if adj(r, p)]


def overlaps(nums, k):
    rows = list(permutations(nums))
    return {c: sum(all(adj(r, p) for p in c) for r in rows) for c in combinations(bad_pairs(sorted(nums)), k)}


N = range(1, 7)
R = list(permutations(N))
A, B, C = (1, 2), (2, 4), (3, 6)
assert bad_pairs(N) == [A, B, C]
good = [r for r in R if not broken(r)]
choices = [192, 216, 240, 264, 288]
assert len(R) == 720 and len(good) == 216 and choices.index(216) == 1  # correct_index
assert len(good) < 720 / 2                                             # the intro's guess
assert any(adj(r, (1, 4)) for r in good)                               # 1 next to 4 is fine

# Solution 1
assert set(overlaps(N, 1).values()) == {240} and 2 * f(5) == 240 and f(5) == 120 and 720 - 3 * 240 == 0
assert overlaps(N, 2) == {(A, B): 48, (A, C): 96, (B, C): 96}
assert f(4) == 24 and 2 * 24 == 48 and 24 * 2 * 2 == 96 and 48 + 96 + 96 == 240
assert overlaps(N, 3) == {(A, B, C): 24} and f(3) * 2 * 2 == 24
assert {r[r.index(2) - 1:r.index(2) + 2] for r in R if adj(r, A) and adj(r, B)} == {(1, 2, 4), (4, 2, 1)}
assert 1 - 3 + 3 == 1 and 720 - 720 + 240 - 24 == 216

# Solution 2: place the 2 first
keep2 = [r for r in R if not adj(r, A) and not adj(r, B)]
end = [r for r in keep2 if r.index(2) in (0, 5)]
assert len(end) == 2 * 3 * f(4) == 144 and len(keep2) - len(end) == 4 * 3 * 2 * f(3) == 144 and len(keep2) == 288
touch = [r for r in keep2 if adj(r, C)]
tend = [r for r in touch if r.index(2) in (0, 5)]
assert len(tend) == 2 * (2 * 2 * f(3)) == 2 * 24 and len(touch) - len(tend) == 2 * (3 * 2 * 2) == 2 * 12
assert len(touch) == 2 * 36 == 72 and 288 - 72 == 216

# Traps
assert 720 - 720 + 240 == 240                    # C: last step skipped
assert 720 - 720 + 3 * 96 - 24 == 264            # D: every overlap as 96
assert 720 - 720 + 240 - f(3) * 4 * 2 == 192     # A: block of three given 4 ways, last step only (48, not 24)
assert len(keep2) == 288                         # E: 3 and 6 forgotten

# Variant: 2, 3, 4, 6, 8
V = (2, 3, 4, 6, 8)
assert bad_pairs(V) == [(2, 4), (3, 6), (4, 8)]
assert sum(not broken(r) for r in permutations(V)) == 28
assert f(5) == 120 and set(overlaps(V, 1).values()) == {48} and 3 * 48 == 144
assert overlaps(V, 2) == {((2, 4), (3, 6)): 24, ((2, 4), (4, 8)): 12, ((3, 6), (4, 8)): 24}
assert list(overlaps(V, 3).values()) == [8] and 12 + 24 + 24 == 60 and 120 - 144 + 60 - 8 == 28

# Example rows drawn on screen (see brief.md)
for row, want in {
    (1, 4, 3, 2, 5, 6): [], (5, 1, 2, 3, 4, 6): [A], (6, 1, 2, 4, 3, 5): [A, B],
    (1, 2, 5, 3, 6, 4): [A, C], (2, 4, 5, 3, 6, 1): [B, C], (1, 2, 4, 5, 3, 6): [A, B, C],
    (2, 5, 1, 3, 4, 6): [], (1, 3, 2, 5, 4, 6): [], (2, 5, 1, 3, 6, 4): [C], (1, 5, 2, 3, 6, 4): [C],
    (3, 2, 4, 8, 6): [(2, 4), (4, 8)],
}.items():
    assert sorted(broken(row)) == want, row

n = json.loads((Path(__file__).parent / "narration.json").read_text())
L = [l.replace("<short pause> ", "") for s in n["scenes"] for l in s["lines"]]
assert len(L) <= 58, len(L)
for l in L:
    assert len(l) <= 97, (len(l), l)
print("all checks pass: 216, variant 28,", len(L), "lines")
