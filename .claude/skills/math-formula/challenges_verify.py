#!/usr/bin/env python3
"""Brute-force check of every challenges.json entry: the marked letter is the ONLY correct choice, for the
end-of-video challenge and the short's question (= the video's Example 3). One function per slug (v_<slug minus
the date, - -> _>), computing (challenge answer, short answer) from scratch, never by typing the answer in.
Choices with π or √ need "values" (their float values, same order) in the entry. Run: python3 challenges_verify.py"""
import json
from fractions import Fraction as F
from pathlib import Path
from itertools import combinations, permutations, product
from itertools import permutations, product
import itertools
import math

DATA = json.loads((Path(__file__).parent / "challenges.json").read_text())


def num(s):
    """'28%' / '$\\frac{3}{4}$' / '84' -> Fraction (choices written as plain numbers where possible)."""
    s = s.replace("$", "").replace("\\%", "").replace("%", "").replace(",", "").strip()
    if s.startswith("\\frac"):
        a, b = s[6:-1].split("}{")
        return F(int(a), int(b))
    return F(s)


def v_percent_change():
    single = 100 - F(80) * F(90) / 100
    xs = [x for x in range(1, 50) if F(100 + x, 100) * F(100 - 2 * x, 100) == F(88, 100)]
    return single, xs[0]


def v_ratio_parts():
    block = 12 // (4 - 3)
    total = 7 * block
    # boys 3k, girls 5k; +4 each -> 2:3; +j each -> 3:4
    for k in range(1, 100):
        b, g = 3 * k, 5 * k
        if 3 * (b + 4) == 2 * (g + 4):
            for j in range(1, 200):
                if 4 * (b + 4 + j) == 3 * (g + 4 + j):
                    return total, 2 * j



# ---- amc8a
def v_mean_sum():
    removed_sum = 15 * 6 - 12 * 4
    chal = F(removed_sum, 2)
    # short: list of n numbers with mean m; +30 -> m+3, +6 -> m-1
    sols = {m for n in range(1, 200) for m in [F(6) + (n + 1)]
            if (m * n + 30) / F(n + 1) == m + 3 and (m * n + 6) / F(n + 1) == m - 1}
    assert len(sols) == 1
    return chal, sols.pop()


def v_distance_rate_time():
    d = [d for d in range(1, 1000) if F(d, 40) + F(d, 60) == 5][0]
    lap = F(1)
    budget = 3 * lap / 6
    left = budget - lap / 4 - lap / 6
    return d, lap / left


def v_triangle_area():
    area = F(1, 2) * 6 * 8
    h = 2 * area / 10
    # short: A(0,0) B(12,0) C(12,8); P at height y above AB, distance from BC = 12 - x
    y = F(2 * 18, 12)
    x = 12 - F(2 * 20, 8)
    assert 0 < x < 12 and 0 < y < 8
    A, C = (0, 0), (12, 8)
    pac = abs((C[0] - A[0]) * (y - A[1]) - (C[1] - A[1]) * (x - A[0])) / 2
    return h, pac


def v_angle_sums():
    chal = [n for n in range(3, 400) if F(180 * (n - 2), n) == 4 * F(360, n)]
    shrt = [n for n in range(3, 400) if F(180 * (2 * n - 2), 2 * n) - F(180 * (n - 2), n) == 15]
    assert len(chal) == 1 and len(shrt) == 1
    return chal[0], shrt[0]


def v_pythagorean_theorem():
    east, north = 9 + 3, 5 + 11
    chal = math.hypot(east, north)
    # short: A(0,0) B(8,0) C(8,10) D(0,10); E=(t,10) on CD; reflect D over line AE, need x == 8
    hits = []
    for k in range(1, 801):
        t = F(k, 100)
        ex, ey = t, F(10)
        dx, dy = F(0), F(10)
        s = (dx * ex + dy * ey) / (ex * ex + ey * ey)
        rx, ry = 2 * s * ex - dx, 2 * s * ey - dy
        if rx == 8 and 0 <= ry <= 10:
            hits.append(t)
    assert len(hits) == 1
    return chal, hits[0]


def v_circle_area_circumference():
    rs = [F(k, 10) for k in range(1, 500) if (F(k, 10) + 3) ** 2 - F(k, 10) ** 2 == 33]
    assert len(rs) == 1
    # short: small radius r arbitrary; half-chord 8 -> R^2 = r^2 + 64; ring = pi (R^2 - r^2)
    rings = {round(math.pi * ((r * r + 64) - r * r), 9) for r in (1, 3, 5.5, 10)}
    assert len(rings) == 1
    return rs[0], rings.pop()


def v_arcs_and_sectors():
    r = 9
    frac = (6 * math.pi) / (2 * math.pi * r)
    chal = frac * math.pi * r * r
    # short: band = perimeter + sum of arcs (pi - interior angle) * radius
    a, b, c, rad = 6, 8, 10, 2
    angs = [math.acos((b * b + c * c - a * a) / (2 * b * c)),
            math.acos((a * a + c * c - b * b) / (2 * a * c)),
            math.acos((a * a + b * b - c * c) / (2 * a * b))]
    band = a + b + c + sum((math.pi - t) * rad for t in angs)
    return chal, band


def v_trapezoid_area():
    h = [h for h in range(1, 10) if (15 - 9) ** 2 + h * h == 10 ** 2][0]
    chal = F(9 + 15, 2) * h
    # short: A(-7,0) B(7,0) C(3,h) D(-3,h); AC . BD = 0
    hs = [h for h in range(1, 200) if (3 + 7) * (-3 - 7) + h * h == 0]
    assert len(hs) == 1
    return chal, F(14 + 6, 2) * hs[0]


def v_similar_triangles():
    def area(p, q, r):
        return abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / F(2)
    # A(0,0), B(10,0), C(3,cy); D=(4,0), E = 0.4*C; choose cy so area ADE = 8
    for cy in range(1, 100):
        A, B, C = (0, 0), (10, 0), (3, cy)
        D, E = (4, 0), (F(4, 10) * 3, F(4, 10) * cy)
        if area(A, D, E) == 8:
            chal = area(A, B, C) - area(A, D, E)
            break
    # short: A(0,0) B(b,0) D(1,h) C(1+c,h); find b,c,h (Fractions) giving DPC=9, APB=25
    def inter(p1, p2, p3, p4):
        x1, y1 = p1; x2, y2 = p2; x3, y3 = p3; x4, y4 = p4
        den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / F(den)
        return (x1 + t * (x2 - x1), y1 + t * (y2 - y1))
    totals = set()
    for b in range(1, 21):
        for c in range(1, 21):
            for h in range(1, 41):
                A, B, D, C = (0, 0), (b, 0), (1, h), (1 + c, h)
                P = inter(A, C, B, D)
                if area(D, P, C) == 9 and area(A, P, B) == 25:
                    totals.add(F(b + c, 2) * h)
    assert len(totals) == 1
    return chal, totals.pop()


