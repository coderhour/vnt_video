"""Checks every number in narration.json / brief.md. Runs from any directory."""
import json
from fractions import Fraction as F
from itertools import product
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]


def total(a, top=2):
    return sum(a[i] * (top - a[(i + 1) % len(a)]) for i in range(len(a)))


def drops(a):
    return sum(a[i] > 0 and a[(i + 1) % len(a)] == 0 for i in range(len(a)))


def best_corner(n, top):
    return max(total(a, top) for a in product((0, top), repeat=n))


def best_grid(n, top, k):
    """Max over the whole grid {0, top/k, ..., top}^n (cyclic max-plus DP), scaled by (top/k)^2."""
    w = [[x * (k - y) for y in range(k + 1)] for x in range(k + 1)]
    best = 0
    for first in range(k + 1):
        v = w[first][:]
        for _ in range(n - 2):
            v = [max(v[x] + w[x][y] for x in range(k + 1)) for y in range(k + 1)]
        best = max(best, max(v[x] + w[x][first] for x in range(k + 1)))
    return best * F(top, k) ** 2


# answer, by corners and over fine grids of the whole box
assert best_corner(9, 2) == 16
assert all(best_grid(9, 2, k) == 16 for k in (1, 2, 3, 8, 20))
bank = json.loads((ROOT.parent / "vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c2-053":
            return o
        o = list(o.values())
    if isinstance(o, list):
        return next((r for r in map(find, o) if r), None)


q = find(bank)
assert q["choices"][q["correct_index"]] == r"\(16\)"
assert q["choices"] == [rf"\({c}\)" for c in (9, 12, 16, 18, 20)]

# asked: 1 1/2 followed by 1
assert F(3, 2) * (2 - 1) == F(3, 2)
# solution 1: the slide, p = 1 before and n = 1/2 after; then every p, n
grid = [F(i, 4) for i in range(9)]
for x in grid:
    assert 1 * (2 - x) + x * (2 - F(1, 2)) == 2 + x / 2
    assert all(p * (2 - x) + x * (2 - n) == 2 * p + (2 - p - n) * x for p in grid for n in grid)
assert {(x, y): x * (2 - y) for x in (0, 2) for y in (0, 2)} == {(2, 0): 4, (2, 2): 0, (0, 2): 0, (0, 0): 0}
for a in product((0, 2), repeat=9):
    ups = sum(a[i] == 0 and a[(i + 1) % 9] == 2 for i in range(9))
    assert total(a) == 4 * drops(a) and drops(a) == ups <= 4
    assert any(a[i] == a[(i + 1) % 9] for i in range(9))  # odd circle: equal neighbours
assert total((2, 0, 2, 0, 2, 0, 2, 0, 0)) == 16

# solution 2: total = 4 x average number of heads-then-tails spots
a = [F(3, 2), 1, F(1, 2), 2, 0, F(1, 3), F(5, 4), 1, F(7, 4)]
avg = F(0)
for flips in product((1, 0), repeat=9):
    pr = F(1)
    for h, x in zip(flips, a):
        pr *= F(x) / 2 if h else (2 - F(x)) / 2
    avg += pr * drops(flips)
assert total(a) == 4 * avg

# traps
assert total([1] * 9) == 9 and all(total([x] + [1] * 8) == 9 for x in grid)
assert total((2, 0, 0) * 3) == 12
assert 4 * F(9, 2) == 18 and 4 * 5 == 20

# variant: seven numbers, 0 to 3
assert best_corner(7, 3) == 27 and all(best_grid(7, 3, k) == 27 for k in (1, 2, 3, 12, 20))
assert total((3, 0, 3, 0, 3, 0, 0), 3) == 27

# script limits
s = json.loads((HERE / "narration.json").read_text())["scenes"]
lines = [l for sc in s for l in sc["lines"]]
assert len(lines) <= 60 and all(len(l) <= 100 for l in lines), [l for l in lines if len(l) > 100]
meta = json.loads((ROOT / "videos" / HERE.name / "meta.json").read_text())
assert len(meta["title"]) <= 60
print("ok: answer 16, variant 27,", len(lines), "lines, title", len(meta["title"]))
