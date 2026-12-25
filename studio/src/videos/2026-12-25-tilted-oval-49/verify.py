"""Checks for 2026-12-25-tilted-oval-49 (amc_practice_amc10_algebra_template:c6-092).
Ordered integer pairs with x^2 + xy + y^2 = 49: 18 (choice D). Variant with 27: 6."""
import json
from itertools import permutations
from math import isqrt, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def f(x, y):
    return x * x + x * y + y * y


def brute(n):
    return {(x, y) for x in range(-60, 61) for y in range(-60, 61) if f(x, y) == n}


def scan(n):
    """Solution 1: 4n - 3y^2 = (2x + y)^2. Returns {y: root} for y >= 0 and all pairs."""
    hits, pairs, y = {}, set(), 0
    while 4 * n - 3 * y * y >= 0:
        left = 4 * n - 3 * y * y
        r = isqrt(left)
        if r * r == left:
            hits[y] = r
            for s in (1, -1):
                for root in (r, -r):
                    assert (root - s * y) % 2 == 0  # same parity, so x is whole
                    pairs.add(((root - s * y) // 2, s * y))
        y += 1
    return hits, pairs


def trios(n):
    """Solution 2: x + y + z = 0 with squares adding to 2n (sorted trios)."""
    m = isqrt(2 * n)
    return {tuple(sorted((a, b, -a - b))) for a in range(-m, m + 1) for b in range(-m, m + 1) if a * a + b * b + (a + b) ** 2 == 2 * n}


# main answer and the bank key
P = brute(49)
assert len(P) == 18
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-092":
                yield o
            o = o.values()
        elif not isinstance(o, list):
            return
        for v in o:
            yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert q["choices"] == [rf"\({c}\)" for c in (6, 12, 14, 18, 24)] and q["correct_index"] == 3

# hook: 8 works although 8^2 = 64 > 49
assert (8, -3) in P and 8 * -3 == -24 and 64 - 24 + 9 == 49
assert (7, 0) in P and (0, 7) in P

# solution 1
for x in range(-9, 10):
    for y in range(-9, 10):
        assert 4 * f(x, y) == (2 * x + y) ** 2 + 3 * y * y
        assert (2 * x + y) ** 2 == 4 * x * x + 4 * x * y + y * y
assert [196 - 3 * y * y for y in range(10)] == [196, 193, 184, 169, 148, 121, 88, 49, 4, -47]
hits, pairs = scan(49)
assert hits == {0: 14, 3: 13, 5: 11, 7: 7, 8: 2} and pairs == P
assert {x for x, y in P if y == 3} == {5, -8}
ys = {y for _, y in P}
assert ys == {0, 3, -3, 5, -5, 7, -7, 8, -8} and all(sum(q[1] == y for q in P) == 2 for y in ys)

# solution 2
T = trios(49)
assert T == {(-7, 0, 7), (-8, 3, 5), (-5, -3, 8)}
assert {o[:2] for t in T for o in permutations(t)} == P
for a in range(-9, 10):
    for b in range(-9, 10):
        size = sorted(map(abs, (a, b, -a - b)))
        assert size[0] + size[1] == size[2] and size[0] ** 2 + size[1] ** 2 <= size[2] ** 2
        assert a * a + b * b + (a + b) ** 2 == 2 * f(a, b)
splits = {m: [(p, q) for p in range(10) for q in range(p, 10) if p * p + q * q == 98 - m * m] for m in (7, 8, 9)}
assert splits == {7: [(0, 7)], 8: [(3, 5)], 9: [(1, 4)]}

# traps
assert len({p for p in P if 0 in (p[0], p[1], sum(p))}) == 6
assert 18 - 6 == len(set(permutations((7, -7, 0)))) + len(set(permutations((8, -5, -3)))) == 12
assert len([p for p in P if abs(p[1]) <= 7]) == 14
assert 6 * 4 == 24 and tuple(sorted(-t for t in (-7, 0, 7))) == (-7, 0, 7)

# variant
V = brute(27)
assert [108 - 3 * y * y for y in range(7)] == [108, 105, 96, 81, 60, 33, 0] and 108 - 3 * 49 < 0
vh, vp = scan(27)
assert vh == {3: 9, 6: 0} and vp == V and len(V) == 6
assert V == {(3, 3), (-6, 3), (-3, 6), (-3, -3), (6, -3), (3, -6)}
assert trios(27) == {(-3, -3, 6), (-6, 3, 3)} and len(set(permutations((6, -3, -3)))) == 3 and 36 + 9 + 9 == 54

# figure: the oval's reach, and the 90-degree-free half-turn symmetry
assert 8 < 14 / sqrt(3) < 8.1
assert {(-x, -y) for x, y in P} == P == {(y, x) for x, y in P}

# script contract
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, "")) <= 100 for l in lines)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "18" not in meta["title"]
print(f"ok: main {len(P)}, variant {len(V)}, {len(lines)} lines")
