"""Checks every number in narration.json / brief.md. Run from anywhere: python3 verify.py"""
import json, math
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
R2, R3, R41 = math.sqrt(2), math.sqrt(3), math.sqrt(41)
eq = lambda a, b: math.isclose(a, b, abs_tol=1e-9)


def seg_dist(c, a, b):
    """distance from c to segment ab, and the nearest point's position along it (0..1); no symmetry used."""
    ab = [y - x for x, y in zip(a, b)]
    t = sum((ci - ai) * d for ci, ai, d in zip(c, a, ab)) / sum(d * d for d in ab)
    t = max(0, min(1, t))
    return math.dist(c, [ai + t * d for ai, d in zip(a, ab)]), t


def box(side, H):
    s = side / 2
    ring = [(-s, -s), (s, -s), (s, s), (-s, s)]
    return [(x, y, 0) for x, y in ring], [(x, y, H) for x, y in ring]


def ball(side, H):
    """Bottom corners equally far -> center on the axis; bisect for the height where corner and edge distances agree."""
    bot, top = box(side, H)
    f = lambda z: math.dist((0, 0, z), bot[0]) - seg_dist((0, 0, z), top[0], top[1])[0]
    lo, hi = -10 * H, 10 * H
    assert f(lo) < 0 < f(hi)
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if f(mid) < 0 else (lo, mid)
    c = (0, 0, lo)
    r = math.dist(c, bot[0])
    assert all(eq(math.dist(c, p), r) for p in bot)
    for i in range(4):
        d, t = seg_dist(c, top[i], top[(i + 1) % 4])
        assert eq(d, r) and eq(t, 0.5)  # touches at the middle of the edge
    return lo, r


# main question
h, r = ball(4, 4)
assert eq(h, 3/2) and eq(r, R41/2) and eq(r*r, 41/4)
assert eq(8 + h*h, 4 + (4-h)**2) and eq(8*h, 12) and eq(8 + 9/4, 41/4)
# f is strictly increasing in z (f = 0 <=> 8 + z^2 = 4 + (4-z)^2, linear), so the ball is unique
assert r > 2 and r > 4 - h and r > h  # the ball bulges out through every face

choices = [5/2, 2*R2, 3, R41/2, 2*R3]
bank = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc10_mixed_template.json").read_text())
def find(o):
    if isinstance(o, dict):
        if o.get("id") == "c4-145": return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            if (q := find(v)): return q
assert [i for i, v in enumerate(choices) if eq(v, r)] == [find(bank)["correct_index"]] == [3]

# solution 2: circle on the side face, center (0, 4 - x), then 2 deeper
x = 5/2
assert eq(x*x, 4 + (4-x)**2) and eq(8*x, 20) and eq(4 - x, h) and eq(4 + x*x, r*r) and eq(r*r - 2*2, x*x)

# traps: (height of center, radius); mid = distance to the middle of a top edge, end = to its end
mid = lambda z: math.hypot(2, 4 - z)
end = lambda z: math.hypot(2*R2, 4 - z)
low = lambda z: math.hypot(2*R2, z)
assert eq(low(1), 3) and eq(1 + 3, 4) and mid(1) > 3              # C: touches the top face, misses the edges
assert eq(low(0), 2*R2) and mid(0) > 2*R2                         # B: center on the floor
assert choices[0] < 2*R2                                          # A: too small to reach four bottom corners
assert eq(low(2), 2*R3) and eq(end(2), 2*R3) and mid(2) < 2*R3    # E: both ends on the ball, middle inside it

# variant: 6 x 6 x 9 box
h2, r2 = ball(6, 9)
assert eq(h2, 4) and eq(r2*r2, 34) and eq(18 + 16, 34) and eq(9 + 5**2, 34) and eq(18*h2, 90 - 18)

# 3D view used in brief.md: turn 25 deg, look down 20 deg, orthographic
def view(p, t=math.radians(25), e=math.radians(20)):
    a, b, z = p
    return (round(a*math.cos(t) - b*math.sin(t), 2), round(z*math.cos(e) + (a*math.sin(t) + b*math.cos(t))*math.sin(e), 2))
for name, side, H, c in [("cube", 4, 4, h), ("variant", 6, 9, h2)]:
    bot, top = box(side, H)
    print(name, "bottom", [view(p) for p in bot], "top", [view(p) for p in top], "center", view((0, 0, c)))
    print("  edge middles", [view([(u+v)/2 for u, v in zip(top[i], top[(i+1) % 4])]) for i in range(4)])
print("trap C center", view((0, 0, 1)), "| floor middle", view((0, 0, 0)))

# script and packaging
n = json.loads((HERE/"narration.json").read_text())
lines = [l for s in n["scenes"] for l in s["lines"]]
assert len(lines) <= 60 and len(set(lines)) == len(lines) and set(n["captions"]) <= set(lines)
assert sum("Vantee" in l for l in lines) == 1
meta = json.loads((ROOT/"videos"/HERE.name/"meta.json").read_text())
assert len(meta["title"]) <= 60 and "\n0:00 The question" in meta["description"] and meta["question_id"].endswith("mixed_template:c4-145")
print("ok", len(lines), "lines; title", len(meta["title"]))
