"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
R2, R3, R6 = math.sqrt(2), math.sqrt(3), math.sqrt(6)
eq = lambda a, b: math.isclose(a, b, abs_tol=1e-9)


def cross(a, b): return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])
def sub(a, b): return tuple(x-y for x, y in zip(a, b))
def dot(a, b): return sum(x*y for x, y in zip(a, b))


def solid(side, h):
    """volume, surface, distances(center point -> 5 faces), from raw vertex coordinates."""
    s = side/2
    base = [(-s, -s, 0), (s, -s, 0), (s, s, 0), (-s, s, 0)]
    top = (0, 0, h)
    planes, surf = [((0, 0, 1), (0, 0, 0))], side**2
    for i in range(4):
        n = cross(sub(base[(i+1) % 4], base[i]), sub(top, base[i]))
        L = math.sqrt(dot(n, n))
        surf += L/2
        planes.append((tuple(-x/L for x in n), base[i]))
    return base, top, side**2*h/3, surf, lambda p: [dot(n, sub(p, q)) for n, q in planes]


def biggest_ball(side, h):
    """No symmetry assumed off the axis: ternary search for the point deepest inside (min distance is concave)."""
    dist = solid(side, h)[4]
    def tern(f, lo, hi):
        for _ in range(60):
            a, b = lo+(hi-lo)/3, hi-(hi-lo)/3
            lo, hi = (a, hi) if f(a) < f(b) else (lo, b)
        return (lo+hi)/2
    fz = lambda x, y, z: min(dist((x, y, z)))
    s = side/2
    best = lambda x, y: fz(x, y, tern(lambda z: fz(x, y, z), 0, h))
    x = tern(lambda x: best(x, 0.0), -s, s)
    y = tern(lambda y: best(x, y), -s, s)
    z = tern(lambda z: fz(x, y, z), 0, h)
    return (x, y, z), fz(x, y, z)


# main question
base, top, V, S, dist = solid(2, R2)
for i in range(4):
    assert eq(math.dist(base[i], top), 2) and eq(math.dist(base[i], base[(i+1) % 4]), 2)
r = (R6-R2)/2
c, num = biggest_ball(2, R2)
assert abs(num-r) < 1e-6 and all(abs(d-r) < 1e-6 for d in dist((0, 0, r)))

choices = [R2/3, r, R3/3, R2/2, R6/3]
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mock_test_template.json").read_text())
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-096": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (q := find(v)): return q
q = find(bank)
assert [i for i, v in enumerate(choices) if eq(v, r)] == [q["correct_index"]] == [1]
assert [c.strip("\\()") for c in q["choices"]] == ["frac{\\sqrt2}{3}", "frac{\\sqrt6-\\sqrt2}{2}", "frac{\\sqrt3}{3}", "frac{\\sqrt2}{2}", "frac{\\sqrt6}{3}"]


def inradius(a, b, c):
    """area / half perimeter, area by Heron"""
    s = (a+b+c)/2
    return math.sqrt(s*(s-a)*(s-b)*(s-c))/s


# solution 1: slice (-1,0) (1,0) (0,root2), circle center (0,r)
slant = math.dist((1, 0), (0, R2))
assert eq(slant, R3) and eq(slant, math.sqrt(2**2-1**2)) and eq(R3**2-1**2, 2)
area, per = 2*R2/2, 2+2*slant
assert eq(area, R2) and eq(per, 2+2*R3) and eq(per/2, 1+R3) and eq(area, r*per/2) and eq(r*(1+R3), R2)
assert eq(inradius(2, slant, slant), r) and eq(r, R2/(1+R3))
assert eq((R3+1)*(R3-1), 2) and eq(R2*(R3-1), R6-R2)
T = (1-1/R3, R2/R3)  # right touching point: 1 up from the bottom corner, not the middle of the side
assert eq(math.dist(T, (1, 0)), 1) and eq(math.dist(T, (0, R2)), R3-1) and eq(math.dist(T, (0, r)), r)
assert eq(-T[0]+(T[1]-r)*R2, 0)  # radius perpendicular to the slanted side
touch3d = (T[0], 0, T[1])        # the ball meets the right side face on its center line (y = 0), in the slice
assert eq(math.dist(touch3d, (0, 0, r)), r) and any(eq(d, 0) for d in dist(touch3d))

