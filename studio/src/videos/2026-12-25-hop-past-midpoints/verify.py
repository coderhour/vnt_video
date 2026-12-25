"""Checks every number and figure coordinate in this video. Run from anywhere: python3 verify.py"""
import json
import random
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
SLUG = HERE.name
ROOT = HERE.parents[3]


def sub(a, b): return a[0] - b[0], a[1] - b[1]
def cross(u, v): return u[0] * v[1] - u[1] * v[0]
def mid(a, b): return F(a[0] + b[0]) / 2, F(a[1] + b[1]) / 2
def refl(p, m): return 2 * m[0] - p[0], 2 * m[1] - p[1]


def area(*pts):
    return abs(sum(F(cross(p, q)) for p, q in zip(pts, pts[1:] + pts[:1]))) / 2


def convex(pts):
    n = len(pts)
    return all(cross(sub(pts[(i + 1) % n], pts[i]), sub(pts[(i + 2) % n], pts[(i + 1) % n])) > 0 for i in range(n))


def inside(p, pts):
    return all(cross(sub(b, a), sub(p, a)) > 0 for a, b in zip(pts, pts[1:] + pts[:1]))


def mids(pts): return [mid(a, b) for a, b in zip(pts, pts[1:] + pts[:1])]


def crossing(a, b, c, d):
    """Where lines ab and cd meet."""
    t = F(cross(sub(c, a), sub(d, c))) / cross(sub(b, a), sub(d, c))
    return a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])


def check_quad(Q, P):
    """Every claim of both solutions, for convex Q (counterclockwise) and P inside."""
    A, B, C, D = Q
    M, S = mids(Q), area(*Q)
    N = [refl(P, m) for m in M]
    assert area(*N) == 2 * S == 4 * area(*M)
    # Solution 1: corners are quarters, the midpoint shape is half
    assert area(M[0], B, M[1]) * 4 == area(A, B, C)
    assert area(M[2], D, M[3]) * 4 == area(A, C, D)
    assert area(M[0], B, M[1]) + area(M[2], D, M[3]) == S / 4
    assert area(M[3], A, M[0]) + area(M[1], C, M[2]) == S / 4
    assert area(*M) == S / 2
    # Solution 2: the new sides equal the diagonals as arrows; moving P slides the shape
    assert sub(N[1], N[0]) == sub(C, A) == sub(N[2], N[3])
    assert sub(N[2], N[1]) == sub(D, B) == sub(N[3], N[0])
    X = crossing(A, C, B, D)
    assert inside(X, Q)
    K = [refl(X, m) for m in M]
    assert len({sub(k, n) for k, n in zip(K, N)}) == 1
    # twins: equal areas, and with P = X each corner lies on an edge of the new shape (no gaps)
    twins = [area(a, b, k) for a, b, k in zip(Q, Q[1:] + Q[:1], K)]
    assert twins == [area(a, b, X) for a, b in zip(Q, Q[1:] + Q[:1])] and sum(twins) == S
    for i, v in enumerate(Q):
        assert cross(sub(v, K[i - 1]), sub(K[i], v)) == 0


rng = random.Random(107)
done = 0
while done < 400:
    Q = [(rng.randint(-20, 20), rng.randint(-20, 20)) for _ in range(4)]
    P = (F(rng.randint(-40, 40), 2), F(rng.randint(-40, 40), 2))
    if convex(Q) and inside(P, Q):
        check_quad(Q, P)
        done += 1

# the numbers: 18 -> 9 -> 36
assert F(18, 2) == 9 and 4 * 9 == 36 == 18 + 18
# traps
assert 2 * 9 == 18 and 18 + 9 == 27 and 4 * 18 == 72

# variant: triangle, any P inside; area 20 -> 5 -> 20
done = 0
while done < 400:
    T = [(rng.randint(-20, 20), rng.randint(-20, 20)) for _ in range(3)]
    P = (F(rng.randint(-40, 40), 2), F(rng.randint(-40, 40), 2))
    if convex(T) and inside(P, T):
        assert area(*mids(T)) * 4 == area(*T) == area(*[refl(P, m) for m in mids(T)])
        done += 1
assert F(20, 4) == 5 and 4 * 5 == 20

# figure coordinates in brief.md (screen px = (272 + 32x, 672 - 32y))
Q, P = [(0, 0), (14, 0), (16, 10), (3, 9)], (9, 3)
def px(p): return round(float(272 + 32 * p[0]), 1), round(float(672 - 32 * p[1]), 1)
check_quad(Q, P)
M = mids(Q)
N = [refl(P, m) for m in M]
X = crossing(Q[0], Q[2], Q[1], Q[3])
K = [refl(X, m) for m in M]
assert [px(p) for p in Q] == [(272, 672), (720, 672), (784, 352), (368, 384)]
assert [px(p) for p in M] == [(496, 672), (752, 512), (576, 368), (320, 528)]
assert [px(p) for p in N] == [(432, 768), (944, 448), (592, 160), (80, 480)]
assert px(P) == (560, 576) and px(X) == (526, 513.3)
assert [px(p) for p in K] == [(466, 830.7), (978, 510.7), (626, 222.7), (114, 542.7)], [px(p) for p in K]
assert inside(P, M) and inside(X, M)
# four copies of the midpoint shape tile the new shape: N0 + i*u + j*v
u, v = sub(M[1], M[0]), sub(M[3], M[0])
assert (N[0][0] + 2 * u[0] + 2 * v[0], N[0][1] + 2 * u[1] + 2 * v[1]) == N[2]
assert sub(N[1], N[0]) == (2 * u[0], 2 * u[1]) and sub(N[3], N[0]) == (2 * v[0], 2 * v[1])
assert (32 * u[0], -32 * u[1]) == (256, -160) and (32 * v[0], -32 * v[1]) == (-176, -144)
# P's slide path for solution 2 stays inside the garden
STOPS = [(F(21, 2), F(9, 2)), (F(15, 2), 2)]
for p in [P, *STOPS, X]:
    assert inside(p, Q)
    for m in M:
        x, y = px(refl(p, m))
        assert 20 <= x <= 1010 and 100 <= y <= 860, (p, x, y)
assert [px(p) for p in STOPS] == [(608, 528), (512, 608)]
# variant figure, px
T, P3 = [(180, 675), (860, 675), (420, 205)], (480, 535)
assert mids(T) == [(520, 675), (640, 440), (300, 440)]
assert [refl(P3, m) for m in mids(T)] == [(560, 815), (800, 345), (120, 345)]
assert inside(P3, [T[0], T[2], T[1]])

# bank, script and meta
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c5-107" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            return next((r for r in map(find, o) if r), None)
    q = find(json.loads(bank.read_text()))
    assert q["choices"][q["correct_index"]] == r"\(36\)"
n = json.loads((HERE / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60, len(lines)
for l in lines:
    assert len(n["captions"].get(l, l)) <= 105, (len(l), l)
assert set(n["captions"]) <= set(lines)
meta = json.loads((ROOT / "videos" / SLUG / "meta.json").read_text())
assert meta["title"] == n["title"] and len(meta["title"]) <= 60
print("all checks pass:", len(lines), "lines; title", len(meta["title"]), "chars")
