"""Checks for 2026-12-25-fountain-three-whole-pipes (amc_practice_amc10_geometry_template:c1-916).
Points strictly inside a right triangle with whole-number distances to all three sides. Run: python3 verify.py"""
import json
from fractions import Fraction as F
from math import isqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent

def spots(w, h, strict=True):
    """Brute force. The first two distances are x and y, so x and y are whole; d is measured to the foot."""
    c = isqrt(w*w + h*h); assert c*c == w*w + h*h
    out = []
    for x in range(0 if strict is False else 1, w + 1):
        for y in range(0 if strict is False else 1, h + 1):
            left = F(w*h - h*x - w*y)                 # line: h*x + w*y = w*h
            if left < 0 or (strict and left == 0): continue
            t = left / (c*c)
            fx, fy = x + t*h, y + t*w                  # foot of the perpendicular
            assert h*fx + w*fy == w*h and 0 <= fx <= w and 0 <= fy <= h
            d2 = (fx - x)**2 + (fy - y)**2
            r = isqrt(d2.numerator)
            if d2.denominator == 1 and r*r == d2.numerator: out.append((x, y, r))
    return sorted(out)

# main question
P = spots(8, 6)
assert P == [(1, 4, 1), (2, 2, 2), (5, 1, 1)]
assert [1, 2, 3, 4, 5].index(len(P)) == 2              # choice C
bank = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if bank.exists(): assert '"c1-916"' in bank.read_text()

# solution 1: areas and the list
assert 6*6 + 8*8 == 10*10 and F(8*6, 2) == 24
for x, y in [(F(16, 5), F(7, 5)), (F(3, 2), F(13, 5)), (F(22, 5), F(9, 10))]:   # generic spots in the brief
    d = (24 - 3*x - 4*y) / 5
    assert d > 0 and F(6)*x/2 + F(8)*y/2 + F(10)*d/2 == 24
    fx, fy = x + d*F(3, 5), y + d*F(4, 5)
    assert 3*fx + 4*fy == 24
    print('generic', float(x), float(y), 'd', float(d), 'foot', float(fx), float(fy))
sol = [(x, y, d) for d in range(1, 5) for x in range(1, 9) for y in range(1, 7) if 3*x + 4*y + 5*d == 24]
assert sorted(sol) == P
assert [19 - 4*y for y in range(1, 6)] == [15, 11, 7, 3, -1]
assert [14 - 4*y for y in range(1, 4)] == [10, 6, 2]
assert [9 - 4*y for y in range(1, 3)] == [5, 1]
assert 24 - 5*4 == 4 < 3 + 4

# solution 2: leftover grid
rows = [[24 - 3*x - 4*y for x in range(1, 8) if 3*x + 4*y < 24] for y in range(1, 6)]
assert rows == [[17, 14, 11, 8, 5, 2], [13, 10, 7, 4, 1], [9, 6, 3], [5, 2], [1]]
assert [len(r) for r in rows] == [6, 5, 3, 2, 1] and sum(map(len, rows)) == 17
hits = [(i + 1, j + 1, v) for j, r in enumerate(rows) for i, v in enumerate(r) if v % 5 == 0]
assert hits == [(5, 1, 5), (2, 2, 10), (1, 4, 5)]

# traps
assert (2, 2, 2) in P and sum(d == 1 for *_, d in P) == 2
B = spots(8, 6, strict=False)
assert (3, 0, 3) in B and (0, 1, 4) in B
assert [p for p in B if p[2] >= 3 and 0 in p[:2]] and len(P) + 1 == 4 and len(P) + 2 == 5

# variant 5-12-13
V = spots(12, 5)
assert V == [(2, 2, 2), (7, 1, 1)]
assert 12*12 == 144 and 144 + 25 == 169 == 13*13 and F(12*5, 2) == 30
assert [47 - 12*y for y in (1, 2, 3)] == [35, 23, 11] and [34 - 12*y for y in (1, 2)] == [22, 10]
assert 60 - 39 == 21 and 21 - 12 == 9 and 60 - 52 == 8 < 5 + 12

# script shape
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60 and all(len(l) <= 104 for l in lines), [l for l in lines if len(l) > 104]
assert sum('Vantee' in l for l in lines) == 1 and "Hi, I'm Vantee." in lines
print('all checks pass;', len(lines), 'lines')
