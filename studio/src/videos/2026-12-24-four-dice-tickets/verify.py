"""Verify every number in 2026-12-24-four-dice-tickets (amc_practice_amc10_counting_template:c5-026)."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
from pathlib import Path

rolls = list(product(range(1, 7), repeat=4))
assert len(rolls) == 1296
E = F(sum(len(set(r)) for r in rolls), 1296)
choices = [F(625, 216), F(3), F(671, 216), F(7, 2), F(4)]
assert E == F(671, 216) and choices.index(E) == 2 and len(set(choices)) == 5  # C

# asked / sol1 example roll
ex = (5, 2, 5, 3)
assert set(ex) == {2, 3, 5} and [ex[i] not in ex[:i] for i in range(4)] == [True, True, False, True]

# sol1: chance that die k is new, by brute force
new = [F(sum(r[k] not in r[:k] for r in rolls), 1296) for k in range(4)]
assert new == [1, F(5, 6), F(25, 36), F(125, 216)]
assert [x * 216 for x in new] == [216, 180, 150, 125] and sum(new) == E
assert F(648, 216) == 3 < E

# sol2: chance that a number shows up, the same for all six
assert F(5, 6) ** 4 == F(625, 1296) and 1296 // 6 == 216
for n in range(1, 7):
    assert F(sum(n not in r for r in rolls), 1296) == F(625, 1296)
    assert F(sum(n in r for r in rolls), 1296) == F(671, 1296)
assert 6 * F(671, 1296) == E

# traps
naive = [F(6, 6), F(5, 6), F(4, 6), F(3, 6)]
assert sum(naive) == 3                                              # B
assert new[:2] == naive[:2] and new[2] > naive[2] and new[3] > naive[3]
assert F(24, 36) == naive[2] and F(108, 216) == naive[3]
assert F(sum(6 - len(set(r)) for r in rolls), 1296) == F(625, 216)  # A: numbers missing
assert F(625, 216) + E == 6
assert F(sum(range(1, 7)), 6) == F(7, 2)                            # D: average face
assert Counter(len(set(r)) for r in rolls)[4] == 360 < 1296 and E < 4  # E: all different is not certain

# variant: 5 equal parts, 3 spins
sp = list(product(range(5), repeat=3))
assert F(sum(len(set(r)) for r in sp), 125) == F(61, 25)
sn = [F(sum(r[k] not in r[:k] for r in sp), 125) for k in range(3)]
assert sn == [1, F(4, 5), F(16, 25)] and [x * 25 for x in sn] == [25, 20, 16]
assert 5 * (1 - F(64, 125)) == F(61, 25)

d = json.loads((Path(__file__).parent / "narration.json").read_text())
n = sum(len(s["lines"]) for s in d["scenes"])
assert n <= 60
assert all(len(l) <= 110 for s in d["scenes"] for l in s["lines"]), [l for s in d["scenes"] for l in s["lines"] if len(l) > 110]
print("OK: answer C = 671/216, variant 61/25,", n, "lines")
