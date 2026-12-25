"""Checks for 2026-12-25-pyramid-noon-shadow (amc_practice_amc10_geometry_template:c5-132)."""
import itertools, json, math, pathlib
R2, R3 = math.sqrt(2), math.sqrt(3)
HERE = pathlib.Path(__file__).resolve().parent
close = lambda a, b: math.isclose(a, b, abs_tol=1e-9)

def hull_area(pts):
    """Area of the convex hull of 2D points (monotone chain)."""
    p = sorted(set((round(x, 12), round(y, 12)) for x, y in pts))
    def half(q):
        h = []
        for c in q:
            while len(h) > 1 and (h[-1][0]-h[-2][0])*(c[1]-h[-2][1]) - (h[-1][1]-h[-2][1])*(c[0]-h[-2][0]) <= 0: h.pop()
            h.append(c)
        return h[:-1]
    h = half(p) + half(p[::-1])
    return abs(sum(a[0]*b[1]-b[0]*a[1] for a, b in zip(h, h[1:]+h[:1])))/2

sub = lambda a, b: [p-q for p, q in zip(a, b)]
dot = lambda a, b: sum(p*q for p, q in zip(a, b))
cross = lambda a, b: [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]]
unit = lambda a: [x/math.sqrt(dot(a, a)) for x in a]
def shadow(pts, up):
    u = unit(up); e1 = unit(cross(u, [0.3, 0.5, 0.9])); e2 = cross(u, e1)
    return hull_area([(dot(p, e1), dot(p, e2)) for p in pts])

# Independent build: a tetrahedron made face-down (not from the symmetric pose), then projected along the
# direction perpendicular to two opposite edges ("both level"), for all three pairs of opposite edges.
def face_down(e):
    r = e/R3
    return [(r*math.cos(t), r*math.sin(t), 0) for t in (0, 2*math.pi/3, 4*math.pi/3)] + [(0, 0, e*math.sqrt(2/3))]
T = face_down(4)
assert all(close(math.dist(a, b), 4) for a, b in itertools.combinations(T, 2))
for (i, j), (k, l) in (((0, 1), (2, 3)), ((0, 2), (1, 3)), ((0, 3), (1, 2))):
    a, b = sub(T[j], T[i]), sub(T[l], T[k])
    assert close(dot(a, b), 0)                       # opposite edges at right angles
    assert close(shadow(T, cross(a, b)), 8)          # the answer
assert close(shadow(T, [0, 0, 1]), 4*R3)             # choice C is right when it sits on a face

# Pose used in the figures: top edge P Q, bottom edge U V.
def pose(e): h = e/R2; return [(-e/2, 0, h), (e/2, 0, h), (0, -e/2, 0), (0, e/2, 0)]
P = pose(4)
assert all(close(math.dist(a, b), 4) for a, b in itertools.combinations(P, 2))
assert close(hull_area([p[:2] for p in P]), 8)
assert close(P[0][2], 2*R2)                          # gap between the edges = cube side
for a in P[:2]:
    for b in P[2:]: assert close(math.dist(a[:2], b[:2]), 2*R2)   # tilted edges' shadows, shorter than 4
assert close(2*(4*2/2), 8)                           # solution 1: two triangles, base 4, height 2
# Solution 2: cube, x^2 + x^2 = 16; alternate corners give all six edges = face diagonals
x = math.sqrt(8); C = [(0, 0, x), (x, x, x), (x, 0, 0), (0, x, 0)]
assert all(close(math.dist(a, b), 4) for a, b in itertools.combinations(C, 2))
assert close(hull_area([p[:2] for p in C]), x*x)
# Wrong choices
assert close((2*R2)**2/2, 4) and close(4*2*R2/2, 4*R2) and close(R3/4*16, 4*R3) and 4*4 == 16
# Variant: shadow 18 -> edge 6 (only solution); side of the square is 3 root 2
assert [e for e in range(1, 100) if close(hull_area([p[:2] for p in pose(e)]), 18)] == [6]
assert close(3*R2, 6/R2)

# Bank and narration
q = pathlib.Path('/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_geometry_template.json')
if q.exists():
    def find(o):
        if isinstance(o, dict):
            if o.get('id') == 'c5-132': return o
            o = list(o.values())
        if isinstance(o, list):
            for v in o:
                r = find(v)
                if r: return r
    o = find(json.loads(q.read_text())); assert o['choices'][o['correct_index']] == r'\(8\)'
n = json.loads((HERE/'narration.json').read_text())
lines = [l for s in n['scenes'] for l in s['lines']]
assert len(lines) <= 60, len(lines)
assert all(len(l) <= 105 for l in lines), [l for l in lines if len(l) > 105]
assert set(n.get('captions', {})) <= set(lines)

# Figure: orthographic view, yaw 25 deg, camera raised 22 deg, 95 px per unit
YAW, TILT, K = math.radians(25), math.radians(22), 95
def px(p, cx=560, cy=430):
    X, Y, Z = p
    r, d = X*math.cos(YAW)-Y*math.sin(YAW), X*math.sin(YAW)+Y*math.cos(YAW)
    return round(cx+K*r), round(cy-K*(Z*math.cos(TILT)+d*math.sin(TILT)))
view = (-math.cos(TILT)*math.sin(YAW), -math.cos(TILT)*math.cos(YAW), math.sin(TILT))   # towards the camera
N = 'top-left top-right bottom-near bottom-far'.split()
front = {}
for f in itertools.combinations(range(4), 3):
    a, b, c = (P[i] for i in f); m = cross(sub(b, a), sub(c, a)); o = next(i for i in range(4) if i not in f)
    if dot(m, sub(P[o], a)) > 0: m = [-v for v in m]
    front[f] = dot(m, view) > 0
hidden = [(N[i], N[j]) for i, j in itertools.combinations(range(4), 2)
          if not any(v for f, v in front.items() if i in f and j in f)]
if __name__ == '__main__':
    G = -2.2                                          # ground height under the held solid
    print('solid', {n: px(p) for n, p in zip(N, P)})
    print('ground shadow', {n: px((p[0], p[1], G)) for n, p in zip(N, P)}, 'centre', px((0, 0, G)))
    print('cube', {(u, v, w): px((u+v, v-u, w*2*R2)) for u in (-1, 1) for v in (-1, 1) for w in (0, 1)})
    print('hidden', hidden, 'front faces', [[N[i] for i in f] for f, v in front.items() if v])
    print('lines', len(lines), 'words', sum(len(l.split()) for l in lines), 'ALL OK')
