"""Checks for 2026-12-28-cubes-gap-49-times (amc_practice_amc10_algebra_template:c2-058).
Ordered integer pairs, x != y, with x^3 - y^3 = 49(x - y): 18 (choice D). Variant with 12: 4."""
import json
from itertools import permutations
from math import isqrt, sqrt
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name


def brute(k):
    """The question as asked, cubes and all. |x|, |y| <= sqrt(4k/3), so 60 is far enough."""
    return {(x, y) for x in range(-60, 61) for y in range(-60, 61) if x != y and x**3 - y**3 == k * (x - y)}


def scan(k):
    """Solution 1: 4k - 3y^2 = (2x + y)^2. Returns {y: root} for y >= 0 and all pairs, x = y included."""
    hits, pairs, y = {}, set(), 0
    while (left := 4 * k - 3 * y * y) >= 0:
        r = isqrt(left)
        if r * r == left:
            hits[y] = r
            for v in (y, -y):
                for root in (r, -r):
                    assert (root - v) % 2 == 0  # same parity, so x is whole
                    pairs.add(((root - v) // 2, v))
        y += 1
    return hits, pairs


def trios(k):
    """Solution 2: three numbers adding to 0 with squares adding to 2k (sorted)."""
    m = isqrt(2 * k)
    return {tuple(sorted((a, b, -a - b))) for a in range(-m, m + 1) for b in range(-m, m + 1) if a * a + b * b + (a + b) ** 2 == 2 * k}


# main answer and the bank key
P = brute(49)
assert len(P) == 18 and 60 > sqrt(4 * 49 / 3)
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-058":
                yield o
            o = o.values()
        elif not isinstance(o, list):
            return
        for v in o:
            yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert q["choices"] == [rf"\({c}\)" for c in (9, 12, 14, 18, 24)] and q["correct_index"] == 3

# hook and its payoff
assert 8**3 == 512 and (8, -3) in P
assert 8**3 - (-3) ** 3 == 512 + 27 == 539 == 49 * 11 and 8 - -3 == 11
assert {(7, 0), (0, 7)} <= P

# solution 1: factor, divide, complete the square, scan
for x in range(-9, 10):
    for y in range(-9, 10):
        s = x * x + x * y + y * y
        assert x**3 - y**3 == (x - y) * s
        assert (2 * x + y) ** 2 == 4 * x * x + 4 * x * y + y * y == 4 * s - 3 * y * y
        assert x * x + y * y + (x + y) ** 2 == 2 * s
assert [196 - 3 * y * y for y in range(10)] == [196, 193, 184, 169, 148, 121, 88, 49, 4, -47]
hits, pairs = scan(49)
assert hits == {0: 14, 3: 13, 5: 11, 7: 7, 8: 2} and pairs == P
assert {x for x, y in P if y == 3} == {5, -8}
assert all(3 * x * x != 49 for x in range(-9, 10))  # x = y never happens
ys = {y for _, y in P}
assert ys == {0, 3, -3, 5, -5, 7, -7, 8, -8} and all(sum(p[1] == y for p in P) == 2 for y in ys)

# solution 2
TR = trios(49)
assert TR == {(-7, 0, 7), (-8, 3, 5), (-5, -3, 8)}
orders = [o[:2] for t in TR for o in permutations(t)]
assert len(orders) == len(set(orders)) == 18 and set(orders) == P
assert 10**2 > 98 and 36 + 36 < 98
assert max(p * p + (m - p) ** 2 for m in range(7) for p in range(m + 1)) == 36
splits = {m: [(p, q) for p in range(10) for q in range(p, 10) if p * p + q * q == 98 - m * m] for m in (7, 8, 9)}
assert splits == {7: [(0, 7)], 8: [(3, 5)], 9: [(1, 4)]}

# traps: A swaps merged, B one 8-trio missed, C no zeros, E the 7-trio twice
assert len({frozenset(p) for p in P}) == 9
assert len({o[:2] for t in ((7, -7, 0), (8, -5, -3)) for o in permutations(t)}) == 12
assert len([p for p in P if 0 not in p]) == 14 and {p for p in P if 0 in p} == {(7, 0), (-7, 0), (0, 7), (0, -7)}
assert 6 * (len(TR) + 1) == 24 and tuple(sorted(-t for t in (-7, 0, 7))) == (-7, 0, 7)

# variant
V = brute(12)
assert V == {(-4, 2), (-2, 4), (4, -2), (2, -4)}
assert [48 - 3 * y * y for y in range(6)] == [48, 45, 36, 21, 0, -27]
vh, vp = scan(12)
assert vh == {2: 6, 4: 0} and vp - V == {(2, 2), (-2, -2)}
assert {x for x, y in vp if y == 2} == {2, -4} and {x for x, y in vp if y == 4} == {-2}

# figure: the oval meets the line y = x just past (4, 4), which is not a solution
assert 4 < 7 / sqrt(3) < 4.05 and 3 * 4 * 4 == 48 and 8 < 14 / sqrt(3) < 8.1

# script contract
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 95 for l in lines)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "18" not in meta["title"]
print(f"ok: main {len(P)}, variant {len(V)}, {len(lines)} lines")
