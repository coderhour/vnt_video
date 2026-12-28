"""Checks for amc_practice_amc10_geometry_template:c1-480 (radius 25) and its variant (radius 17)."""
import json, math, random
from pathlib import Path


def pt(deg, r=1.0):
    """Maths coordinates, y up, centre O = (0, 0)."""
    return r * math.cos(math.radians(deg)), r * math.sin(math.radians(deg))


def dist(p, q):
    return math.hypot(p[0] - q[0], p[1] - q[1])


def dot(p, q, r, s):
    """(q - p) . (s - r)"""
    return (q[0] - p[0]) * (s[0] - r[0]) + (q[1] - p[1]) * (s[1] - r[1])


def meet(a, c, b, d):
    ux, uy, vx, vy = c[0] - a[0], c[1] - a[1], d[0] - b[0], d[1] - b[1]
    t = ((b[0] - a[0]) * vy - (b[1] - a[1]) * vx) / (ux * vy - uy * vx)
    return a[0] + t * ux, a[1] + t * uy


def near(x, y, eps=1e-6):
    return abs(x - y) < eps


def ang(p, v, q):
    return math.degrees(math.acos(dot(v, p, v, q) / dist(v, p) / dist(v, q)))


# --- blind numeric check, no arc theorem: perpendicular chords through a random point of the unit circle,
# moved until AB : CD is right; scaling AB to its real length then scales the radius 1 to the answer.
def chords(px, py, th):
    def ends(t):
        ux, uy = math.cos(t), math.sin(t)
        b = px * ux + py * uy
        s = math.sqrt(b * b - (px * px + py * py - 1))
        return (px + (-b + s) * ux, py + (-b + s) * uy), (px + (-b - s) * ux, py + (-b - s) * uy)
    c, a = ends(th)
    d, b = ends(th + math.pi / 2)
    return dist(a, b), dist(c, d)


def radii(ab, cd):
    random.seed(1)
    found = []
    for _ in range(500):
        th, phi = random.uniform(0, 2 * math.pi), random.uniform(0, 2 * math.pi)

        def f(rho):
            x, y = chords(rho * math.cos(phi), rho * math.sin(phi), th)
            return x * cd - y * ab
        s = [i * .9999 / 400 for i in range(401)]
        for lo, hi in zip(s, s[1:]):
            if f(lo) * f(hi) < 0:
                up = f(hi) > 0
                for _ in range(60):
                    m = (lo + hi) / 2
                    lo, hi = (lo, m) if (f(m) > 0) == up else (m, hi)
                found.append(ab / chords(lo * math.cos(phi), lo * math.sin(phi), th)[0])
    assert len(found) > 50, len(found)
    return found


assert all(near(r, 25) for r in radii(48, 14))
assert all(near(r, 17) for r in radii(30, 16))

# --- choices, script numbers and traps
bank = Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json")
if bank.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get("id") == "c1-480" and "prompt" in o:
                return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r:
                    return r
    q = find(json.loads(bank.read_text()))
    assert [c.strip("\\()") for c in q["choices"]] == ["7", "24", "25", "31", "50"] and q["correct_index"] == 2
    assert "AB = 48" in q["prompt"] and "CD = 14" in q["prompt"]
assert 48**2 == 2304 and 14**2 == 196 and 2304 + 196 == 2500 == 50**2 and 50 // 2 == 25
assert 7**2 + 24**2 == 25**2 and (2 * 24, 2 * 7, 2 * 25) == (48, 14, 50)
assert 14 / 2 == 7 and 48 / 2 == 24                        # A, B: half of one side
assert 48 + 14 == 62 > 50 and 62 / 2 == 31                 # D: legs added, then halved


# --- figures (maths angles, R = 320 px, O = (500, 455) on screen, y down)
def figure(name, ab, cd, R, aD):
    k = 320 / R
    half_ab, half_cd = (math.degrees(math.asin(x / 2 / R)) for x in (ab, cd))
    assert near(half_ab + half_cd, 90)
    aA, aE = 200.0, 20.0
    aB, aC = aA + 2 * half_ab, aD - 2 * half_cd
    A, B, C, D, E = (pt(x, R) for x in (aA, aB, aC, aD, aE))
    O, P = (0.0, 0.0), meet(A, C, B, D)
    assert near(dist(A, B), ab) and near(dist(C, D), cd) and near(dot(A, C, B, D), 0)
    # angles in triangle APD are half of the arcs they open onto
    assert near(ang(D, P, A), 90) and near(ang(D, A, C), half_cd) and near(ang(A, D, B), half_ab)
    # clockwise slide by `turn`: C -> B, D -> E, the far end of A's diameter
    turn = (aC - aB) % 360
    assert near(dist(pt(aC - turn, R), B), 0) and near(dist(pt(aD - turn, R), E), 0)
    assert near(dist(A, E), 2 * R) and near(ang(A, B, E), 90) and near(dist(B, E), cd)
    # solution 2: CE is perpendicular to AC and parallel to BD; the fold swaps C-E and D-B
    assert near(ang(A, C, E), 90)
    assert near((E[0] - C[0]) * (D[1] - B[1]) - (E[1] - C[1]) * (D[0] - B[0]), 0)
    ax = (aC + aE) / 2
    m = pt(ax)
    assert near(dot(O, m, B, D), 0) and near(dot(O, m, C, E), 0)
    assert near(dist(pt(2 * ax - aC, R), E), 0) and near(dist(pt(2 * ax - aD, R), B), 0)
    # not misleading: four clearly different sides, no side or diagonal passes near O
    sides = sorted(dist(x, y) for x, y in ((A, B), (B, C), (C, D), (D, A)))
    assert min(y - x for x, y in zip(sides, sides[1:])) * k > 40, sides
    M = ((A[0] + B[0]) / 2, (A[1] + B[1]) / 2)
    assert near(dist(M, O), cd / 2)
    assert all(math.sqrt(R * R - dist(x, y)**2 / 4) * k > 70 for x, y in ((A, B), (A, C), (B, D)))

    def px(p):
        return round(500 + p[0] * k, 1), round(455 - p[1] * k, 1)
    print(name, "angles B%.2f C%.2f slide %.2f fold %.2f" % (aB, aC, turn, ax))
    print("  ", {n: px(v) for n, v in dict(A=A, B=B, C=C, D=D, E=E, P=P, M=M, fold1=pt(ax, R), fold2=pt(ax + 180, R)).items()})
    print("   OM px", round(dist(M, O) * k, 1), "sides", [round(x, 1) for x in sides])


figure("main", 48, 14, 25, 120.0)
assert 30**2 == 900 and 16**2 == 256 and 900 + 256 == 1156 == 34**2 and 34 / 2 == 17
figure("variant", 30, 16, 17, 118.0)

# --- figures shown before an answer are off scale: neither side, used as a ruler, gives the radius
def rulers(ab, cd, half):
    return ab / 2 / math.sin(math.radians(half)), cd / 2 / math.cos(math.radians(half))


tsx = (Path(__file__).parent / "Composition.tsx").read_text()
assert "GQ = mkGeo(81, 100)" in tsx and "GV = mkGeo(72, 90)" in tsx
assert [min((7, 24, 25, 31, 50), key=lambda c: abs(c - r)) for r in rulers(48, 14, 81)] == [24, 50]
assert all(round(r) != 17 for r in rulers(30, 16, 72))

# --- script limits
n = json.loads((Path(__file__).parent / "narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and all(len(n["captions"].get(l, l)) <= 99 for l in lines)
assert set(n["captions"]) <= set(lines) and len(n["title"]) <= 60
print("all checks pass:", len(lines), "lines")
