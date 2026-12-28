"""c6-063: tea and milk poured back and forth. Exact simulation, then every number the script says."""
import json
from fractions import Fraction as F
from pathlib import Path


def simulate(pour, rounds):
    """Milk in mL by exact pouring; per round: (kept in A, milk in B after pour 1, milk given back, A, B)."""
    ma, va, mb, vb = F(0), F(100), F(100), F(100)
    log = []
    for _ in range(rounds):
        out = ma * pour / va
        ma, va, mb, vb = ma - out, va - pour, mb + out, vb + pour
        kept, b_mid = ma, mb
        back = mb * pour / vb
        ma, va, mb, vb = ma + back, va + pour, mb - back, vb - pour
        assert va == vb == 100 and ma + mb == 100
        log.append((kept, b_mid, back, ma, mb))
    return log


def first(seq, goal):
    return next(i for i, x in enumerate(seq, 1) if x >= goal)


# bank key (index 3 = D)
choices = [3, 4, 5, 6, 7]
r = simulate(20, 60)
milk = [x[3] for x in r]
assert first(milk, 45) == choices[3] == 6
assert all(p < q < 50 for p, q in zip(milk, milk[1:]))  # rises every round, so 6 really is the first

# Solution 1
assert r[0][:4] == (0, 100, F(50, 3), F(50, 3)) and F(50, 3) == 16 + F(2, 3)
assert r[1][:4] == (13 + F(1, 3), 86 + F(2, 3), 14 + F(4, 9), 27 + F(7, 9))
gains = [b - a for a, b in zip([F(0)] + milk, milk)]
assert all(b < a for a, b in zip(gains, gains[1:]))
assert [round(x) for x in milk[2:5]] == [35, 40, 43] and F(91, 2) < milk[5] < 46
table = [[round(float(v), 1) for v in x[:4]] for x in r[2:6]]  # on screen, one decimal
assert table == [[22.2, 77.8, 13.0, 35.2], [28.1, 71.9, 12.0, 40.1], [32.1, 67.9, 11.3, 43.4], [34.7, 65.3, 10.9, 45.6]]
assert all(round(k + b, 1) == 100 and round(k + g, 1) == a for k, b, g, a in table)  # rounded rows still add up

# Solution 2: the gap in milk percent, pour by pour
a, b = F(0), F(100)
for k in range(6):
    gap = b - a
    b = (5 * b + a) / 6
    assert b - a == gap * F(5, 6)
    a = (4 * a + b) / 5
    assert b - a == gap * F(2, 3) == 100 * F(2, 3) ** (k + 1) and (a, b) == r[k][3:]
    assert (a >= 45) == (b - a <= 10)
assert F(2, 3) ** 5 == F(32, 243) and round(24.3) == 24 and 32 > 24.3
assert F(2, 3) ** 6 == F(64, 729) and round(72.9) == 73 and 64 < 72.9
assert 55 - 45 == 10 == 100 * F(1, 10)

# Traps
assert first([F(50, 3) * n for n in range(1, 9)], 45) == choices[0] and F(50, 3) * 3 == 50
m, forgot = F(0), []
for _ in range(8):                       # A only gains 1/6 of B's milk, nothing leaves A
    m += (100 - m) / 6
    forgot.append(m)
assert first(forgot, 45) == choices[1] and [round(float(x), 1) for x in forgot[:4]] == [16.7, 30.6, 42.1, 51.8]
assert milk[4] < 45 and round(float(milk[4]), 1) == 43.4  # C
assert milk[6] > milk[5] >= 45 and round(float(milk[6]), 1) == 47.1  # E

# Variant: 50 mL pours, goal 49 mL
v = simulate(50, 8)
assert first([x[3] for x in v], 49) == 4
assert [x[4] - x[3] for x in v[:4]] == [F(100, 3), F(100, 9), F(100, 27), F(100, 81)]
assert F(1, 2) * F(2, 3) == F(1, 3) and 51 - 49 == 2 and 3 < F(100, 27) < 4 and 1 < F(100, 81) < 2
assert v[0][1] == 100 and v[0][3] == F(100, 3)

# Number-line x positions in brief.md: 0 at x = 260, 100 at x = 1660
x = lambda p: round(float(260 + 14 * p), 1)
assert [(x(t[3]), x(t[4])) for t in r[:6]] == [
    (493.3, 1426.7), (648.9, 1271.1), (752.6, 1167.4), (821.7, 1098.3), (867.8, 1052.2), (898.5, 1021.5)]

# Script shape
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and set(n["captions"]) <= set(lines)
long = [l for l in lines if len(n["captions"].get(l, l)) > 95]
assert not long, long
assert len(n["title"]) <= 60
print("ok: 6 rounds (D), variant 4 rounds,", len(lines), "lines,", sum(len(l.split()) for l in lines), "words")