# solution 2: volume and surface
assert eq(V, 4*R2/3) and eq(S, 4+4*R3) and eq(2*R3/2, R3) and eq(r*S/3, V)

# traps
assert eq(choices[0], R2/3) and min(dist((0, 0, choices[0]))[1:]) > choices[0]  # A: on the floor, misses the slanted faces
assert eq(inradius(1, 1, 1), (R3/2)/3)                                          # one third of the height fits an equilateral triangle
assert eq(choices[2], inradius(2, 2, 2))                                        # C: all three sides 2
assert eq(2*choices[3], R2) and min(dist((0, 0, choices[3]))[1:]) < choices[3]  # D: reaches the top, pokes out
assert r < R2/2                                                                 # center lower than halfway up
assert eq(choices[4], area/((per-2)/2))                                         # E: bottom left out of the perimeter

# variant: side 10, height 12
_, _, V2, S2, dist2 = solid(10, 12)
r2 = 10/3
assert eq(math.hypot(5, 12), 13) and 10*12/2 == 60 and 10+13+13 == 36 and eq(18*r2, 60) and eq(36/2, 18)
assert eq(inradius(10, 13, 13), r2) and eq(3*V2/S2, r2) and abs(biggest_ball(10, 12)[1]-r2) < 1e-6
assert all(eq(d, r2) for d in dist2((0, 0, r2)))
T2 = (5-5*5/13, 5*12/13)
assert eq(math.dist(T2, (5, 0)), 5) and eq(math.dist(T2, (0, 12)), 8) and eq(math.dist(T2, (0, r2)), r2)
assert not eq(r2, r) and not eq(r2, 1.5)  # not this question's answer, not the parent variant's

# 3D view used in brief.md: turn 25 deg, look down 20 deg, orthographic
def view(p, t=math.radians(25), e=math.radians(20)):
    x, y, z = p
    return (round(x*math.cos(t)-y*math.sin(t), 3), round(z*math.cos(e)+(x*math.sin(t)+y*math.cos(t))*math.sin(e), 3))
VIEW = dict(zip("front right back left".split(), map(view, base)), top=view(top), center=view((0, 0, r)), mid_left=view((-1, 0, 0)), mid_right=view((1, 0, 0)))
b2, t2, *_ = solid(10, 12)
VIEW2 = dict(zip("front right back left".split(), map(view, b2)), top=view(t2), center=view((0, 0, r2)))

# script and packaging
n = json.loads((HERE/"narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 58 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines)
assert sum("Vantee" in l for l in lines) == 1
meta = json.loads((ROOT/"videos"/HERE.name/"meta.json").read_text())
assert len(meta["title"]) <= 60 and "\nCHAPTERS\n" in meta["description"] or "\n0:00 The question" in meta["description"]
assert meta["question_id"] == "amc_practice_amc10_mock_test_template:c4-096"
print("ok", len(lines), "lines; title", len(meta["title"]), "\n3D view:", VIEW, "\nvariant:", VIEW2, "T2", T2)

gap = (R2-choices[0])/R3 - choices[0]  # trap A: gap to the slanted sides, quoted in brief.md
assert abs(gap-0.073) < 5e-4

# the drawn 3D figure as a ruler: neither edge labelled 2 (front-right, top-left) may put the ball's radius nearest to the answer
for a, b in (("front", "right"), ("top", "left")):
    ruler = r*2/math.dist(VIEW[a], VIEW[b])
    assert min(range(5), key=lambda i: abs(choices[i]-ruler)) != 1, (a, b, ruler)
