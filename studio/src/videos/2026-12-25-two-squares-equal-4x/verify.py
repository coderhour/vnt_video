"""Checks for 2026-12-25-two-squares-equal-4x (amc_practice_amc10_algebra_template:c6-149).
Sum of x + y over integer pairs with x^2 - 2xy + 2y^2 = 4x: 24 (choice B). Variant with 6x: 36."""
import json
from math import cos, isclose, isqrt, sin, sqrt, tau
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
SLUG = HERE.name
R = range(-80, 81)


def left(x, y):
    return x * x - 2 * x * y + 2 * y * y


def brute(k):
    return {(x, y) for x in R for y in R if left(x, y) == k * x}


def total(pairs):
    return sum(x + y for x, y in pairs)


def right(y, k=4):
    """Completed square: (x - y - k/2)^2 = right(y)."""
    return (y + k // 2) ** 2 - 2 * y * y


# main answer and the bank key
P = brute(4)
assert P == {(0, 0), (4, 0), (4, 4), (8, 4)} and total(P) == 24
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_algebra_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c6-149":
                yield o
            o = o.values()
        elif not isinstance(o, list):
            return
        for v in o:
            yield from find(v)
    q = next(find(json.loads(bank.read_text())))
    assert q["choices"] == [rf"\({c}\)" for c in (16, 24, 28, 32, 40)] and q["correct_index"] == 1

# solution 1: both sides differ by the same amount for every x, y, so the two equations are the same
for x in range(-20, 21):
    for y in range(-20, 21):
        assert left(x, y) - 4 * x == x * x - (2 * y + 4) * x + 2 * y * y == (x - y - 2) ** 2 - right(y)
        assert right(y) == 4 + 4 * y - y * y == 8 - (y - 2) ** 2
        # solution 2, with d = x - y
        d = x - y
        assert left(x, y) == d * d + y * y and 4 * x == 4 * d + 4 * y
        assert left(x, y) - 4 * x == (d - 2) ** 2 + (y - 2) ** 2 - 8
        assert left(x, y) - 6 * x == (d - 3) ** 2 + (y - 3) ** 2 - 18
assert {y: right(y) for y in range(-1, 6)} == {-1: -1, 0: 4, 1: 7, 2: 8, 3: 7, 4: 4, 5: -1}
assert all(right(y) < 0 for y in R if y < 0 or y > 4)
assert [y for y in R if right(y) >= 0 and isqrt(right(y)) ** 2 == right(y)] == [0, 4]
assert left(8, 4) == 64 - 64 + 32 == 4 * 8
assert sorted(x + y for x, y in P) == [0, 4, 8, 12]

# solution 2
assert [(a, b) for a in (0, 1, 4) for b in (0, 1, 4) if a + b == 8] == [(4, 4)]
assert {(d + y, y) for d in (0, 4) for y in (0, 4)} == P

# traps
xs, ys = sum(x for x, _ in P), sum(y for _, y in P)
assert (xs, ys) == (16, 8) and 2 * xs == 32
assert total(P | {(0, 4)}) == 28 and total(P | {(0, 4), (4, 8)}) == 40
assert (left(0, 4), 4 * 0) == (32, 0) and (left(4, 8), 4 * 4) == (80, 16)

# variant
V = brute(6)
assert V == {(0, 0), (6, 0), (6, 6), (12, 6)} == {(d + y, y) for d in (0, 6) for y in (0, 6)} and total(V) == 36
sq = (0, 1, 4, 9, 16)
assert [(a, b) for a in sq for b in sq if a + b == 18] == [(9, 9)]
assert sorted(x + y for x, y in V) == [0, 6, 12, 18]
assert [right(y, 6) for y in range(-2, 9)] == [-7, 2, 9, 14, 17, 18, 17, 14, 9, 2, -7]

# figure: d = 2 + sqrt(8) cos t, y = 2 + sqrt(8) sin t, x = d + y; the oval spans x from 0 to 8
pts = []
for i in range(3600):
    t = tau * i / 3600
    y = 2 + sqrt(8) * sin(t)
    x = 2 + sqrt(8) * cos(t) + y
    assert isclose(left(x, y), 4 * x, abs_tol=1e-9)
    pts.append((x, y))
assert abs(min(p[0] for p in pts)) < 1e-9 and abs(max(p[0] for p in pts) - 8) < 1e-9
assert -0.83 < min(p[1] for p in pts) < -0.82 and 4.82 < max(p[1] for p in pts) < 4.83

# script contract
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60 and "24" not in meta["title"]
print(f"ok: main {total(P)}, variant {total(V)}, {len(lines)} lines")
