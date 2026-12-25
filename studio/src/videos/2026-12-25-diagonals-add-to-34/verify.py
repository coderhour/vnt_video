"""Checks every number and figure coordinate in this video. Run from anywhere: python3 verify.py"""
import json
import math
import random
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def mid(a, b): return (a[0] + b[0]) / 2, (a[1] + b[1]) / 2


def area(pts):
    return abs(sum(p[0] * q[1] - p[1] * q[0] for p, q in zip(pts, pts[1:] + pts[:1]))) / 2


def convex(pts):
    n = len(pts)
    c = [(pts[(i + 1) % n][0] - pts[i][0]) * (pts[(i + 2) % n][1] - pts[(i + 1) % n][1])
         - (pts[(i + 1) % n][1] - pts[i][1]) * (pts[(i + 2) % n][0] - pts[(i + 1) % n][0]) for i in range(n)]
    return all(x > 0 for x in c) or all(x < 0 for x in c)


def quad(ac, bd, p, h):
    """AC on the x-axis, BD vertical at x = p, B at height h."""
    return [(0, 0), (p, h), (ac, 0), (p, h - bd)]


def areas(total, seg, trials=400):
    """Every split of the diagonals (found by bisection on MN) with random crossing points: set of areas."""
    rnd, out = random.Random(1), set()
    for _ in range(trials):
        u, v = rnd.uniform(.05, .95), rnd.uniform(.05, .95)

        def gap(ac):
            A, B, C, D = quad(ac, total - ac, u * ac, v * (total - ac))
            return math.dist(mid(A, B), mid(C, D)) - seg
        for lo, hi in [(1e-9, total / 2), (total / 2, total - 1e-9)]:
            assert gap(lo) * gap(hi) < 0
            up = gap(hi) > 0
            for _ in range(80):
                m = (lo + hi) / 2
                lo, hi = (lo, m) if (gap(m) > 0) == up else (m, hi)
            q = quad(lo, total - lo, u * lo, v * (total - lo))
            assert convex(q)
            out.add(round(area(q), 6))
    return out


assert areas(34, 13) == {120.0}
assert areas(18, 7) == {32.0}
# solution 1: only whole-number legs with sum 17 and longest side 13
assert [(a, 17 - a) for a in range(1, 9) if a * a + (17 - a) ** 2 == 169] == [(5, 12)]
assert 24 * 10 / 2 == 120 == 17**2 - 13**2 == 4 * (5 * 12 / 2)
# traps
assert 5 * 12 == 60 and 10 * 24 == 240 and 13**2 == 169 and 17 * 17 / 2 == 144.5
assert round(math.hypot(8.5, 8.5), 2) == 12.02
# variant: legs are not whole
assert all(a * a + (9 - a) ** 2 != 49 for a in range(1, 9)) and 9**2 - 7**2 == 32
VA = (9 + math.sqrt(17)) / 2
assert abs(math.hypot(VA, 9 - VA) - 7) < 1e-9 and round(VA, 2) == 6.56 and round(9 - VA, 2) == 2.44

# main figure, px (y down): 36 px per unit
px = lambda p: (100 + 36 * p[0], 520 - 36 * p[1])
Q = A, B, C, D = quad(24, 10, 8, 7)
assert convex(Q) and area(Q) == 120
assert [px(p) for p in Q] == [(100, 520), (388, 268), (964, 520), (388, 628)]
M, K, N, L = mid(A, B), mid(B, C), mid(C, D), mid(D, A)
assert [px(p) for p in (M, K, N, L)] == [(244, 394), (676, 394), (676, 574), (244, 574)]
assert math.dist(M, N) == 13 and math.dist(M, K) == 12 and math.dist(K, N) == 5
assert area([M, K, N, L]) == 60
assert len({round(math.dist(p, q), 6) for p, q in zip(Q, Q[1:] + Q[:1])}) == 4  # no equal sides
# MN misses the crossing point P(8, 0) by a visible 60+ px
t = (8 - M[0]) / (N[0] - M[0])
assert 36 * (M[1] + t * (N[1] - M[1])) * 12 / 13 > 60
# big square 17 x 17, px: top-left (120, 160); the top-right corner triangle is MKN slid by (56, -234)
SQ = [(120, 160), (732, 160), (732, 772), (120, 772)]
H = [(300, 160), (732, 340), (552, 772), (120, 592)]
assert all(b[0] - a[0] in (612, 0, -612) for a, b in zip(SQ, SQ[1:]))
assert all(abs(math.dist(a, b) - 13 * 36) < 1e-9 for a, b in zip(H, H[1:] + H[:1]))
assert abs(math.dist(H[0], H[2]) - 13 * 36 * math.sqrt(2)) < 1e-9
assert [(x + 56, y - 234) for x, y in map(px, (M, K, N))] == [H[0], SQ[1], H[1]]
assert abs(area(SQ) - area(H) - 120 * 36**2) < 1e-6
# box: x 100..964, y 268..628, split at its middle lines x = 532, y = 448 into four 12 x 5 rectangles
assert (964 - 100, 628 - 268) == (2 * 432, 2 * 180) and (100 + 432, 268 + 180) == (532, 448)
# variant figure, px: 64 px per unit, A (100, 520)
V = quad(2 * VA, 18 - 2 * VA, 5, 3.2)
assert convex(V) and abs(math.dist(mid(V[0], V[1]), mid(V[2], V[3])) - 7) < 1e-9 and abs(area(V) - 32) < 1e-9
vp = lambda p: (round(100 + 64 * p[0]), round(520 - 64 * p[1]))
assert [vp(p) for p in V] == [(100, 520), (420, 315), (940, 520), (420, 627)], [vp(p) for p in V]
assert [vp(mid(V[0], V[1])), vp(mid(V[1], V[2])), vp(mid(V[2], V[3]))] == [(260, 418), (680, 418), (680, 574)], \
    [vp(mid(V[0], V[1])), vp(mid(V[1], V[2])), vp(mid(V[2], V[3]))]

# bank, script and meta
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c2-048" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(120\)"
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
assert all(len(n["captions"].get(l, l)) <= 105 for l in lines) and set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60
print("all checks pass:", len(lines), "lines; title", len(meta["title"]), "chars")
