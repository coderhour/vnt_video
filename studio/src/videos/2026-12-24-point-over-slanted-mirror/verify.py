"""Verify 2026-12-24-point-over-slanted-mirror (amc_practice_amc8_geometry_template:c1-991)."""
from fractions import Fraction as F
from itertools import product

# every spoken list / number below is built from the data and must appear in the captions
import json, os, sys
sys.path.insert(0, "/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts"); import tts
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: " | ".join(N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]).replace("\u00a0", " ") for s in N["scenes"]}
def said(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
def unsaid(scenes, *parts):
    for s in scenes:
        for p in parts:
            assert str(p) not in CAP[s], (s, p)

def reflect(p, c):
    """image of p over y = x + c by brute force: the halfway point is on the line and every line point is equally far from both"""
    hits = []
    for q in product(range(-20, 21), repeat=2):
        if q == p: continue
        d = lambda a, t: (a[0] - t) ** 2 + (a[1] - t - c) ** 2
        if all(d(p, t) == d(q, t) for t in range(-5, 6)): hits.append(q)
    assert len(hits) == 1
    return hits[0]
P, c = (5, 2), 1
choices, correct_index = [(1, 4), (1, 6), (2, 5), (3, 4), (3, 6)], 1
ans = reflect(P, c)
assert ans == choices[correct_index] == (1, 6)
mid = lambda a, b: (F(a[0] + b[0], 2), F(a[1] + b[1], 2))
on = lambda p, c: p[1] == p[0] + c
S = lambda p: f"({p[0]}, {p[1]})"
said("question", S(P), *map(S, choices), "y = x + 1")
def walk(p, c):
    s = 1 if p[1] < p[0] + c else -1              # below the line: left and up; above: right and down
    path = [p]
    while not on(path[-1], c): path.append((path[-1][0] - s, path[-1][1] + s))
    k = len(path) - 1
    for _ in range(k): path.append((path[-1][0] - s, path[-1][1] + s))
    return path, k, s
path, k, s = walk(P, c)
assert path == [(5, 2), (4, 3), (3, 4), (2, 5), (1, 6)] and k == 2 and s == 1 and path[-1] == ans
said("sol1-land", *map(S, path))
assert (1, 1)[0] * (-1) + 1 * 1 == 0              # step (-1, 1) is square to the mirror direction (1, 1)
# solution 2
up = (P[0], P[0] + c); drop = up[1] - P[1]
assert up == (5, 6) and drop == 4 and (up[0] - drop, up[1]) == ans
said("sol2", S(up), "4 down becomes 4 left", S(ans))
# traps, as spoken
assert mid(P, ans) == choices[3] and on(choices[3], c)                          # D halfway
swap = P[::-1]; assert swap == choices[2] == reflect(P, 0)                      # C over y = x
assert (swap[0] - 1, swap[1] + 1) == ans                                        # one step short
assert (swap[0] - 1, swap[1] - 1) == choices[0]                                 # A
assert mid(P, choices[0]) == (3, 3) and not on((3, 3), c)
E = choices[4]; assert (E[0] - P[0], E[1] - P[1]) == (-2, 4)                    # E: 2 left, 4 up
assert -2 * 1 + 4 * 1 != 0 and not on(mid(P, E), c)
# variant
V, vc = (3, 7), -2
vp, vk, vs = walk(V, vc)
assert reflect(V, vc) == vp[-1] == (9, 1) and vk == 3 and vs == -1 and (9, 1) not in choices
said("variant", S(V), "y = x − 2"); said("variant-answer", *map(S, vp[1:]))
# nothing leaks
unsaid(["intro", "asked", "try1", "sol1-walk"], "6", "B")
# off-scale opening sketch (px, no grid): the mirror line is drawn flatter than 45 degrees
assert F(640 - 340, 1160 - 560) == F(1, 2)
# the turn in solution 2: straight down becomes straight left, and the start spot stays put
assert reflect((0, -1), 0) == (-1, 0) and on(up, c)
assert P[1] < P[0] + c and V[1] > V[0] + vc                                     # below the first mirror, above the second
said("sol1-walk", "point is below", "1 left, 1 up"); said("variant-answer", "above it", "one right and one down", "3 steps", "take 3 more")
unsaid(["intro", "asked", "try1", "sol1-walk"], *map(S, path[1:]))
# every image is as far from the mirror on the other side, and the crossing is square
for a, b, m in ((P, ans, c), (V, vp[-1], vc), (P, swap, 0)):
    side = lambda q: q[1] - q[0] - m
    assert side(a) == -side(b) != 0 and (b[0] - a[0]) + (b[1] - a[1]) == 0
# solution 2 works for the variant's mirror too: (3, 1) is straight below (3, 7), and 6 up becomes 6 right
assert on((3, 1), vc) and (3 + (7 - 1), 1) == vp[-1] and reflect((0, 1), 0) == (1, 0)
# what the scenes plot: read the coordinates out of Composition.tsx
import re
TSX = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
pt = lambda pat: tuple(int(x) for x in re.search(pat + r"(\d+), (\d+)\)", TSX).groups())
assert pt(r"MA = gp\(G1, ") == (0, 1) and on(pt(r"MA = gp\(G1, "), c) and on(pt(r"MB = gp\(G1, "), c)
assert on(pt(r"<Mirror a=\{v\("), vc) and on(pt(r"<Mirror a=\{v\(\d+, \d+\)\} b=\{v\("), vc)
assert json.loads(re.search(r"P1: Pt\[\] = (\[\[.*?\]\])", TSX)[1]) == [list(q) for q in path]
assert [tuple(map(int, q)) for q in re.findall(r"v\((\d), (\d)\)", re.search(r"\[p37.*?;", TSX)[0])] == vp
for n, q in dict(pD=choices[3], pC=choices[2], pA=choices[0], pH=(3, 3), pE=E).items(): assert pt(n + r" = gp\(G1, ") == q, n
assert pt(r"top = gp\(G1, ") == up and pt(r"bot = gp\(G1, ") == P and pt(r"left = gp\(G1, ") == ans
assert "meet = gp(G1, 11 / 3, 14 / 3)" in TSX and on((F(11, 3), F(14, 3)), c) and (F(11, 3) - 5) * 4 == (F(14, 3) - 2) * -2
print("answer", ans, "variant", vp[-1], "all checks pass")
