"""Verify amc_practice_amc10_mock_test_template:c4-130 (draw 1..10 until two add to 11).
Answer D = 256/63. Run: python3 verify.py"""
import json
from fractions import Fraction as F
from itertools import combinations, permutations
from math import comb
from pathlib import Path

CHOICES = {"A": F(11, 6), "B": F(193, 63), "C": F(248, 63), "D": F(256, 63), "E": F(319, 63)}


def brute(n):
    """Exact distribution of the stopping draw: every ordered draw of n/2 + 1 numbers from 1..n, target n + 1."""
    dist, total = {}, 0
    for seq in permutations(range(1, n + 1), n // 2 + 1):
        k = next(i for i in range(2, len(seq) + 1) if any(a + b == n + 1 for a, b in combinations(seq[:i], 2)))
        dist[k] = dist.get(k, 0) + 1
        total += 1
    return {k: F(v, total) for k, v in dist.items()}


def expect(dist):
    return sum(k * p for k, p in dist.items())


# main answer
d = brute(10)
E = expect(d)
assert E == F(256, 63) and [c for c, v in CHOICES.items() if v == E] == ["D"]  # correct_index 3
assert 4 < E < F(41, 10)  # "just over four"

# intro, example, pairs, range
assert F(sum(a + b == 11 for a, b in combinations(range(1, 11), 2)), comb(10, 2)) == F(1, 9)
assert 3 + 8 == 11 and 3 + 5 != 11 and 5 + 8 != 11
pairs = [(a, 11 - a) for a in range(1, 6)]
assert sorted(sum(pairs, ())) == list(range(1, 11))
assert (min(d), max(d)) == (2, 6)

# solution 1: the brief's draw order 3, 10, 5, 2, 7 gives the narrated left / partner / safe counts
order = [3, 10, 5, 2, 7]
want = [(9, 1, 8), (8, 2, 6), (7, 3, 4), (6, 4, 2), (5, 5, 0)]
safe, still = {1: F(1)}, {1: F(1)}
for i, w in enumerate(want, 1):
    left = [x for x in range(1, 11) if x not in order[:i]]
    bad = [x for x in left if 11 - x in order[:i]]
    assert (len(left), len(bad), len(left) - len(bad)) == w
    safe[i + 1] = F(w[2], w[0])
    still[i + 1] = still[i] * safe[i + 1]
stop = {k: still[k - 1] * (1 - safe[k]) for k in range(2, 7)}
assert stop == d
assert stop[2] == F(1, 9)
assert stop[3] == F(8, 9) * F(2, 8) == F(2, 9)
assert stop[4] == F(8, 9) * F(6, 8) * F(3, 7) == F(2, 7)
assert stop[5] == F(16, 63) and stop[6] == F(8, 63)
assert [stop[k] * 63 for k in range(2, 7)] == [7, 14, 18, 16, 8] and 7 + 14 + 18 + 16 + 8 == 63
assert [k * stop[k] * 63 for k in range(2, 7)] == [14, 42, 72, 80, 48] and 14 + 42 + 72 + 80 + 48 == 256

# solution 2: chance that each draw happens
happens = [F(1)] + [still[k] for k in range(1, 6)]
assert happens == [1, 1, F(8, 9), F(2, 3), F(8, 21), F(8, 63)]
assert [h * 63 for h in happens] == [63, 63, 56, 42, 24, 8] and sum(happens) == E
assert happens == [sum(p for k, p in d.items() if k >= j) for j in range(1, 7)]
assert happens == [F(2**k * comb(5, k), comb(10, k)) for k in range(6)]  # the bank's form

# traps
assert CHOICES["A"] == sum(F(comb(5, k), comb(10, k)) for k in range(6)) < 2  # powers of two dropped
safe2 = [s for s in combinations(range(1, 11), 2) if sum(s) != 11]
assert comb(5, 2) == 10 and len(safe2) == 40 and comb(10, 2) == 45 and F(40, 45) == F(8, 9)
assert CHOICES["B"] == E - 1 == sum(happens[1:])  # first draw left out
assert CHOICES["C"] == E - F(8, 63) == sum(happens[:-1])  # sixth draw forgotten
assert CHOICES["E"] == E + 1

# variant: 1..6, sum 7
v = brute(6)
assert [a for a in combinations(range(1, 7), 2) if sum(a) == 7] == [(1, 6), (2, 5), (3, 4)]
assert max(v) == 4
assert F(4, 5) * F(2, 4) == F(2, 5)
assert expect(v) == 1 + 1 + F(4, 5) + F(2, 5) == F(16, 5)
assert 3 < expect(v) < F(7, 2)

# script shape
n = json.loads((Path(__file__).resolve().parent / "narration.json").read_text())
lines = [x for s in n["scenes"] for x in s["lines"]]
assert len(lines) <= 58, len(lines)
assert not any(w in x.lower() for x in lines for w in ("sock", "drawer", "color", "colour"))
print("answer D =", E, "| variant", expect(v), "|", len(lines), "lines | all checks passed")
