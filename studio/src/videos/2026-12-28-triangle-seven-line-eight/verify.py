"""Checks every number in narration.json / brief.md (bank answer, both solutions, traps, variant, figure coords)."""
import json, math, re
from pathlib import Path
from sympy import sqrt, Rational as R, simplify

BANK = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
r3 = sqrt(3)
S3 = math.sqrt(3)


def close(a, b, eps=1e-7):
    assert abs(a - b) < eps, (a, b)


def near(pt, x, y):
    close(pt[0], x, 1e-3); close(pt[1], y, 1e-3)


def area(*p):
    return abs(sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(p, p[1:] + p[:1]))) / 2


def angle(p, v, q):
    a, b = (p[0] - v[0], p[1] - v[1]), (q[0] - v[0], q[1] - v[1])
    return math.degrees(math.acos(max(-1, min(1, (a[0] * b[0] + a[1] * b[1]) / math.hypot(*a) / math.hypot(*b)))))


def rot(p, c, deg):
    t = math.radians(deg)
    x, y = p[0] - c[0], p[1] - c[1]
    return (c[0] + x * math.cos(t) - y * math.sin(t), c[1] + x * math.sin(t) + y * math.cos(t))


def foot(p, a, b):
    d = (b[0] - a[0], b[1] - a[1])
    t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] ** 2 + d[1] ** 2)
    return (a[0] + t * d[0], a[1] + t * d[1])


def on(r, deg):
    return (r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg)))


# main question, purely numeric: walk C along the arc BD away from A until AC = 8 (both spots, left and right)
rad = 7 / S3
A, B, D = on(rad, 90), on(rad, 210), on(rad, 330)
for u, v in ((A, B), (B, D), (D, A)):
    close(math.dist(u, v), 7)


def solve(lo, hi):  # AC grows from lo to hi
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if math.dist(A, on(rad, mid)) < 8 else (lo, mid)
    return on(rad, lo)


C, mirror = solve(210, 270), solve(330, 270)
for c in (C, mirror):
    close(math.dist(A, c), 8, 1e-6); close(area(A, B, c, D), 16 * S3, 1e-6)
close(math.dist(B, C), 3, 1e-6); close(math.dist(C, D), 5, 1e-6); close(math.dist(mirror, B), 5, 1e-6)

# solution 1
for ang in (angle(A, C, B), angle(A, D, B), angle(A, C, D), angle(A, B, D)):
    close(ang, 60, 1e-5)
F, G = foot(A, C, B), foot(A, C, D)
for f, x in ((F, B), (G, D)):
    close(math.dist(C, f), 4, 1e-6); close(math.dist(A, f), 4 * S3, 1e-6); close(math.dist(f, x), 1, 1e-5)
assert 8**2 - 4**2 == 48 == (4 * r3) ** 2 and 7**2 - 48 == 1 and 4 - 1 == 3 and 4 + 1 == 5
close(math.dist(C, F), math.dist(C, B) + math.dist(B, F), 1e-6)  # B between C and F
close(math.dist(C, D), math.dist(C, G) + math.dist(G, D), 1e-6)  # G between C and D
close(angle(A, B, C) + angle(A, D, C), 180, 1e-5)
assert angle(A, B, C) > 95                                       # not a right angle
assert 7**2 + 3**2 != 8**2 and 7**2 + 5**2 != 8**2               # so the two short sides can't be equal
assert R(3, 2) * 4 * r3 == 6 * r3 and R(5, 2) * 4 * r3 == 10 * r3 and 6 * r3 + 10 * r3 == 16 * r3
close(area(A, B, C), 6 * S3, 1e-6); close(area(A, C, D), 10 * S3, 1e-6)

# solution 2: spin ABC by 60 degrees about A
Q = rot(C, A, 60)
close(math.dist(rot(B, A, 60), D), 0); close(angle(C, D, Q), 180, 1e-3)
for u, v in ((A, C), (A, Q), (C, Q)):
    close(math.dist(u, v), 8, 1e-6)
assert r3 / 4 * 64 == 16 * r3

# bank choices and trap sums
q = next(x for x in json.loads(BANK.read_text())["questions"] if x["id"] == "c1-625")
assert q["correct_index"] == 3
vals = [r3 * (R(int(m[1]), int(m[3])) if m[1] else int(m[4])) for m in
        (re.fullmatch(r"\\\((?:\\frac\{(\d+)(\\sqrt\{3\})\}\{(\d+)\}|(\d+)\\sqrt\{3\})\\\)", c) for c in q["choices"])]
assert vals[3] == 16 * r3
top, low = r3 / 4 * 49, R(1, 2) * 3 * (5 * r3 / 2)
assert low == 15 * r3 / 4 and simplify(top + low - vals[3]) == 0
close(area(A, B, D), float(top)); close(area(B, C, D), float(low), 1e-6)
H = foot(D, B, C)
close(math.dist(D, H), 5 * S3 / 2, 1e-6); close(angle(H, C, D), 60, 1e-5)
assert vals[0] == top                                            # A: triangle ABD only
assert vals[1] == r3 / 4 * 7 * 8                                 # B: seven times eight in the side-squared formula
assert vals[2] == 3 * 5 * r3 == 4 * low                          # C
assert simplify(vals[4] - (top + 3 * (5 * r3 / 2))) == 0         # E: lower piece without the one half

# variant: right angle at A, AC = 6. Any spot of C on the arc gives 18
for t in range(-40, 41, 4):
    r = 3 / math.cos(math.radians(t))
    a, b, d, c = on(r, 90), on(r, 180), on(r, 0), on(r, 270 + 2 * t)
    close(math.dist(a, c), 6); close(math.dist(a, b), math.dist(a, d)); close(angle(b, a, d), 90, 1e-5)
    close(area(a, b, c, d), 18)
    z = rot(c, a, 90)
    close(math.dist(rot(b, a, 90), d), 0); close(angle(c, d, z), 180, 1e-3); close(math.dist(a, z), 6)
    if t == -12:
        near(a, 0, 3.0670); near(b, -3.0670, 0); near(d, 3.0670, 0); near(c, -1.2475, -2.8019); near(z, 5.8689, 1.8195)

# brief coordinates (circle center at the origin)
near(A, 0, 4.0415); near(B, -3.5, -2.0207); near(D, 3.5, -2.0207); near(C, -1.1429, -3.8765)
near(F, -4.2857, -1.4021); near(G, 2.5714, -2.3919); near(Q, 6.2857, -0.9073); near(H, 0.8214, -5.4230)

n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58
assert not [l for l in lines if re.search(r"\bP\b", l)]          # the parent's point P must not leak in
print("all checks passed", len(lines), "lines; longest", max(map(len, lines)))
print(*[f"{len(l)} {l}" for l in lines if len(l) > 95], sep="\n")
