"""Verify 2026-12-28-two-layers-corner-to-top-edge (amc_practice_amc10_geometry_template:c1-866).

Square ABCD side 18, A=(0,0) B=(18,0) C=(18,18) D=(0,18) (y up), T=(6,18). Fold A onto T: area of the two-layer region?
"""
import json
import sys
from fractions import Fraction as F
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[3] / '.claude/skills/math-explainer/scripts'))
from tts import caption

CHOICES = [120, 126, 132, 144, 162]
CORRECT_INDEX = 0


def shoelace(p):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(p, p[1:] + p[:1]))) / F(2)


def clip(poly, f):
    """Keep the part of a convex polygon where the linear function f >= 0."""
    out = []
    for a, b in zip(poly, poly[1:] + poly[:1]):
        fa, fb = f(a), f(b)
        if fa >= 0: out.append(a)
        if fa * fb < 0:
            t = fa / (fa - fb)
            out.append((a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])))
    return out


def d2(a, b):
    return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2


def solve(w, h, d):
    """w x h sheet, T=(d,h): exact polygons, straight from the definition of a fold."""
    w, h, d = F(w), F(h), F(d)
    T = (d, h)
    side = lambda p: d * p[0] + h * p[1] - (d * d + h * h) / 2      # < 0 on A's side of the crease
    def mirror(p):
        k = 2 * side(p) / (d * d + h * h)
        return (p[0] - k * d, p[1] - k * h)
    sheet = [(F(0), F(0)), (w, F(0)), (w, h), (F(0), h)]
    moved = clip(sheet, lambda p: -side(p))
    stayed = clip(sheet, side)
    flap = [mirror(p) for p in moved]
    two = flap
    for f in (lambda p: p[0], lambda p: w - p[0], lambda p: p[1], lambda p: h - p[1], side):
        two = clip(two, f)
    P = next(p for p in moved if p[0] == 0 and side(p) == 0)
    Q = next(p for p in moved if p[0] == w and side(p) == 0)
    K = mirror((w, F(0)))
    assert mirror((F(0), F(0))) == T
    R = (w, h + (w - d) * (K[1] - h) / (K[0] - d))
    return dict(T=T, P=P, Q=Q, K=K, R=R, C=(w, h), D=(F(0), h), moved=shoelace(moved), stayed=shoelace(stayed),
                two=shoelace(two), over=shoelace([Q, R, K]))


def brute(w, h, d, n=600):
    """Midpoint sampling: a stayed point is doubled when its mirror image was also on the sheet."""
    hits = 0
    for i in range(n):
        for j in range(n):
            x, y = (i + .5) * w / n, (j + .5) * h / n
            k = 2 * (d * x + h * y - (d * d + h * h) / 2) / (d * d + h * h)
            hits += k > 0 and 0 <= x - k * d <= w and 0 <= y - k * h <= h
    return hits * w * h / n / n


# ---------- main ----------
r = solve(18, 18, 6)
A, B = (0, 0), (18, 0)
T, P, Q, K, R, C, D = (r[k] for k in 'TPQKRCD')
assert r['two'] == 120 == CHOICES[CORRECT_INDEX]
assert abs(brute(18, 18, 6) - 120) < 0.5
assert P == (0, 10) and Q == (18, 4) and R == (18, 9) and K == (F(102, 5), F(36, 5)) and K[0] > 18
# solution 1
assert 10 ** 2 == (18 - 10) ** 2 + 6 ** 2 and 18 ** 2 + 6 ** 2 == 360 == 36 * 10
assert 18 - 6 == 12 and 18 ** 2 + 4 ** 2 == 12 ** 2 + (18 - 4) ** 2 and 12 ** 2 == 144 == 36 * 4
assert d2(Q, A) == d2(Q, T) and d2(P, A) == d2(P, T) == 100
assert F(10 + 4, 2) * 18 == 126 == r['moved']
assert (P[0] - T[0]) * (K[0] - T[0]) + (P[1] - T[1]) * (K[1] - T[1]) == 0          # square corner at T
assert (R[0] - K[0]) * (Q[0] - K[0]) + (R[1] - K[1]) * (Q[1] - K[1]) == 0          # and at K
assert d2(P, D) == 8 ** 2 and d2(D, T) == 6 ** 2
assert F(12, 8) == F(3, 2) and d2(C, R) == 9 ** 2 == (6 * F(3, 2)) ** 2 and d2(T, R) == 15 ** 2 == (10 * F(3, 2)) ** 2
assert d2(T, K) == 18 ** 2 and d2(R, K) == 3 ** 2 and d2(K, Q) == 4 ** 2
assert F(3 * 4, 2) == 6 == r['over'] and 126 - 6 == 120
# solution 2
assert 1 * 3 + 3 * -1 == 0 and 9 + 1 == 10 and 3 + 15 == 18 and 9 - 5 == 4 and F(15, 3) == 5
assert (18 - 10, 18 - 4) == (8, 14) and F(8 + 14, 2) * 18 == 198 == r['stayed']
assert (T[0] - P[0], T[1] - P[1]) == (2 * 3, 2 * 4) and 3 * 4 + 4 * -3 == 0
assert (T[0] + 3 * 4, T[1] - 3 * 3) == R
assert shoelace([P, D, T]) == F(6 * 8, 2) == 24 and shoelace([T, C, R]) == F(12 * 9, 2) == 54
assert 198 - 24 - 54 == 120
# traps
assert r['moved'] == 126                       # whole flap
assert 126 + 6 == 132                          # overhang added
assert F(10 + 6, 2) * 18 == 144                # BQ taken as 6
assert F(18 * 18, 2) == 162                    # half the square
assert all(x > r['moved'] for x in CHOICES[2:])

# ---------- variant: 14 wide, 16 tall, DT = 8 ----------
v = solve(14, 16, 8)
assert v['two'] == 85 and abs(brute(14, 16, 8) - 85) < 0.4
assert v['P'] == (0, 10) and v['Q'] == (14, 3) and v['R'] == (14, 8) and v['K'] == (F(82, 5), F(24, 5))
assert 10 ** 2 == (16 - 10) ** 2 + 8 ** 2 and 14 ** 2 + 3 ** 2 == 6 ** 2 + (16 - 3) ** 2
assert F(10 + 3, 2) * 14 == 91 == v['moved']
assert 16 - 10 == 6 == 14 - 8                  # PD = TC, so TCR and PDT are the same size
assert d2(v['T'], v['R']) == 10 ** 2 and d2(v['C'], v['R']) == 8 ** 2 and d2(v['T'], v['K']) == 14 ** 2
assert 14 - 10 == 4 and d2(v['R'], v['K']) == 4 ** 2 and d2(v['K'], v['Q']) == 3 ** 2
assert F(4 * 3, 2) == 6 == v['over'] and 91 - 6 == 85

# ---------- script limits ----------
n = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 58
caps = [caption(l, True) for l in lines]
for c in caps:
    if len(c) > 95: print('LONG', len(c), c)
if '-v' in sys.argv: print('\n'.join(caps))
print('main', r['two'], 'variant', v['two'], 'lines', len(lines), 'ALL OK')