def v_prism_cylinder_volume():
    water = math.pi * 4 ** 2 * 9
    depth = water / (math.pi * 6 ** 2)
    def vol(wrap, height):
        r = wrap / (2 * math.pi)
        return math.pi * r * r * height
    ratio = F(vol(10, 6) / vol(6, 10)).limit_denominator(1000)
    return depth, ratio


# ---- amc8b
def v_multiplication_principle():
    ch = sum(1 for n in range(100, 1000) if n % 2 == 0 and len(set(str(n))) == 3)
    sh = sum(1 for n in range(5001, 10000) if n % 2 == 1 and len(set(str(n))) == 4)
    return ch, sh


def v_probability_complement():
    bag = "RRRBB"
    draws = list(permutations(range(5), 2))
    ch = F(sum(1 for a, b in draws if "B" in bag[a] + bag[b]), len(draws))
    flips = list(product("HT", repeat=6))
    sh = F(sum(1 for s in flips if "HT" in "".join(s)), len(flips))
    return ch, sh


def v_combinations():
    n = 12
    ch = sum(1 for a, b in combinations(range(n), 2) if (b - a) % n not in (1, n - 1))
    dots = [(x, y) for x in range(4) for y in range(3)]
    sh = sum(1 for (a, b, c) in combinations(dots, 3)
             if (b[0] - a[0]) * (c[1] - a[1]) != (b[1] - a[1]) * (c[0] - a[0]))
    return ch, sh


def v_inclusion_exclusion():
    ch = sum(1 for k in range(1, 101) if k % 6 and k % 10)
    sh = sum(1 for c in product(range(10), repeat=4) if min(c) == 2 and max(c) == 7)
    return ch, sh


def v_arithmetic_series():
    ch = next(a + 28 for a in range(0, 1000, 2) if sum(range(a, a + 30, 2)) == 480)
    sh = sum(t for t in range(7, 500, 4) if t % 3 == 0)
    return ch, sh


