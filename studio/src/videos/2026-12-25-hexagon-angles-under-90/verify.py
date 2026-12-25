"""Checks for amc_practice_amc10_geometry_template:c2-060 and every number in the video. Run: python3 verify.py"""
import json, math
from pathlib import Path

r3, pi = math.sqrt(3), math.pi
close = lambda a, b, e=1e-9: abs(a - b) < e
HERE = Path(__file__).resolve().parent


def angle(p, x, y):
    a, b = (x[0] - p[0], x[1] - p[1]), (y[0] - p[0], y[1] - p[1])
    return math.degrees(math.acos(max(-1, min(1, (a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))))


def inside(p, poly):
    n = len(poly)
    return all((poly[(i + 1) % n][0] - poly[i][0]) * (p[1] - poly[i][1]) - (poly[(i + 1) % n][1] - poly[i][1]) * (p[0] - poly[i][0]) > 0 for i in range(n))


def grid_area(poly, sides, test, n=700):
    """Area of points of poly whose list of angles to the given sides passes test (straight from the definition)."""
    h = 4 / n
    pts = ((-2 + (i + .5) * h, -2 + (j + .5) * h) for i in range(n) for j in range(n))
    return sum(test([angle(p, *s) for s in sides]) for p in pts if inside(p, poly)) * h * h


# Figure coordinates (y up)
A, B, C, D, E, F = HEX = [(-1, -r3), (1, -r3), (2, 0), (1, r3), (-1, r3), (-2, 0)]
O = (0, 0)
SIDES = [(HEX[i], HEX[(i + 1) % 6]) for i in range(6)]
assert all(close(math.dist(*s), 2) for s in SIDES)

# Bank answer, from the definition alone
ans = 3 * r3 - pi
good = grid_area(HEX, SIDES, lambda a: max(a) < 90)
assert close(good, ans, .01), good
root = next((p for p in [Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')] if p.exists()), None)
if root:
    bank = json.loads(root.read_text())
    q = next(q for q in (bank if isinstance(bank, list) else bank['questions']) if q['id'] == 'c2-060')
    assert q['correct_index'] == 1 and q['choices'][1] == r'\(3\sqrt{3}-\pi\)'

# Solution 1
M, N, N2 = (0, -r3), (-.5, -r3 / 2), (.5, -r3 / 2)  # midpoints of AB, OA, OB
M2 = ((A[0] + F[0]) / 2, (A[1] + F[1]) / 2)  # midpoint of FA
for d in [(M, A), (M, B), (M, N), (M, N2), (N, N2), (A, N), (O, N), (M2, N), (M2, A)]:
    assert close(math.dist(*d), 1)
small_hex = 6 * r3 / 4
cap = pi / 6 - r3 / 4
assert close(small_hex, 3 * r3 / 2) and close(6 * cap, pi - 3 * r3 / 2)
assert close(small_hex - 6 * cap, ans)
# thales inside / on / outside, with the drawn points
Pon = (math.cos(math.radians(115)), -r3 + math.sin(math.radians(115)))
Pin, Pout = (-.25, -r3 + .5), (-.25, -r3 + 1.5)
assert close(angle(Pon, A, B), 90, 1e-6) and angle(Pin, A, B) > 90 > angle(Pout, A, B)
Q = (.3846153846, -r3 + .9230769231)  # A->Pin extended to the arc
assert close(math.dist(M, Q), 1, 1e-6) and close((Q[1] + r3) / (Q[0] + 1), (Pin[1] + r3) / (Pin[0] + 1), 1e-6)
assert close(angle(Pin, A, B), 90 + angle(B, Pin, Q), 1e-5)

# Solution 2: one slice
piece = r3 / 2 - pi / 6
assert close(6 * piece, ans)
slice_good = grid_area([A, B, O], SIDES, lambda a: max(a) < 90)
assert close(slice_good, piece, .01)
# inside slice OAB, whatever a side other than AB spoils is already spoiled by AB
assert grid_area([A, B, O], SIDES, lambda a: max(a[1:]) >= 90 > a[0]) == 0

# Traps
assert close(small_hex + 6 * cap, pi)                      # D
assert close(6 * r3 - ans, 3 * r3 + pi)                    # E
lens = 2 * cap
assert close(6 * r3 - 3 * pi + 6 * lens, ans)              # A + the six overlaps = right answer
assert grid_area(HEX, SIDES, lambda a: sum(t >= 90 for t in a) > 2) == 0
vals = [6 * r3 - 3 * pi, ans, 3 * r3 / 2, pi, 3 * r3 + pi]
assert [round(v, 2) for v in vals] == [.97, 2.05, 2.60, 3.14, 8.34] and round(6 * r3, 2) == 10.39
assert ans < 6 * r3 / 2                                     # the hook: less than half

# Intro / thumb points: the spoiled one and the good one
assert 127.5 < angle((.25, -1.27), A, B) < 128.5  # label it 128°
assert max(angle((.2, .15), *s) for s in SIDES) < 90

# Variant: square of side 2, angles APB and BPC under 90
SQ = [(-1, -1), (1, -1), (1, 1), (-1, 1)]
v = 3 - pi / 2
assert close(2 - 2 * (pi / 4 - 1 / 2), v)
assert close(grid_area(SQ, [(SQ[0], SQ[1]), (SQ[1], SQ[2])], lambda a: max(a) < 90), v, .01)

# Script format
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60
long = [l for l in lines if len(l) > 105]
assert not long, long
print('ok', len(lines), 'lines; answer', round(ans, 4), 'variant', round(v, 4))
