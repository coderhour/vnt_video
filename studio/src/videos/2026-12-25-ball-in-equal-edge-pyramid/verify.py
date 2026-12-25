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
assert eq(V, 4*R2/3) and eq(S, 4+4*R3) and eq(r, 3*V/S) and eq(r, R2/(1+R3)) and eq(r, (R3-1)/R2)
assert eq(r/(R3-1), 1/R2) and eq(R2*(R3-1), R6-R2) and eq((R3+1)*(R3-1), 2)

choices = [R2/4, r, R2/2, R6/3, 1]
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json").read_text())
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-074": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (q := find(v)): return q
q = find(bank)
assert [i for i, v in enumerate(choices) if eq(v, r)] == [q["correct_index"]] == [1]

# slice: A(-1,0) B(1,0) V(0,root2) O(0,r) T
T = (1-1/R3, R2/R3)
assert eq(math.dist(T, (1, 0)), 1) and eq(math.dist(T, (0, R2)), R3-1) and eq(math.dist(T, (0, r)), r)
assert eq((T[0])*(-1)+(T[1]-r)*R2, 0)  # radius perpendicular to the slanted side
assert eq(math.dist((1, 0), (0, R2)), R3)

# traps
assert eq(choices[0], R2/4) and min(dist((0, 0, choices[0]))[1:]) > choices[0]  # A on the floor: misses the sides
assert eq(2*choices[2], R2) and min(dist((0, 0, choices[2]))[1:]) < choices[2]  # C reaches the top, pokes out
assert eq(choices[3], 3*V/(4*R3))                                             # D: square left out
assert 2*choices[4] > R2                                                       # E: taller than the pyramid
assert eq(3*(R2/12)/R3, (R6/3)/4)  # regular tetrahedron, edge 1: 3V/S is a quarter of the height

# variant
_, _, V2, S2, dist2 = solid(6, 4)
assert eq(V2, 48) and eq(S2, 96) and eq(3*V2/S2, 1.5) and abs(biggest_ball(6, 4)[1]-1.5) < 1e-6
assert eq(6*5/2, 15) and all(eq(d, 1.5) for d in dist2((0, 0, 1.5)))
T2 = (1.2, 2.4)
assert eq(math.dist(T2, (3, 0)), 3) and eq(math.dist(T2, (0, 4)), 2) and eq(math.dist(T2, (0, 1.5)), 1.5)

# 3D view used in brief.md: turn 25 deg, look down 20 deg, orthographic
def view(p, t=math.radians(25), e=math.radians(20)):
    x, y, z = p
    return (round(x*math.cos(t)-y*math.sin(t), 3), round(z*math.cos(e)+(x*math.sin(t)+y*math.cos(t))*math.sin(e), 3))
VIEW = {"A": view(base[0]), "B": view(base[1]), "C": view(base[2]), "D": view(base[3]), "V": view(top), "O": view((0, 0, r))}

# script and packaging
n = json.loads((HERE/"narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines)
assert set(n["captions"]) <= set(lines)
assert sum("Vantee" in l for l in lines) == 1
meta = json.loads((ROOT/"videos"/HERE.name/"meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question" in meta["description"] and meta["question_id"].endswith("mixed_template:c4-074")
print("ok", len(lines), "lines; title", len(meta["title"]), "| 3D view:", VIEW, "| longest line", max(map(len, lines)))
