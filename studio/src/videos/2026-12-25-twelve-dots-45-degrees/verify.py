"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
from collections import Counter
from itertools import combinations
from math import acos, cos, degrees, hypot, pi, sin
from pathlib import Path

HERE = Path(__file__).resolve().parent


def angles(n, tri):
    """Angles measured from coordinates (no circle rule), in the order of tri."""
    p = [(cos(2 * pi * k / n), sin(2 * pi * k / n)) for k in tri]
    out = []
    for i in range(3):
        (x, y), (a, b), (c, d) = p[i], p[i - 1], p[i - 2]
        u, v = (a - x, b - y), (c - x, d - y)
        out.append(degrees(acos((u[0] * v[0] + u[1] * v[1]) / hypot(*u) / hypot(*v))))
    return out


def having(n, deg):
    return {t: angles(n, t) for t in combinations(range(n), 3) if any(abs(a - deg) < 1e-6 for a in angles(n, t))}


near = lambda a, b: abs(a - b) < 1e-6
choices, correct_index = [48, 72, 84, 96, 108], 2
good = having(12, 45)
assert len(good) == choices[correct_index] == 84

# inscribed angle rule: 180/n degrees per step looked across, for every triangle
for n in (9, 12):
    for a, b, c in combinations(range(n), 3):
        assert all(near(x, 180 / n * g) for x, g in zip(angles(n, (a, b, c)), (c - b, n - c + a, b - a)))

# solution 1: side 11-2, third corner on each dot
at = {p: angles(12, (p, 11, 2))[0] for p in range(12) if p not in (11, 2)}
assert [p for p, a in at.items() if near(a, 45)] == [3, 4, 5, 6, 7, 8, 9, 10]
assert [p for p, a in at.items() if near(a, 135)] == [0, 1]
sides = {frozenset((k, (k + 3) % 12)) for k in range(12)}
flags = Counter(frozenset(s | {p}) for s in sides for p in range(12) if p not in s and near(angles(12, (p, *s))[0], 45))
assert len(sides) == 12 and sum(flags.values()) == 96 and len(flags) == 84
twice = [t for t, c in flags.items() if c == 2]
assert len(twice) == 12 and max(flags.values()) == 2 and 96 - 12 == 84
assert all([round(a) for a in sorted(angles(12, tuple(t)))] == [45, 45, 90] for t in twice)
assert {k for t in twice for k, a in zip(tuple(t), angles(12, tuple(t))) if near(a, 90)} == set(range(12))
assert [round(a) for a in angles(12, (0, 3, 9))] == [90, 45, 45]

# solution 2: the angle list
lists = Counter(tuple(sorted(round(a) for a in v)) for v in good.values())
assert lists == {(15, 45, 120): 24, (30, 45, 105): 24, (45, 45, 90): 12, (45, 60, 75): 24}
assert 3 * 24 == 72 and 72 + 12 == 84
# order (corner P, corner 11, corner 2) for the figures in the brief
table = {p: tuple(round(a) for a in angles(12, (p, 11, 2))) for p in range(3, 11)}
assert table == {3: (45, 15, 120), 4: (45, 30, 105), 5: (45, 45, 90), 6: (45, 60, 75),
                 7: (45, 75, 60), 8: (45, 90, 45), 9: (45, 105, 30), 10: (45, 120, 15)}
# proof figure: corner 6, center O, line 6-O-0: x = 15 (corner 11 side), y = 30 (corner 2 side)
assert near(angles(12, (6, 11, 0))[0], 15) and near(angles(12, (6, 0, 2))[0], 30)

# traps
assert 96 - 12 - 12 == sum(1 for v in good.values() if sum(near(a, 45) for a in v) == 1) == choices[1]
assert 96 + 12 == choices[4] and 4 * 12 == choices[0] and 48 + 3 * 12 == 84 and choices[3] == 96

# variant: 9 corners, 60 degrees
v = having(9, 60)
eq = [t for t, a in v.items() if all(near(x, 60) for x in a)]
assert len(v) == 39 == 9 * 5 - 2 * 3 and sorted(eq) == [(0, 3, 6), (1, 4, 7), (2, 5, 8)]
assert all(sum(near(x, 60) for x in a) in (1, 3) for a in v.values())
assert [p for p in range(9) if p not in (8, 2) and near(angles(9, (p, 8, 2))[0], 60)] == [3, 4, 5, 6, 7]

# script limits
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
print("OK,", len(lines), "lines, title", len(n["title"]))
