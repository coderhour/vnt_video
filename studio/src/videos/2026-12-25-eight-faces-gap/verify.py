"""Checks for amc_practice_amc10_mock_test_template:c1-943 (regular octahedron, edge 9). Run with --figs for the figure coordinates."""
import itertools, json, math, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
BANK = Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json')
r = math.sqrt
eq = lambda a, b: math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)
sub = lambda a, b: tuple(x - y for x, y in zip(a, b))
dot = lambda a, b: sum(x * y for x, y in zip(a, b))
cross = lambda a, b: (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
norm = lambda a: r(dot(a, a))
mean = lambda ps: tuple(sum(c) / len(ps) for c in zip(*ps))


def solid(edge):
    """Built only from the statement: square base of side `edge`, two apexes at distance `edge` from every base corner."""
    s = edge / 2
    base = [(s, -s, 0), (s, s, 0), (-s, s, 0), (-s, -s, 0)]
    z = r(edge**2 - 2 * s * s)
    faces = [(base[i], base[(i + 1) % 4], (0, 0, t)) for t in (z, -z) for i in range(4)]
    for f in faces:
        assert all(eq(norm(sub(p, q)), edge) for p, q in itertools.combinations(f, 2))
    return base, z, faces


def gaps(faces):
    """Distances between the parallel (opposite) face pairs, from the plane equations."""
    out = []
    for f, g in itertools.combinations(faces, 2):
        n, m = (cross(sub(k[1], k[0]), sub(k[2], k[0])) for k in (f, g))
        if norm(cross(n, m)) < 1e-9:
            d = [dot(sub(p, f[0]), n) / norm(n) for p in g]
            assert max(d) - min(d) < 1e-9
            # opposite face = the face reflected through the center
            assert all(min(norm(sub(tuple(-c for c in p), q)) for q in g) < 1e-9 for p in f)
            out.append(abs(d[0]))
    assert len(out) == 4 and all(eq(x, out[0]) for x in out)
    return out[0]


base, h, faces = solid(9)
gap = gaps(faces)
choices = [3 * r(3), 6, 3 * r(6), 6 * r(2), 9 * r(2)]
hits = [i for i, c in enumerate(choices) if eq(c, gap)]


def find(o):
    if isinstance(o, dict):
        if o.get('id') == 'c1-943' and 'prompt' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (x := find(v)):
                return x


q = find(json.loads(BANK.read_text()))
assert hits == [2] == [q['correct_index']]

# Solution 1
assert eq(h, 9 * r(2) / 2) and eq(81 - (9 * r(2) / 2)**2, 81 / 2)
V = 2 * (1 / 3) * 81 * h
assert eq(V / 2, 243 * r(2) / 2) and eq(V, 243 * r(2))
face = r(3) / 4 * 81
assert eq(face, norm(cross(sub(faces[0][1], faces[0][0]), sub(faces[0][2], faces[0][0]))) / 2)
assert eq(8 / 3 * face, 54 * r(3))
d = V / (54 * r(3))
assert eq(d, 9 * r(2) / (2 * r(3))) and eq(d, 9 * r(6) / 6) and eq(d, 3 * r(6) / 2) and eq(2 * d, gap)

# Solution 2: slice y = 0 through both tips and midpoints of two opposite base edges
T, B, M, N = (0, 0, h), (0, 0, -h), (4.5, 0, 0), (-4.5, 0, 0)
assert all(eq(norm(sub(p, q_)), 9 * r(3) / 2) for p, q_ in ((T, M), (M, B), (B, N), (N, T)))
assert eq(norm(sub(M, N)), 9) and eq(norm(sub(T, B)), 9 * r(2))
assert eq(dot(sub(base[1], base[0]), sub(T, M)), 0) and eq(dot(sub(base[1], base[0]), sub(N, M)), 0)  # slice is square to the edge
area = 9 * 9 * r(2) / 2
assert eq(area, 81 * r(2) / 2) and eq(area / (9 * r(3) / 2), 9 * r(2) / r(3)) and eq(9 * r(2) / r(3), gap)

# Traps
fc = [mean(f) for f in faces]
assert eq(norm(sub(fc[0], faces[0][0])), 3 * r(3))                      # A: face center to its corner
corner_only = [norm(sub(fc[i], fc[j])) for i, j in itertools.combinations(range(8), 2)
               if len(set(faces[i]) & set(faces[j])) == 1]
assert len(corner_only) == 12 and all(eq(x, 6) for x in corner_only)     # B: faces sharing one corner only
assert eq(9 * r(2) * 2 / 3, 6 * r(2)) and eq(9 * r(2) / r(3), gap)      # D: two thirds of tip to tip; the true factor is 1/root 3
assert gap < 0.6 * 9 * r(2)                                            # hook: "a lot shorter"

# Variant: tip to tip 6
_, hv, fv = solid(3 * r(2))
assert eq(hv, 3) and eq(2 * hv, 6) and eq(gaps(fv), 2 * r(3))
Vv, facev = 2 / 3 * 18 * 3, r(3) / 4 * 18
assert eq(Vv, 36) and eq(facev, 9 * r(3) / 2) and eq(8 / 3 * facev, 12 * r(3)) and eq(36 / (12 * r(3)), r(3))

# Narration limits
nar = json.loads((HERE / 'narration.json').read_text())
lines = [l for s in nar['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]


# Figures: orthographic, y down
def proj(p, elev, scale, cx, cy):
    e = math.radians(elev)
    return (round(cx + scale * p[0]), round(cy - scale * (p[2] * math.cos(e) + p[1] * math.sin(e))))


def rz(p, deg):
    a = math.radians(deg)
    return (p[0]*math.cos(a) - p[1]*math.sin(a), p[0]*math.sin(a) + p[1]*math.cos(a), p[2])


names = {'T': T, 'Bt': B, 'P': base[0], 'Q': base[1], 'R': base[2], 'U': base[3], 'O': (0, 0, 0), 'M': M, 'N': N,
         'F': mean([T, base[0], base[1]]), 'G': mean([B, base[2], base[3]])}
assert eq(norm(names['F']), d) and eq(norm(sub(names['F'], names['G'])), gap)
STAND_YAW, ELEV = -28, 18


def lie(p):
    """Rotate in the slice plane so face T-P-Q is on top, level."""
    x, y, z = p
    n = names['F']; c, s = n[2] / d, n[0] / d
    return (c * x - s * z, y, s * x + c * z)


def seen(fn, elev):
    """Edges that lie on a face turned towards the viewer (viewer at -y, raised by elev)."""
    e = math.radians(elev); view = (0, -math.cos(e), math.sin(e)); vis = set()
    key = lambda p: next(k for k, v in names.items() if v == p)
    for f in faces:
        if dot(fn(mean(f)), view) > 1e-9:
            vis |= {tuple(sorted((key(a), key(b)))) for a, b in itertools.combinations(f, 2)}
    return vis


allE = {tuple(sorted(p)) for p in itertools.combinations(('T', 'Bt', 'P', 'Q', 'R', 'U'), 2)} - {('Bt', 'T'), ('P', 'R'), ('Q', 'U')}
stand = lambda p: rz(p, STAND_YAW)
lying = lambda p: rz(lie(p), 20)
figs = {'stage': (stand, ELEV, 46, 480, 480), 'intro-stand': (stand, 8, 46, 560, 470),
        'intro-lie': (lying, 8, 46, 1330, round(470 + 46 * (h - d) * math.cos(math.radians(8)))),
        'thumb': (lying, 14, 48, 330, 425)}
for k, (fn, e, sc, cx, cy) in figs.items():
    P = {n: proj(fn(v), e, sc, cx, cy) for n, v in names.items()}
    hidden = allE - seen(fn, e)
    corners = [P[n] for n in ('T', 'Bt', 'P', 'Q', 'R', 'U')]
    assert min(math.dist(a, b) for a, b in itertools.combinations(corners, 2)) > 40, k
    if '--figs' in sys.argv:
        print(k, P, 'hidden:', sorted(hidden))
print('ok:', gap, 'choice C; variant', gaps(fv), '; lines', len(lines))
