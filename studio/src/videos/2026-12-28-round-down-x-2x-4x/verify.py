"""Verify: #{n in 1..70 : n = floor(x)+floor(2x)+floor(4x)} = 40 (choice index 1), both solutions, every trap,
the variant (floor(x)+floor(3x)+floor(6x), 1..75 -> 45), and that narration.json fits the limits."""
import json
import re
from fractions import Fraction as F
from math import floor
from pathlib import Path


def f(x, ks=(1, 2, 4)):
    return sum(floor(k * x) for k in ks)


def reachable(ks, top_x):
    # breakpoints are multiples of 1/max(ks) (the other ks divide it); 1/(2*max) also samples the midpoints
    d = 2 * max(ks)
    return {f(F(j, d), ks) for j in range(-d, top_x * d + 1)}


def stairs(ks):
    out = []
    for j in range(601):  # x = 0..1, 600 is a multiple of every denominator used
        v = f(F(j, 600), ks)
        if not out or out[-1][1] != v:
            out.append((F(j, 600), v))
    return out


choices, correct_index = [35, 40, 50, 56, 70], 1
vals = reachable((1, 2, 4), 15)
hit = [n for n in range(1, 71) if n in vals]
assert len(hit) == 40 == choices[correct_index]
assert 100 not in vals and f(F(15)) == 105                       # intro
assert floor(F(7, 2)) == 3 and floor(5) == 5                     # asked
assert all(f(F(-j, 100)) < 0 for j in range(1, 500))

# Solution 1
assert stairs((1, 2, 4)) == [(0, 0), (F(1, 4), 1), (F(1, 2), 3), (F(3, 4), 4), (1, 7)]
assert all(f(F(j, 97) + 1) == f(F(j, 97)) + 7 for j in range(600))
assert sorted(vals & set(range(7, 15))) == [7, 8, 10, 11, 14]
assert {v % 7 for v in vals} == {0, 1, 3, 4}
assert 70 == 7 * 10 and all(sum(n in vals for n in range(7 * r + 1, 7 * r + 8)) == 4 for r in range(10))

# Solution 2: every quarter step gives one new, bigger total; forty steps take x from 0 to 10
q = [f(F(m, 4)) for m in range(41)]
assert all(a < b for a, b in zip(q, q[1:]))
assert q[1:] == hit and q[1] == 1 and q[40] == 10 + 20 + 40 == 70

# Traps
assert sum(n % 2 for n in range(1, 71)) == 35                                # A: every second number skipped
assert sum(n % 7 in (0, 1, 2, 3, 4) for n in range(1, 71)) == 50 == 5 * 10   # C: keeps remainder 2
assert sum(n % 5 in (0, 1, 3, 4) for n in range(1, 71)) == 56 == 14 * 4      # D: 0,1,3,4 then on to 5: rows of five
assert len(range(1, 71)) == 70                                               # E: nothing skipped

# Variant
V = (1, 3, 6)
assert stairs(V) == [(0, 0), (F(1, 6), 1), (F(1, 3), 3), (F(1, 2), 4), (F(2, 3), 6), (F(5, 6), 7), (1, 10)]
vv = reachable(V, 9)
assert {v % 10 for v in vv} == {0, 1, 3, 4, 6, 7}
assert sum(n in vv for n in range(1, 71)) == 42 == 7 * 6
assert [n for n in range(71, 76) if n in vv] == [71, 73, 74]
assert sum(n in vv for n in range(1, 76)) == 45 == 42 + 3
assert f(F(45, 6), V) == 74 and f(F(46, 6), V) == 76                         # solution 2's way: 45 sixth steps

lines = [l for s in json.loads((Path(__file__).parent / 'narration.json').read_text())['scenes'] for l in s['lines']]
caps = [re.sub(r'<[^>]+>\s*', '', l) for l in lines]
assert len(lines) <= 58 and max(map(len, caps)) <= 95
print('all checks passed; answer 40 (B), variant 45, lines', len(lines), 'longest caption', max(map(len, caps)))
