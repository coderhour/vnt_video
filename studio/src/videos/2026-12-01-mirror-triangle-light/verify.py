"""Verify amc_practice_amc10_geometry_template:c2-044 (mirror triangle, BD:DC = 3:5 -> 13 bounces)."""
from fractions import Fraction as F
from math import gcd, sqrt

# Exact simulation. A point (u, v) means the real point (u, v*sqrt3), so every
# coordinate stays rational. A=(0,0), B=(1,0), C=(1/2, sqrt3/2).
A = (F(0), F(0)); B = (F(1), F(0)); C = (F(1, 2), F(1, 2))
V = {'A': A, 'B': B, 'C': C}
SIDES = [('A', 'B'), ('B', 'C'), ('C', 'A')]


def cross(a, b):
    return a[0] * b[1] - a[1] * b[0]


def reflect(d, s):
    P, Q = V[s[0]], V[s[1]]
    tu, tv = Q[0] - P[0], Q[1] - P[1]
    dot = d[0] * tu + 3 * d[1] * tv      # real dot product
    n = tu * tu + 3 * tv * tv
    k = 2 * dot / n
    return (k * tu - d[0], k * tv - d[1])


def simulate(p, q):
    """BD:DC = p:q. Returns (list of bounce sides, final vertex)."""
    D = (B[0] + F(p, p + q) * (C[0] - B[0]), B[1] + F(p, p + q) * (C[1] - B[1]))
    pos, d, last, bounces = A, (D[0], D[1]), None, []
    for _ in range(10000):
        best = None
        for s in SIDES:
            if s == last:
                continue
            P, Q = V[s[0]], V[s[1]]
            e = (Q[0] - P[0], Q[1] - P[1])
            den = cross(d, e)
            if den == 0:
                continue
            w = (P[0] - pos[0], P[1] - pos[1])
            t, u = cross(w, e) / den, cross(w, d) / den
            if t > 0 and 0 <= u <= 1 and (best is None or t < best[0]):
                best = (t, s, u)
        t, s, u = best
        pos = (pos[0] + t * d[0], pos[1] + t * d[1])
        if u in (0, 1):
            return bounces, (s[0] if u == 0 else s[1])
        bounces.append((s, u)); last = s; d = reflect(d, s)
    raise RuntimeError


def lattice_count(p, q):
    """Unfolded: path from (0,0) to (q,p) in basis AB, AC (q = DC part, p = BD part)."""
    g = gcd(p, q); a, b = q // g, p // g
    # crossings of a=k, b=k, a+b=k strictly inside, using exact parameter t in (0,1)
    ts = set()
    fam = {'AC-parallel (a=k)': 0, 'AB-parallel (b=k)': 0, 'BC-parallel (a+b=k)': 0}
    for k in range(1, a):
        ts.add(F(k, a)); fam['AC-parallel (a=k)'] += 1
    for k in range(1, b):
        ts.add(F(k, b)); fam['AB-parallel (b=k)'] += 1
    for k in range(1, a + b):
        ts.add(F(k, a + b)); fam['BC-parallel (a+b=k)'] += 1
    assert len(ts) == sum(fam.values()), "two crossings at once"
    # first lattice point on the path is the end (a,b)
    for t in sorted(ts):
        assert not ((a * t).denominator == 1 and (b * t).denominator == 1)
    # corner label: (i,j) -> (i + 2j) mod 3 : 0=A, 1=B, 2=C
    label = 'ABC'[(a + 2 * b) % 3]
    return sum(fam.values()), fam, (a, b), label


# --- main question ---
bounces, end = simulate(3, 5)
assert len(bounces) == 13 and end == 'C'
n, fam, corner, label = lattice_count(3, 5)
assert n == 13 and corner == (5, 3) and label == 'C'
assert list(fam.values()) == [4, 2, 7]
choices = [7, 12, 13, 14, 16]
assert choices.index(13) == 2  # bank correct_index
print('main: 13 bounces, ends at', end, fam)
print('bounce points (side, fraction from first-named vertex):',
      [(s[0] + s[1], str(u)) for s, u in bounces])

# D in lattice coords: D = (5/8) AB + (3/8) AC, so 8D = (5,3)
assert (F(5, 8) * 8, F(3, 8) * 8) == (5, 3)

# --- traps ---
assert 13 - 1 == 12          # forgot the bounce at D
assert 13 + 1 == 14          # counted the arrival at the corner
assert fam['BC-parallel (a+b=k)'] == 7   # only lines parallel to BC
assert (4 + 1) + (2 + 1) + (7 + 1) == 5 + 3 + 8 == 16  # end corner counted once per family

# --- variant: BD:DC = 2:5 -> 5AB + 2AC -> 4 + 1 + 6 = 11, ends at A ---
vb, vend = simulate(2, 5)
vn, vfam, vcorner, vlabel = lattice_count(2, 5)
assert len(vb) == vn == 11 and vcorner == (5, 2) and vend == vlabel == 'A'
assert list(vfam.values()) == [4, 1, 6]
print('variant: 11 bounces, ends at', vend, vfam)

# general formula check for many ratios
for p in range(1, 12):
    for q in range(1, 12):
        b_, e_ = simulate(p, q)
        n_, _, _, l_ = lattice_count(p, q)
        assert len(b_) == n_ and e_ == l_, (p, q)
print('simulation == lattice count for all BD:DC = p:q, p,q <= 11')

# --- figure check (builder coordinates): unit U px, origin (OX, OY), y up on screen ---
U, OX, OY = 180, 200, 790
H = sqrt(3) / 2
def px(a, b):
    return (OX + U * (a + b / 2), OY - U * H * b)
end_px = px(5, 3)
assert abs(end_px[0] - 1370) < 1 and abs(end_px[1] - 322.4) < 1
# min distance from the path to any interior lattice point (should not look like it hits one)
x0, y0 = px(0, 0); x1, y1 = end_px
L = sqrt((x1 - x0) ** 2 + (y1 - y0) ** 2)
mind = min(abs((x1 - x0) * (y0 - py) - (x0 - px_) * (y1 - y0)) / L
           for i in range(0, 6) for j in range(0, 4) if (i, j) not in [(0, 0), (5, 3)]
           for (px_, py) in [px(i, j)])
print('closest grid corner to the path: %.1f px' % mind)
assert mind > 20  # keep grid-corner dots r <= 6 and the path stroke <= 6 px
print('ALL CHECKS PASS')
