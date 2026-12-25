"""Checks every number in narration.json / brief.md. Run from anywhere."""
import json
import random
from fractions import Fraction as F
from itertools import permutations, product
from math import prod
from pathlib import Path

HERE = Path(__file__).resolve().parent


def solutions(roots, grid):
    """Exact search on a grid of rationals: prod(v^2 + r^2) == K * prod(v), K = prod(2r)."""
    K = prod(2 * r for r in roots)
    out = []
    for v in product(grid, repeat=len(roots)):
        if prod(a * a + r * r for a, r in zip(v, roots)) == K * prod(v):
            out.append(tuple(int(a) if a == int(a) else a for a in v))
    return K, out


# --- main question: (x^2+1)(y^2+9)(z^2+4) = 48xyz
half = [F(n, 2) for n in range(-10, 11)]
K, sol = solutions((1, 3, 2), half)
assert K == 48
assert sorted(sol) == sorted([(1, 3, 2), (1, -3, -2), (-1, 3, -2), (-1, -3, 2)])

# completeness over ALL reals: v^2 + r^2 = 2r|v| + (|v| - r)^2, so LHS > 48|xyz| >= 48xyz unless |v| = r every time
rnd = random.Random(1)
for _ in range(20000):
    v = [F(rnd.randint(-600, 600), rnd.randint(1, 100)) for _ in range(3)]
    for a, r in zip(v, (1, 3, 2)):
        assert a * a + r * r == 2 * r * abs(a) + (abs(a) - r) ** 2
    L, R = prod(a * a + r * r for a, r in zip(v, (1, 3, 2))), 48 * prod(v)
    assert L > 0 and L >= 48 * abs(prod(v)) >= R
    if tuple(map(abs, v)) != (1, 3, 2):
        assert L > R

# independent second method: for given y, z != 0 the equation is quadratic in x, Kx^2 - 48yz x + K = 0
for y, z in product([F(n, 4) for n in range(-24, 25)], repeat=2):
    k = (y * y + 9) * (z * z + 4)
    disc = (48 * y * z) ** 2 - 4 * k * k
    assert disc <= 0 and (disc == 0) == ((abs(y), abs(z)) == (3, 2))

q = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json").read_text())


def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c6-112" and "prompt" in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (r := find(v)):
                return r


item = find(q)
assert item["choices"][item["correct_index"]] == rf"\({len(sol)}\)" == r"\(4\)"

# --- numbers spoken in solution 1
lhs = lambda x, y, z: (x * x + 1) * (y * y + 9) * (z * z + 4)
assert (1 + 1, 9 + 9, 4 + 4) == (2, 18, 8)
assert lhs(1, 3, 2) == 288 == 48 * 6
assert (4 + 1) * 18 * 8 == lhs(2, 3, 2) == 720 and 48 * 2 * 3 * 2 == 576

# --- solution 2: four y-by-9/y copies around a square hole
for n in range(1, 200):
    y = F(n, 20)
    s, gap = y + 9 / y, abs(9 / y - y)
    assert s * s == 4 * 9 + gap * gap and s >= 6 and (s == 6) == (y == 3)
assert (2 + F(9, 2), F(9, 2) - 2) == (F(13, 2), F(5, 2))  # the still drawn at y = 2
assert (1 + 1) * (3 + 3) * (2 + 2) == 48

# --- traps
signs = list(product((1, -1), repeat=3))
bad = [s for s in signs if prod(s) < 0]
assert len(signs) == 8 and len(bad) == 4 and all(s.count(-1) in (1, 3) for s in bad)
assert all(48 * prod(a * b for a, b in zip(s, (1, 3, 2))) == -288 for s in bad)
orders = list(permutations((1, 3, 2)))
assert len(orders) == 6 and [o for o in orders if lhs(*o) == 48 * prod(o)] == [(1, 3, 2)]
assert (lhs(3, 1, 2), 48 * 6) == (800, 288)
assert 6 * 2 == 12

# --- variant: (x^2+1)(y^2+4)(z^2+9)(w^2+16) = 384xyzw
K4, sol4 = solutions((1, 2, 3, 4), [F(n) for n in range(-7, 8)])
assert K4 == 2 * 4 * 6 * 8 == 384
assert len(sol4) == 8 == 2 * 2 * 2 and all(tuple(map(abs, s)) == (1, 2, 3, 4) for s in sol4)
assert lhs(1, 3, 2) > 0 and (1 + 1) * (4 + 4) * (9 + 9) * (16 + 16) == 384 * 24 == 9216

# --- script shape
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s.get("lines", [])]
assert len(lines) <= 60 and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines), [l for l in lines if len(n["captions"].get(l, l)) > 105]
print(f"all checks pass, {len(lines)} lines")
