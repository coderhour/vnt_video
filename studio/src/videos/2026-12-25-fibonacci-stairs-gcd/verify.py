"""Checks for 2026-12-25-fibonacci-stairs-gcd (amc_practice_amc10_mock_test_template:c2-036).
gcd(F84, F60) = F12 = 144 (choice C)."""
import json
from itertools import product
from math import gcd
from pathlib import Path

HERE = Path(__file__).resolve().parent
F = [0, 1, 1]
while len(F) < 130:
    F.append(F[-1] + F[-2])
choices = [12, 89, 144, 233, 377]
assert gcd(F[84], F[60]) == 144 == F[12] and choices.index(144) == 2
assert len(str(F[84])) == 18
assert all(gcd(F[a], F[b]) == F[gcd(a, b)] for a in range(1, 121) for b in range(1, 121))


# stairs: every climb by ones and twos, listed
def climbs(n):
    return [m for k in range(n + 1) for m in product((1, 2), repeat=k) if sum(m) == n]


def stops(m):
    return {sum(m[:i]) for i in range(len(m) + 1)}


assert sorted(climbs(4)) == sorted([(1, 1, 1, 1), (1, 1, 2), (1, 2, 1), (2, 1, 1), (2, 2)])
assert [len(climbs(n)) for n in range(1, 9)] == [1, 2, 3, 5, 8, 13, 21, 34] == F[2:10]
land = [m for m in climbs(8) if 5 in stops(m)]
hop = [m for m in climbs(8) if 5 not in stops(m)]
assert all({4, 6} <= stops(m) for m in hop)
assert (len(land), len(hop)) == (24, 10) == (8 * 3, 5 * 2) == (F[6] * F[4], F[5] * F[3])
assert len(climbs(5)) == 8 and len(climbs(3)) == 3 and len(climbs(4)) == 5 and len(climbs(2)) == 2

# Solution 1: small cases, neighbours, swap, chain
assert (F[6], F[9], gcd(8, 34), F[3], gcd(6, 9)) == (8, 34, 2, 2, 3)
assert (F[4], F[8], gcd(3, 21), gcd(4, 8)) == (3, 21, 3, 4)
assert all(gcd(F[n], F[n + 1]) == 1 for n in range(1, 125)) and gcd(34, 8) == gcd(2, 8)
assert F[84] == F[60] * F[25] + F[59] * F[24]  # 83 stairs, stair 59: 24 left (F25) or, from 60, 23 left (F24)
assert (84 - 1, 60 - 1, 83 - 59 + 1, 83 - 60 + 1) == (83, 59, 25, 24)


def chain(a, b):
    out = [(a, b)]
    while a != b:
        a, b = (a - b, b) if a > b else (a, b - a)
        out.append((a, b))
    return out


assert chain(84, 60) == [(84, 60), (24, 60), (24, 36), (24, 12), (12, 12)]
assert all(gcd(F[a], F[b]) == 144 for a, b in chain(84, 60))
assert F[1:16] == [1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, 233, 377, 610]

# Solution 2: remainders by 8
r = [x % 8 for x in F]
assert r[1:15] == [1, 1, 2, 3, 5, 0, 5, 5, 2, 7, 1, 0, 1, 1]
assert all(r[n] == r[n + 12] for n in range(1, 110)) and (84, 60) == (7 * 12, 5 * 12)
assert F[84] % 8 == F[60] % 8 == 0
assert [c for c in choices if c % 8 == 0] == [144] and [c for c in choices if c % 2] == [89, 233, 377]

# traps: 12th entry of the two wrongly started lists
assert ([0, 1] + F[2:])[11] == 89 == F[11] and F[2:][11] == 233 == F[13] and F[14] == 377

# variant
assert chain(75, 45) == [(75, 45), (30, 45), (30, 15), (15, 15)]
assert gcd(F[75], F[45]) == 610 == F[15] == 233 + 377

# files
nar = json.loads((HERE / "narration.json").read_text())
lines = [l for s in nar["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(nar["captions"]) <= set(lines)
assert all(len(nar["captions"].get(l, l)) <= 108 for l in lines)
meta = json.loads((HERE.parents[3] / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60 and ("CHAPTERS" in meta["description"] or "0:00 The question" in meta["description"])
print("all checks pass;", len(lines), "lines; title", len(meta["title"]))