def v_gcd_lcm():
    ch = sum(1 for a in range(1, 361) for b in range(a, 361)
             if math.gcd(a, b) == 6 and a * b // 6 == 360)
    sh = [a * (99 - a) for a in range(1, 50) if a * (99 - a) // math.gcd(a, 99 - a) == 10 * math.gcd(a, 99 - a)]
    assert len(set(sh)) == 1
    return ch, sh[0]


def v_divisibility_rules():
    ch = sum(1 for p in permutations("1236") if int("".join(p)) % 12 == 0)
    sh = next(k for k in range(1, 200) if int("1" * k) % 99 == 0)
    return ch, sh


def v_units_digits():
    ch = (pow(17, 2026, 10) + pow(13, 2026, 10)) % 10
    sh = pow(7, 7 ** 7, 10)
    return ch, sh


def v_difference_of_squares():
    ch = [s for s in range(1, 200) if (s + 3) ** 2 - s ** 2 == 81]
    assert len(ch) == 1
    sh = (5 + 1) * (5 ** 2 + 1) * (5 ** 4 + 1) * (5 ** 8 + 1)
    return ch[0], sh


def v_divisor_count():
    ch = sum(1 for d in range(1, 3601) if 3600 % d == 0 and math.isqrt(d) ** 2 == d)
    ndiv = lambda m: sum(1 for d in range(1, m + 1) if m % d == 0)
    sh = [2 ** a * 3 ** b for a in range(12) for b in range(12)
          if ndiv(2 ** a * 3 ** b) == 12 and ndiv(2 ** (a + 1) * 3 ** b) == 15]
    assert len(sh) == 1
    return ch, sh[0]


# ---- amc10a
def _shoelace(pts):
    return abs(sum(x1 * y2 - x2 * y1 for (x1, y1), (x2, y2) in zip(pts, pts[1:] + pts[:1]))) / 2


def v_special_right_triangles():
    # trapezoid: A at origin, AB on the x-axis, height 6, angle A = 45, angle B = 60, CD = 4
    h = 6
    A = (0.0, 0.0)
    D = (h / math.tan(math.radians(45)), h)
    C = (D[0] + 4, h)
    B = (C[0] + h / math.tan(math.radians(60)), 0.0)
    area = _shoelace([A, B, C, D])
    # two 2x12 rectangles, same center, long sides at 60 deg: union perimeter = 2*28 - 4*(rhombus side)
    t = math.radians(60)
    u = (math.cos(t), math.sin(t))          # direction of rectangle 2's long side
    nrm = (-math.sin(t), math.cos(t))       # its normal
    def meet(c1, c2):  # line y = c1 and line nrm . p = c2
        y = c1
        x = (c2 - nrm[1] * y) / nrm[0]
        return (x, y)
    P, Q = meet(1, 1), meet(1, -1)
    side = math.dist(P, Q)
    return area, 2 * (2 + 12 + 2 + 12) - 4 * side


def v_equilateral_triangle():
    # regular hexagon with area 54 sqrt3: solve for side by bisection on the shoelace area
    def hexagon(s):
        return [(s * math.cos(k * math.pi / 3), s * math.sin(k * math.pi / 3)) for k in range(6)]
    lo, hi = 0.0, 100.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if _shoelace(hexagon(mid)) < 54 * math.sqrt(3) else (lo, mid)
    tri = _shoelace(hexagon(lo)[::2])
    # cyclic hexagon 3,5,3,5,3,5: find R with central angles summing to 2pi
    ang = lambda c, R: 2 * math.asin(c / (2 * R))
    lo, hi = 2.5 + 1e-12, 100.0
    for _ in range(200):
        R = (lo + hi) / 2
        lo, hi = (R, hi) if 3 * (ang(3, R) + ang(5, R)) > 2 * math.pi else (lo, R)
    R = lo
    cyc = 3 * 0.5 * R * R * (math.sin(ang(3, R)) + math.sin(ang(5, R)))
    return tri, cyc


def v_sectors_segments():
    # square [0,6]^2, quarter circles at (0,0) and (6,0); by symmetry area = 2 * int_3^6 sqrt(36 - x^2) dx
    r = 6
    Fi = lambda x: (x * math.sqrt(r * r - x * x) + r * r * math.asin(x / r)) / 2
    both = 2 * (Fi(6) - Fi(3))
    # semicircles inside equilateral triangle side 4: region = polygon of the inner arc crossings + 3 segments
    A, B, C = (0.0, 0.0), (4.0, 0.0), (2.0, 2 * math.sqrt(3))
    mids = [((p[0] + q[0]) / 2, (p[1] + q[1]) / 2) for p, q in ((B, C), (C, A), (A, B))]
    rad = 2.0
    def crossings(c1, c2):
        d = math.dist(c1, c2); a = d / 2; hh = math.sqrt(rad * rad - a * a)
        mx, my = (c1[0] + c2[0]) / 2, (c1[1] + c2[1]) / 2
        ux, uy = (c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d
        return [(mx - uy * hh, my + ux * hh), (mx + uy * hh, my - ux * hh)]
    cen = (2.0, 2 * math.sqrt(3) / 3)
    inside_all = lambda p: all(math.dist(p, m) <= rad + 1e-9 for m in mids)
    pts = []
    for i in range(3):
        for j in range(i + 1, 3):
            pts += [p for p in crossings(mids[i], mids[j]) if inside_all(p)]
    pts = sorted({(round(x, 12), round(y, 12)) for x, y in pts}, key=lambda p: math.atan2(p[1] - cen[1], p[0] - cen[0]))
    area = _shoelace(pts)
    for k in range(len(pts)):
        chord = math.dist(pts[k], pts[(k + 1) % len(pts)])
        th = 2 * math.asin(chord / (2 * rad))
        area += rad * rad / 2 * (th - math.sin(th))
    return both, area


def v_area_volume_scaling():
    k = math.sqrt(F(4, 9))                  # side ratio from the area ratio
    small = 54 * k ** 3
    # trapezoid widths 7 -> 17 over height 1: area above depth t is 7t + 5t^2, total 12
    lo, hi = 0.0, 1.0
    for _ in range(200):
        t = (lo + hi) / 2
        lo, hi = (t, hi) if 7 * t + 5 * t * t < 6 else (lo, t)
    return small, 7 + 10 * lo


def v_factoring_identities():
    n, p, fac = 2 ** 16 - 1, 2, []
    while n > 1:
        while n % p == 0:
            fac.append(p); n //= p
        p += 1
    s = sum(n for n in range(1, 5000) if math.isqrt(n * (n + 100)) ** 2 == n * (n + 100))
    return max(fac), s


def v_quadratic_formula():
    ks = [k for k in range(-50, 50) if 36 - 4 * k > 0
          and abs(((6 + math.sqrt(36 - 4 * k)) - (6 - math.sqrt(36 - 4 * k))) / 2 - 4) < 1e-12]
    cnt = 0
    for a in range(-50, 51):
        roots = [x for x in range(-100, 101) if x * x + a * x + a * a - 13 == 0]
        D = a * a - 4 * (a * a - 13)
        if len(roots) == 2 or (len(roots) == 1 and D == 0):
            cnt += 1
    return ks[0], cnt


def v_vietas_formulas():
    d = math.sqrt(25 - 12)
    r, s = (5 + d) / 2 + 2, (5 - d) / 2 + 2      # shifted roots
    b, c = -(r + s), r * s
    sols = []
    for p in range(-20, 21):
        for q in range(-20, 21):
            if p != 0 and -p + q == -q and (-p) * q == p:   # roots of 2nd: r+s = -p, rs = q
                sols.append(p + q)
    assert len(sols) == 1
    return b + c, sols[0]


def v_simons_factoring_trick():
    best = max(x for x in range(1, 500) for y in range(1, 500) if x * y - 4 * x - y == 11)
    cnt = 0
    for x in range(-400, 401):
        if x == 0 or x == 12:
            continue
        if (12 * x + 12) % (x - 12) == 0:
            y = (12 * x + 12) // (x - 12)
            if y != 0 and F(1, x) + F(1, y) + F(1, x * y) == F(1, 12):
                cnt += 1
    return best, cnt


def v_sum_formulas():
    s = sum(k ** 3 for k in range(11, 21))
    odds = iter(range(1, 10 ** 4, 2))
    rows = [[next(odds) for _ in range(r)] for r in range(1, 11)]
    return s, sum(rows[9])


def v_geometric_series():
    h, total = 10.0, 10.0
    for _ in range(3000):
        h *= 0.6
        total += 2 * h
    r = 2 ** (1 / 10)                         # S30/S10 = 1 + q + q^2 = 7, q = r^10 >= 0 -> q = 2
    q = [x for x in (2, -3) if x >= 0][0]
    assert 1 + q + q * q == 7
    r = q ** (1 / 10)
    a = 10 * (r - 1) / (r ** 10 - 1)
    S = lambda n: sum(a * r ** i for i in range(n))
    assert abs(S(30) - 70) < 1e-9
    return total, S(40)


def v_telescoping():
    s = sum(F(1, k * (k + 2)) for k in range(1, 20, 2))
    t = sum(F(k, k ** 4 + k ** 2 + 1) for k in range(1, 10))
    return s, t


def v_pascal_lattice_paths():
    ways = {}
    for x in range(5):
        for y in range(5):
            if (x, y) == (2, 2):
                ways[x, y] = 0
            elif x == 0 and y == 0:
                ways[x, y] = 1
            else:
                ways[x, y] = ways.get((x - 1, y), 0) + ways.get((x, y - 1), 0)
    seqs = set(permutations("RRRRBBBB"))
    good = 0
    for s in seqs:
        r = b = 0; ok = True
        for ch in s:
            r += ch == "R"; b += ch == "B"
            ok &= r >= b
        good += ok
    return ways[4, 4], F(good, len(seqs))


def v_arrangements_with_repeats():
    words = set(permutations("TENNESSEE"))
    cnt = sum(1 for w in words if w[0] == "E" and w[-1] == "E")
    pap = sorted(set(permutations("PAPAYA")))
    return cnt, pap.index(tuple("PAPAYA")) + 1


def v_complementary_counting():
    rolls = list(product(range(1, 7), repeat=3))
    p = F(sum(1 for r in rolls if len(set(r)) < 3), len(rolls))
    cnt = 0
    for x1 in range(7):
        for x2 in range(x1 + 1, 7):
            for y1 in range(7):
                for y2 in range(y1 + 1, 7):
                    cnt += (x2 - x1) * (y2 - y1) % 3 == 0
    return p, cnt


def v_three_set_inclusion_exclusion():
    # fill the Venn diagram from the middle out, then count everyone placed
    abc = 4
    ab, ac, bc = 8 - abc, 7 - abc, 6 - abc
    a, b, c = 20 - ab - ac - abc, 18 - ab - bc - abc, 16 - ac - bc - abc
    assert min(a, b, c, ab, ac, bc) >= 0
    none = 40 - (a + b + c + ab + ac + bc + abc)
    # sports: e1 + e2 + e3 = 50 students, e1 + 2 e2 + 3 e3 = 75 memberships, e2 = 11
    xs = [e3 for e3 in range(51) for e1 in [50 - 11 - e3] if e1 >= 0 and e1 + 22 + 3 * e3 == 75]
    return none, xs[0]


# ---- amc10b
def v_stars_and_bars():
    ways = sum(1 for c in itertools.product(range(13), repeat=3) if sum(c) <= 12 and all(x >= 2 for x in c)
               and 12 - sum(c) >= 2)
    four_digit = sum(1 for n in range(1000, 10000) if sum(map(int, str(n))) == 10)
    return ways, four_digit


def v_expected_value():
    total = 0
    for flips in itertools.product((0, 1), repeat=10):
        total += sum(1 for i in range(10) if flips[i] and flips[(i + 1) % 10])
    challenge = F(total, 2 ** 10)
    # 5 red + 2 blue: all C(7,2) placements of the blues equally likely; reds between = gap - 1
    pl = list(itertools.combinations(range(7), 2))
    short = F(sum(j - i - 1 for i, j in pl), len(pl))
    return challenge, short


def _trap_area(f, a, b, steps):
    """Exact integral of a piecewise-linear f on [a, b] whose kinks lie on the grid."""
    h = F(b - a, steps)
    return sum((f(a + k * h) + f(a + (k + 1) * h)) * h / 2 for k in range(steps))


def v_geometric_probability():
    # y in [0,3] with y < 3 - x, for x in [0,2]
    hits = _trap_area(lambda x: max(F(0), min(F(3), 3 - x)), 0, 2, 20)
    challenge = hits / 6
    # Anna a, Ben b in minutes; meet if a <= b <= a + 10 or b <= a <= b + 20, i.e. a - 20 <= b <= a + 10
    meet = _trap_area(lambda a: max(F(0), min(F(60), a + 10) - max(F(0), a - 20)), 0, 60, 60)
    return challenge, meet / 3600


def _vp(n, p):
    k = 0
    while n % p == 0:
        n //= p; k += 1
    return k


def v_divisors_trailing_zeros():
    f20 = math.factorial(20)
    k = 0
    while f20 % 6 ** (k + 1) == 0:
        k += 1
    f10 = math.factorial(10)
    squares = sum(1 for d in range(1, math.isqrt(f10) + 1) if f10 % (d * d) == 0)
    return k, squares


def v_gcd_lcm_toolkit():
    g1 = max(math.gcd(3 * n + 4, 5 * n + 2) for n in range(1, 5000))
    g2 = max(math.gcd(n * n + 10, 2 * n + 5) for n in range(1, 5000))
    return g1, g2


def v_modular_arithmetic():
    return (pow(2, 2026) + pow(3, 2026)) % 5, sum(1 for n in range(1, 101) if (3 ** n + n ** 3) % 5 == 0)


def v_divisibility_3_9_11():
    sols = [a + b for a in range(10) for b in range(10) if int(f"2{a}27{b}") % 99 == 0]
    assert len(sols) == 1
    pal = sum(1 for n in range(100000, 1000000) if str(n) == str(n)[::-1] and n % 7 == 0)
    return sols[0], pal


def v_number_bases():
    bases = sum(1 for b in range(2, 21) if 2026 % b == 1)
    ns = [36 * x + 6 * y + z for x in range(6) for y in range(6) for z in range(1, 6)
          if 36 * x + 6 * y + z == 121 * z + 11 * y + x and x > 0]
    assert len(ns) == 1
    return bases, ns[0]


def v_triangle_inequality():
    tri = set()
    for a in range(1, 30):
        for b in range(1, 30):
            c = 30 - a - b
            s = sorted((a, b, c))
            if c > 0 and s[0] + s[1] > s[2] and len(set(s)) < 3:
                tri.add(tuple(s))
    hs = 0
    for h in range(1, 1000):
        s = sorted((F(1, 12), F(1, 15), F(1, h)))
        hs += s[0] + s[1] > s[2]
    return len(tri), hs


def v_inscribed_angle():
    # unit circle, A, B 60 degrees apart (chord = radius); D on the short arc
    pt = lambda t: (math.cos(t), math.sin(t))
    A, B, D = pt(0), pt(math.pi / 3), pt(math.pi / 7)
    u = (A[0] - D[0], A[1] - D[1]); v = (B[0] - D[0], B[1] - D[1])
    adb = math.degrees(math.acos((u[0] * v[0] + u[1] * v[1]) / math.hypot(*u) / math.hypot(*v)))
    # cyclic ABCD, R = 13, CD = 10, AC perpendicular to BD: solve for B numerically
    R = 13
    P = lambda t: (R * math.cos(t), R * math.sin(t))
    th = 2 * math.asin(5 / 13)
    A, C, D = P(0), P(3.0), P(3.0 + th)
    def dot(b):
        Bp = P(b)
        return (C[0] - A[0]) * (D[0] - Bp[0]) + (C[1] - A[1]) * (D[1] - Bp[1])
    lo, hi = 1e-6, 3.0 - 1e-6
    assert dot(lo) * dot(hi) < 0
    for _ in range(200):
        mid = (lo + hi) / 2
        if dot(lo) * dot(mid) <= 0: hi = mid
        else: lo = mid
    Bp = P(lo)
    return round(adb, 9), math.dist(A, Bp)


def v_angle_bisector_theorem():
    # right angle at B: B=(0,0), A=(0,6), C=(8,0); D on BC where angle BAD = angle DAC
    A = (0, 6); C = (8, 0)
    ang = lambda p, q, r: math.atan2(abs((q[0]-p[0])*(r[1]-p[1]) - (q[1]-p[1])*(r[0]-p[0])),
                                       (q[0]-p[0])*(r[0]-p[0]) + (q[1]-p[1])*(r[1]-p[1]))
    lo, hi = 0.0, 8.0
    for _ in range(200):
        m = (lo + hi) / 2
        if ang(A, (0, 0), (m, 0)) < ang(A, (m, 0), C): lo = m
        else: hi = m
    bd = lo
    # AB=9, AC=11, BC=5: incenter I, D = AI meets BC
    a, b, c = 5, 11, 9
    B = (0.0, 0.0); C = (5.0, 0.0)
    x = (c * c - b * b + a * a) / (2 * a); A = (x, math.sqrt(c * c - x * x))
    I = tuple((a * A[i] + b * B[i] + c * C[i]) / (a + b + c) for i in range(2))
    t = A[1] / (A[1] - I[1])  # A + t (I - A) hits y = 0
    D = (A[0] + t * (I[0] - A[0]), 0.0)
    return math.hypot(6, bd), math.dist(A, I) / math.dist(I, D)


def v_slope_distance_midpoint():
    # P = (t, t), |P-(2,0)|^2 = |P-(6,4)|^2 is linear in t
    f = lambda t: (t - 2) ** 2 + t * t - (t - 6) ** 2 - (t - 4) ** 2
    t = F(-f(0), f(1) - f(0))
    challenge = math.hypot(t - 2, t)
    # fold 8x4 so (0,0) lands on (8,4): crease = points equidistant, clipped to the rectangle
    pts = []
    for x in (0, 8):  # vertical edges: x^2 + y^2 = (x-8)^2 + (y-4)^2 -> solve for y
        y = F(80 - 16 * x, 8)
        if 0 <= y <= 4: pts.append((x, y))
    for y in (0, 4):
        x = F(80 - 8 * y, 16)
        if 0 <= x <= 8: pts.append((x, y))
    crease = math.dist(*map(lambda p: tuple(map(float, p)), pts[:2]))
    return challenge, crease  # crease = sqrt(20), video says two root five


def v_recursion():
    def climbs(n):
        return 1 if n == 0 else sum(climbs(n - s) for s in (1, 3) if s <= n)
    def odd_sums(n):
        return 1 if n == 0 else sum(odd_sums(n - s) for s in range(1, n + 1, 2))
    return climbs(10), odd_sums(10)


def v_floor_function():
    xs = [F(70, n) for n in range(1, 71) if n <= F(70, n) < n + 1]
    assert len(xs) == 1
    # x^2 = 10 (x - n) on [n, n+1): roots 5 +- sqrt(25 - 10 n)
    count = 0
    for n in range(-20, 21):
        disc = 25 - 10 * n
        if disc < 0: continue
        for r in {5 + math.sqrt(disc), 5 - math.sqrt(disc)}:
            if n <= r < n + 1 and abs(r * r - 10 * (r - math.floor(r))) < 1e-9:
                count += 1
    return xs[0], count



def v_casework():
    ways = sum(1 for d in range(4) for n in range(7) if 10 * d + 5 * n <= 30)
    times = [f"{h:02d}{m:02d}" for h in range(24) for m in range(60)]
    return ways, sum(all(t[i] < t[i + 1] for i in range(3)) for t in times)


# 2026-11-24-organized-lists
def v_organized_lists():
    rects = sum(1 for a in range(1, 10) if (a * (18 - a)) % 5 == 0)  # a <= b, a + b = 18
    def run(n):
        for _ in range(6):
            n = n // 2 if n % 2 == 0 else 3 * n + 1
        return n
    return rects, sum(1 for n in range(1, 10000) if run(n) == 1)


# 2026-11-24-push-to-extreme
def v_push_to_extreme():
    from collections import Counter
    from itertools import combinations_with_replacement as cwr

    def only_mode(L, m):
        c = Counter(L)
        return all(c[m] > v for k, v in c.items() if k != m)

    # challenge: five scores 0..100, sum 400, median 85, 90 the only mode -> lowest possible score
    low = min(lo[0] for lo in cwr(range(86), 2) for hi in cwr(range(85, 101), 2)
              if sum(lo) + 85 + sum(hi) == 400 and only_mode(lo + (85,) + hi, 90))
    # short (= Example 3): seven positive whole numbers, sum 70, median 9, 12 strictly most often -> greatest smallest
    small = max(lo[0] for lo in cwr(range(1, 10), 3) for hi in cwr(range(9, 71), 3)
                if sum(lo) + 9 + sum(hi) == 70 and only_mode(lo + (9,) + hi, 12))
    return low, small


# 2026-11-24-answer-choices
def v_answer_choices():
    # challenge: 9 people, each shakes exactly k hands -> a k-regular graph on 9 vertices.
    # Odd k: the degree sum 9k is odd, impossible. Even k: the circulant (i ~ i±1..i±k/2) works.
    def possible(n, k):
        if n * k % 2:
            return False
        edges = {frozenset((i, (i + d) % n)) for i in range(n) for d in range(1, k // 2 + 1)}
        return all(sum(i in e for e in edges) == k for i in range(n))
    ok = [k for k in (1, 3, 4, 5, 7) if possible(9, k)]
    assert len(ok) == 1
    # short (= Example 3): two-digit G, grandson = digits swapped, G - g = 54, G + 1 = 4 (g + 1)
    swap = lambda n: (n % 10) * 10 + n // 10
    gs = [G for G in range(10, 100) if G - swap(G) == 54 and G + 1 == 4 * (swap(G) + 1)]
    assert len(gs) == 1
    return ok[0], gs[0]


# 2026-11-24-estimate
def v_estimate():
    def near(x, vals):
        return min(vals, key=lambda v: abs(v - x))
    sec = 100 * 365 * 24 * 3600
    P = math.prod(F(2 * k - 1, 2 * k) for k in range(1, 51))
    return (near(sec, [3e7, 3e8, 3e9, 3e10, 3e11]),
            near(P, [F(1, 10000), F(1, 100), F(8, 100), F(1, 2), F(1)]))


# 2026-11-24-parity
def v_parity():
    def prime(n):
        return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
    primes = [p for p in range(2, 50) if prime(p)]
    largest = max(max(c) for c in combinations(primes, 5) if sum(c) == 50)
    best = 0
    for evens in combinations(range(11), 5):  # 1..11: 5 evens, 6 odds; only the parity pattern matters
        pat = [0 if i in evens else 1 for i in range(11)]
        best = max(best, sum((pat[i] + pat[(i + 1) % 11]) % 2 for i in range(11)))
    return largest, best


# 2026-11-24-find-the-pattern
def v_find_the_pattern():
    c = [5, 3]
    while len(c) < 100:
        c.append(c[-1] - c[-2])
    a = [1, 3]
    while len(a) < 60:
        a.append(a[-1] + a[-2])
    return sum(c), sum(x % 3 == 0 for x in a)


# 2026-11-24-logic-puzzles
def v_logic_puzzles():
    """challenge: five around a table, each says "both my neighbours are liars" (knights) -> 2;
    short (= Example 3): Ava / Bob / Cora / Dan knights and liars -> 3 knights."""
    table = {sum(t) for t in product([True, False], repeat=5)
             if all(t[n] == ((not t[n - 1]) and (not t[(n + 1) % 5])) for n in range(5))}
    four = {sum(t) for t in product([True, False], repeat=4)
            if (t[0], t[1], t[2], t[3]) == (t[1] == t[2], not t[3], t[0], sum(t) == 1)}
    assert len(table) == 1 and len(four) == 1
    return table.pop(), four.pop()


# 2026-11-24-symmetry
def v_symmetry():
    rolls = list(product(range(1, 7), repeat=2))
    from fractions import Fraction as F
    p = F(sum(b > a for a, b in rolls), len(rolls))
    ways = [(a, b) for a in range(9) for b in range(9 - a)]
    return p, sum(a > b for a, b in ways)


# 2026-11-24-pairing
def v_pairing():
    pal = [n for n in range(100, 1000) if str(n) == str(n)[::-1]]
    divs = [d for d in range(1, 145) if 144 % d == 0]
    p = math.prod(divs)
    x = y = 0
    while p % 2 == 0: p //= 2; x += 1
    while p % 3 == 0: p //= 3; y += 1
    assert p == 1
    return sum(pal), x + y


# ---- AMC 8 Core Formulas #23-29 (2026-11-19 batch)
def v_repeating_decimals():
    """challenge: n/84 terminates for n = 1..80 -> 3; short (= Example 3): 0.(ab) + 0.(ba) = 0.(7) -> 8 pairs."""
    def stops(fr):
        d = fr.denominator
        for q in (2, 5):
            while d % q == 0:
                d //= q
        return d == 1
    good = [n for n in range(1, 81) if stops(F(n, 84))]
    assert good == [21, 42, 63]
    # traps: 84 not reduced -> 0; cancel only the 7 -> 11; only the 3 -> 26; either -> 34
    assert 84 % 3 == 0 and 84 % 7 == 0       # unreduced, every n/84 "looks" non-terminating -> 0
    assert sum(n % 7 == 0 for n in range(1, 81)) == 11 and sum(n % 3 == 0 for n in range(1, 81)) == 26
    assert sum(n % 3 == 0 or n % 7 == 0 for n in range(1, 81)) == 34
    pairs = [(a, b) for a, b in product(range(10), repeat=2) if F(10 * a + b, 99) + F(10 * b + a, 99) == F(7, 9)]
    return len(good), len(pairs)


def v_parallel_lines_angles():
    """challenge: co-interior (3x+10) + (5x-30) = 180 -> larger 95; short (= Example 3): isosceles chain
    between parallel lines, angle BAC = 44 -> angle CED = 62 (bisect, Z-copy, bisect, Z-copy, bisect)."""
    xs = [x for x in range(1, 100) if (3 * x + 10) + (5 * x - 30) == 180]
    assert xs == [25]
    big = max(3 * xs[0] + 10, 5 * xs[0] - 30)
    eq = [x for x in range(1, 100) if 3 * x + 10 == 5 * x - 30]           # trap: set them equal
    assert eq == [20] and 3 * eq[0] + 10 == 70 and min(3 * xs[0] + 10, 5 * xs[0] - 30) == 85
    a = F(44)
    for _ in range(3):              # each isosceles triangle: base angle = (180 - apex)/2, copied as the next apex by a Z
        a = (180 - a) / 2
    assert [F(68), F(56)] == [(180 - F(44)) / 2, (180 - (180 - F(44)) / 2) / 2]
    return big, a


def v_place_value_digits():
    """challenge: reversal is exactly 297 more -> 60 three-digit numbers; short (= Example 3): first digit moved
    to the end gives exactly 135 more -> 7."""
    rev = [n for n in range(100, 1000) if int(str(n)[::-1]) - n == 297]
    assert all(int(str(n)[2]) - int(str(n)[0]) == 3 for n in rev)
    # traps: c - a itself = 3; forget the middle digit -> 6 (7 with a = 0); allow a leading zero -> 70
    assert len({n // 100 for n in rev}) == 6 and len([a for a in range(10) if a + 3 <= 9]) == 7
    assert len([(a, b) for a in range(10) for b in range(10) if a + 3 <= 9]) == 70
    move = [n for n in range(100, 1000) if int(str(n)[1:] + str(n)[0]) - n == 135]
    return len(rev), len(move)


def v_pigeonhole_principle():
    """challenge: fewest picks from 1..30 forcing two that sum to 30 -> 17; short (= Example 3): fewest picks
    from 1..20 forcing one twice another -> 15. Largest safe set by components (each is a path), +1."""
    def largest_safe(N, bad):
        # components of the "bad pair" graph, brute force max independent set in each (all tiny)
        adj = {x: {y for y in range(1, N + 1) if y != x and bad(x, y)} for x in range(1, N + 1)}
        seen, total = set(), 0
        for s in range(1, N + 1):
            if s in seen:
                continue
            comp, stack = [], [s]
            while stack:
                x = stack.pop()
                if x in seen:
                    continue
                seen.add(x); comp.append(x); stack += adj[x]
            total += max(len(c) for r in range(len(comp) + 1) for c in combinations(comp, r)
                         if all(y not in adj[x] for x in c for y in c))
        return total
    sum30 = largest_safe(30, lambda x, y: x + y == 30)
    assert sum30 == 16 and len([(i, 30 - i) for i in range(1, 15)]) == 14   # 14 pairs + {15} + {30}
    dbl = largest_safe(20, lambda x, y: x == 2 * y or y == 2 * x)
    return sum30 + 1, dbl + 1


def v_grid_rectangles():
    """challenge: rectangles in a 5-wide, 3-tall grid containing the middle cell -> 36; short (= Example 3):
    6 by 6, P(random rectangle is a square) = 13/63."""
    def rects(w, h):
        return [(x1, x2, y1, y2) for x1, x2 in combinations(range(w + 1), 2) for y1, y2 in combinations(range(h + 1), 2)]
    r53 = rects(5, 3)
    inside = [r for r in r53 if r[0] <= 2 < r[1] and r[2] <= 1 < r[3]]
    one_tall = [r for r in inside if r[3] - r[2] == 1]
    assert len(r53) == 90 and len(r53) - len(inside) == 54 and len(one_tall) == 9 and 9 + 4 == 13
    r66 = rects(6, 6)
    sq = [r for r in r66 if r[1] - r[0] == r[3] - r[2]]
    return len(inside), F(len(sq), len(r66))


def v_laws_of_exponents():
    """challenge: 2^a = 5 -> 8^(a+1) = 1000; short (= Example 3): order x = 2^21, y = 3^14, z = 5^9.
    The short's choices are orderings, so its "values" are codes 0..4 (A..E) and this returns the true one's code."""
    a = math.log2(5)
    val = 8 ** (a + 1)
    assert abs(8 ** a - 125) < 1e-9 and abs(val - 1000) < 1e-6   # 8^a = (2^a)^3 = 125, then times 8
    val = round(val, 6)
    # traps: 8^a taken as 5 -> 40; forget the +1 -> 125; 8^a + 8 -> 133; (5 + 1)^3 -> 216
    assert (5 * 8, 5 ** 3, 5 ** 3 + 8, (5 + 1) ** 3) == (40, 125, 133, 216)
    x, y, z = 2 ** 21, 3 ** 14, 5 ** 9
    v = {"x": x, "y": y, "z": z}
    orders = ["xyz", "xzy", "yzx", "zxy", "zyx"]      # A..E, smallest to largest, as in the video's verify.py
    true = [i for i, o in enumerate(orders) if v[o[0]] < v[o[1]] < v[o[2]]]
    assert len(true) == 1
    return val, true[0]


def v_painted_cubes():
    """challenge: 4 by 5 by 6 box painted, unit cubes with exactly one painted face -> 52; short (= Example 3):
    5x5x5 cube, a random unit cube rolled like a die, P(a visible face painted) = 89/125."""
    def faces(p, dims):
        return sum((c == 0) + (c == n - 1) for c, n in zip(p, dims))
    dims = (4, 5, 6)
    cnt = [0] * 4
    for p in product(*(range(n) for n in dims)):
        cnt[faces(p, dims)] += 1
    assert cnt[2] == 36 and 6 * 3 ** 2 == 54 and 2 * (3 * 4 + 3 * 5 + 4 * 5) == 94 and cnt[1] // 2 == 26
    shows = total = 0
    for p in product(range(5), repeat=3):
        painted = [c == e for c in p for e in (0, 4)]      # the cube's 6 faces: -x, +x, -y, +y, -z, +z
        for down in range(6):
            total += 1
            shows += any(f for i, f in enumerate(painted) if i != down)
    return cnt[1], F(shows, total)


def v_missing_line():
    """challenge: rectangle AB = 24, BC = 8, circle through A and B tangent to CD -> radius 13;
    short (= Example 3): right angles at A and C, AB = AD, BC = 3, CD = 11 -> AC = 7 sqrt 2."""
    from math import dist, isclose, sqrt
    # A(0,0) B(24,0) C(24,8) D(0,8): the centre is (12, y) with distance to A = distance to the line y = 8
    lo, hi = -100.0, 8.0
    gap = lambda y: dist((12, y), (0, 0)) - (8 - y)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if gap(mid) < 0 else (lo, mid)
    r = 8 - lo
    # C(0,0) D(11,0) B(0,3): A = B turned a quarter about the midpoint of BD, on the side away from C
    A = max(((5.5 + s * 1.5, 1.5 + s * 5.5) for s in (1, -1)), key=lambda p: dist(p, (0, 0)))
    assert isclose(dist(A, (0, 3)), dist(A, (11, 0))) and isclose(dist(A, (0, 3)) ** 2 * 2, 130)
    return round(r, 9), dist(A, (0, 0))


def v_turn_it_into_a_picture():
    """challenge: |x^2 - 6x + 1| = k has exactly 4 real solutions for 7 integers k;
    short (= Example 3): square side 4, PA^2 + PB^2 = PC^2, greatest PD = 8 + 4 sqrt 2."""
    def solutions(k):  # x^2 - 6x + (1 -+ k) = 0, discriminants 32 +- 4k
        if k < 0:
            return 0
        return sum((d > 0) * 2 + (d == 0) for d in {32 + 4 * k, 32 - 4 * k})
    n = sum(solutions(k) == 4 for k in range(-100, 101))
    # each direction from D: P = D + t(cos a, sin a); the rule becomes t^2 + 16 t sin a + 32 = 0, take the larger t
    best = 0
    for i in range(3600):
        s = math.sin(math.radians(i / 10))
        disc = 64 * s * s - 32
        if disc >= 0:
            best = max(best, -8 * s + math.sqrt(disc))
    return n, best


def v_clever_substitution():
    # x + y + xy = 5 gives y = (5 - x) / (1 + x); scan the circle x^2 + y^2 = 14 for sign changes
    f = lambda x: x * x + ((5 - x) / (1 + x)) ** 2 - 14
    sums, n = set(), 80_000
    xs = [-4 + 8 * (k + 0.37) / n for k in range(n)]
    for a, b in zip(xs, xs[1:]):
        if f(a) * f(b) < 0:
            for _ in range(60):
                m = (a + b) / 2
                a, b = (m, b) if f(a) * f(m) > 0 else (a, m)
            sums.add(round(a + (5 - a) / (1 + a), 6))
    assert len(sums) == 1
    s = sums.pop()
    # floor equation: x^2 = 12n - 20 on [n, n + 1), only x from 2 to 10 is possible
    squares = [12 * k - 20 for k in range(2, 11) if math.isqrt(12 * k - 20) == k]
    return round(s), sum(squares)


def v_count_with_restrictions():
    from itertools import permutations, product
    # seats: L, M = the Lees, A, B, C = other adults, x, y, z = children
    seatings = 0
    for p in permutations("LMABCxyz"):
        if abs(p.index("L") - p.index("M")) != 1:
            continue
        kids = [i for i, c in enumerate(p) if c in "xyz"]
        if all(0 < i < 7 and p[i - 1] not in "xyz" and p[i + 1] not in "xyz" for i in kids):
            seatings += 1
    # short: 2 x 5 grid, 3 colours (0 = blue), sides never match, no blue in the middle column
    grids = 0
    for g in product(range(3), repeat=10):
        t, b = g[:5], g[5:]
        if t[2] and b[2] and all(x != y for x, y in zip(t, b)) and all(
                r[i] != r[i + 1] for r in (t, b) for i in range(4)):
            grids += 1
    return seatings, grids


def v_count_something_easier():
    def split(left):  # the first kid left picks two teammates: each unnamed split is made once
        return sum(split([k for k in left[1:] if k not in c]) for c in combinations(left[1:], 2)) if left else 1
    teams = set()
    for w in product("RB-", repeat=6):
        r, b = (frozenset(i for i in range(6) if w[i] == c) for c in "RB")
        if r and b:
            teams.add(frozenset((r, b)))
    return split(list(range(9))), len(teams)


def v_states_first_steps():
    def average(moves, start, goal, steps=4000):
        """average steps until the goal, by pushing the probabilities forward (no equations)"""
        now, avg = {start: 1.0}, 0.0
        for k in range(1, steps + 1):
            nxt = {}
            for s, q in now.items():
                for t in moves(s):
                    r = q / len(moves(s))
                    if t == goal:
                        avg += k * r
                    else:
                        nxt[t] = nxt.get(t, 0) + r
            now = nxt
        assert sum(now.values()) < 1e-12 and abs(avg - round(avg)) < 1e-6
        return round(avg)

    robot = average(lambda s: [s + 1, 0], 0, 3)
    grid = average(lambda d: [(a, b) for a in range(3) for b in range(3) if abs(a - d[0]) + abs(b - d[1]) == 1], (0, 0), (2, 2))
    return robot, grid


def v_cut_and_rearrange():
    from fractions import Fraction as F
    # path 2 wide around any rectangle with perimeter 50: always the same area
    areas = {(F(w, 4) + 4) * (25 - F(w, 4) + 4) - F(w, 4) * (25 - F(w, 4)) for w in range(1, 100)}
    assert len(areas) == 1
    # short: square of side 10, A(0,0) B(10,0) C(10,10) D(0,10), lines AN, BP, CQ, DM
    lines = [((0, 0), (10, 5)), ((10, 0), (5, 10)), ((10, 10), (0, 5)), ((0, 10), (5, 0))]

    def meet(l, m):
        (x1, y1), (x2, y2) = l
        (x3, y3), (x4, y4) = m
        t = F((x3 - x1) * (y4 - y3) - (y3 - y1) * (x4 - x3), (x2 - x1) * (y4 - y3) - (y2 - y1) * (x4 - x3))
        return x1 + t * (x2 - x1), y1 + t * (y2 - y1)
    p = [meet(lines[i], lines[(i + 1) % 4]) for i in range(4)]
    area = abs(sum(p[i][0] * p[(i + 1) % 4][1] - p[(i + 1) % 4][0] * p[i][1] for i in range(4))) / 2
    return areas.pop(), area / 100


def v_whole_first():
    """challenge: 3t + 2d + c = 19, t + 2d + 3c = 13, whole-dollar prices: t + d + c;
    short (= Example 3): quarter circle radius 12 and right triangle with leg 12, non-shared parts equal: the height."""
    sums = {t + d + c for t in range(1, 20) for d in range(1, 20) for c in range(1, 20)
            if 3 * t + 2 * d + c == 19 and t + 2 * d + 3 * c == 13}
    assert len(sums) == 1

    def gap(h, n=20000):  # orange - blue by midpoint strips
        xs = [(i + .5) * 12 / n for i in range(n)]
        return sum(math.sqrt(144 - x * x) - h * (1 - x / 12) for x in xs) * 12 / n
    h = (math.pi * 12 ** 2 / 4) / (12 / 2)  # whole areas equal
    assert abs(gap(h)) < 1e-3
    return sums.pop(), h


def v_pick_an_easy_number():
    from fractions import Fraction as F
    first = {F(r, r + b) for r in range(4, 200, 4) for b in range(1, 200) if r - r // 4 == b + r // 4}
    # square of side s = 24, cut at w: perimeters 2(s + w) and 2(2s - w) in the ratio 5 to 7
    s = 24
    small = {F(s * w, s * s) for w in range(1, s // 2 + 1) if 7 * (s + w) == 5 * (2 * s - w)}
    assert len(first) == len(small) == 1
    return first.pop(), small.pop()


def v_casework_level_2():
    from fractions import Fraction
    from itertools import combinations, product
    def is_one(x):
        base, exp = x * x - 5 * x + 5, x * x - 4 * x - 12
        return base != 0 and Fraction(base) ** exp == 1
    values = sum(is_one(x) for x in range(-20, 21))  # beyond this |base| > 1 and exponent > 0
    # short: 4 friends, 4 days, a pair a day, each friend exactly twice, no pair twice
    pairs = list(combinations(range(4), 2))
    schedules = sum(len(set(s)) == 4 and all(sum(f in d for d in s) == 2 for f in range(4))
                    for s in product(pairs, repeat=4))
    return values, schedules


def v_squeeze_then_check():
    sets = {tuple(sorted((a, b, c))) for a in range(1, 60) for b in range(1, 60) for c in range(1, 60)
            if a * b * c == 2 * (a + b + c)}
    least = min(math.lcm(a, b, 100 - a - b) for a in range(1, 99) for b in range(1, 100 - a)
                if len({a, b, 100 - a - b}) == 3)
    return len(sets), least


def v_parity_and_remainders():
    def prime(n):
        return n > 1 and all(n % d for d in range(2, int(n ** 0.5) + 1))
    sums = [5 * p + 120 for p in range(2, 20000) if all(prime(p + 12 * i) for i in range(5))]
    assert len(sums) == 1  # above 5 one of the five is always a multiple of 5
    roots = {a * a: a for a in range(1, 44)}
    four = {a + b + c + roots[r] for a in range(1, 44) for b in range(1, a + 1) for c in range(1, b + 1)
            if (r := 1920 - a * a - b * b - c * c) in roots}
    assert len(four) == 1
    return sums[0], four.pop()


def v_symmetry_level_2():
    """challenge: A(7,1), P on the x-axis, Q on y = x: least perimeter of APQ (numeric search, no reflection);
    short (= Example 3): 4 red + 10 blue cards, average position of the second red (all 1001 rows)."""
    from fractions import Fraction as F
    from itertools import combinations
    from math import dist
    A = (7, 1)
    f = lambda p, q: dist(A, (p, 0)) + dist((p, 0), (q, q)) + dist((q, q), A)  # convex in (p, q)

    def low(g, a, b):  # ternary search
        for _ in range(100):
            m, n = a + (b - a) / 3, b - (b - a) / 3
            a, b = (a, n) if g(m) < g(n) else (m, b)
        return g((a + b) / 2)
    best = low(lambda p: low(lambda q: f(p, q), -20, 20), -20, 20)
    rows = list(combinations(range(1, 15), 4))
    return round(best, 9), F(sum(r[1] for r in rows), len(rows))


CHECKS = {k: v for k, v in globals().items() if k.startswith("v_")}

if __name__ == "__main__":
    bad = 0
    for slug, c in DATA.items():
        fn = CHECKS.get("v_" + slug[11:].replace("-", "_"))
        if not fn:
            print(f"MISSING check for {slug}"); bad += 1; continue
        got = fn()
        for (label, item), want in zip([("challenge", c), ("short", c.get("short"))], got):
            if not item or not item.get("choices"):
                continue
            vals = item.get("values") or [num(x) for x in item["choices"]]  # "values": floats when a choice has π or √
            hits = [i for i, x in enumerate(vals) if abs(float(x) - float(want)) < 1e-9]
            if hits != ["ABCDE".index(item["answer"])]:
                print(f"BAD {slug} {label}: computed {want}, choices {item['choices']}, marked {item['answer']}"); bad += 1
    print(f"{len(DATA)} entries, {bad} problem(s)")
    raise SystemExit(1 if bad else 0)
