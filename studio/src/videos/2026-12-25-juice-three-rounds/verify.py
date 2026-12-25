"""c4-105: three rounds of pour-there-and-back. Exact simulation, then every number the script says."""
import json
from fractions import Fraction as F
from pathlib import Path


def simulate(pour, rounds):
    """Juice liters by exact pouring; yields (kept in A, juice in B after pour 1, juice returned, A, B) per round."""
    ja, va, jb, vb = F(1), F(1), F(0), F(1)
    log = []
    for _ in range(rounds):
        out = ja * pour / va
        ja, va, jb, vb = ja - out, va - pour, jb + out, vb + pour
        kept, b_mid = ja, jb
        back = jb * pour / vb
        ja, va, jb, vb = ja + back, va + pour, jb - back, vb - pour
        assert va == vb == 1 and ja + jb == 1
        log.append((kept, b_mid, back, ja, jb))
    return log


# bank key (index 1 = B)
choices = [F(27, 64), F(76, 125), F(17, 25), F(3, 4), F(4, 5)]
r = simulate(F(1, 4), 3)
assert r[2][3] == choices[1] and choices.count(r[2][3]) == 1

# Solution 1
assert r[0] == (F(3, 4), F(1, 4), F(1, 20), F(16, 20), F(1, 5)) and F(16, 20) == F(4, 5)
assert r[1] == (F(3, 5), F(2, 5), F(2, 25), F(17, 25), F(8, 25))
assert r[2] == (F(51, 100), F(49, 100), F(49, 500), F(304, 500), F(49, 125))
assert F(3, 4) == F(15, 20) and F(3, 5) == F(15, 25) and F(51, 100) == F(255, 500) and 255 + 49 == 304

# Solution 2: the gap, pour by pour
a, b = F(1), F(0)
for k in range(3):
    gap = a - b
    b = (4 * b + a) / 5
    assert a - b == gap * F(4, 5)
    a = (3 * a + b) / 4
    assert a - b == gap * F(3, 5) and (a, b) == r[k][3:]
assert a - b == F(27, 125) and a == (1 + F(27, 125)) / 2 == F(152, 250)

# Traps
assert F(3, 4) ** 3 == choices[0] < F(1, 2)          # nothing comes back
assert r[1][3] == choices[2] and r[0][3] == choices[4]  # stopping early
assert r[0][0] == choices[3]                         # juice (liters) left after the very first pour
assert all(x[3] > F(1, 2) > x[4] for x in simulate(F(1, 4), 50))  # A stays ahead of B

# Variant: 1/3 liter, 4 rounds
v = simulate(F(1, 3), 4)
assert [x[3] - x[4] for x in v] == [F(1, 2), F(1, 4), F(1, 8), F(1, 16)]
assert [x[3] for x in v] == [F(3, 4), F(5, 8), F(9, 16), F(17, 32)] and F(3, 4) * F(2, 3) == F(1, 2)

# Script shape
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert max(len(n["captions"].get(l, l)) for l in lines) <= 105
print("ok: 76/125, variant 17/32,", len(lines), "lines,", sum(len(l.split()) for l in lines), "words")
