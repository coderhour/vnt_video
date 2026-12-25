"""c1-566: random rectangle in a 3 by 3 grid is a square."""
import json, os, sys
from fractions import Fraction as F
from itertools import combinations, product
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D + "/../../../../.claude/skills/math-explainer/scripts")
import tts
N = json.load(open(D + "/narration.json"))
CAP = {s["id"]: [N.get("captions", {}).get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}


def says(scene, line, text):
    """The spoken line (as captioned, in digits) contains this text, built from DERIVED numbers."""
    assert text in CAP[scene][line], (scene, line, text, CAP[scene][line])


def grid(w, h):
    r = [(b - a, d - c) for a, b in combinations(range(w + 1), 2) for c, d in combinations(range(h + 1), 2)]
    return r, [x for x in r if x[0] == x[1]]


def places(n):
    return [n - k + 1 for k in range(n, 0, -1)]  # widths n, n-1, ..., 1


CH = [F(1, 4), F(1, 3), F(7, 18), F(5, 12), F(1, 2)]
R, S = grid(3, 3)
nr, ns = len(R), len(S)
p = F(ns, nr)
assert p == CH[2] == F(7, 18)
pl = places(3)
assert pl == [1, 2, 3]
says("sol1-widths", 3, " plus ".join(map(str, pl)) + f": {sum(pl)} places"); says("sol1-widths", 5, f"{sum(pl)} times {sum(pl)}: {nr} rectangles")
sz = [sum(x == (k, k) for x in S) for k in (1, 2, 3)]
says("sol1-squares", 0, f"{sz[0]}."); says("sol1-squares", 1, f"{sz[1]}.")
says("sol1-squares", 2, " plus ".join(map(str, sz)) + f": {ns} squares")
says("sol1-answer", 0, f"{ns} over {nr}"); says("sol1-answer", 2, f"{p.numerator} over {p.denominator}")
assert ns // p.numerator == nr // p.denominator == 2
# solution 2: chance of each width, squared
for line, k in ((2, 1), (3, 2), (4, 3)):
    c = sum(x[0] == k for x in R)
    assert F(c, nr) == F(4 - k, sum(pl)) and F(c, nr) ** 2 == F(sz[k - 1], nr)
    says("sol2", line, f"{4 - k} over {sum(pl)}"); says("sol2", line, f"{sz[k - 1]} over {nr}")
says("sol2", 5, " plus ".join(map(str, sz)) + f". {ns} over {nr}")
# traps
assert F(sz[0], nr) == CH[0]
assert F(sum(a == b for a, b in product((1, 2, 3), repeat=2)), 9) == CH[1]
assert CH[3] == F(15, nr) and ns != 15
says("traps", 5, f"{ns} are squares, and {nr - ns} aren't"); says("traps", 1, f"{sz[0]} over {nr}")
# variant
V, W = grid(4, 2)
assert F(len(W), len(V)) == F(11, 30)
vs = [sum(x == (k, k) for x in W) for k in (1, 2, 3)]
assert vs == [8, 3, 0] and places(4) == [1, 2, 3, 4] and places(2) == [1, 2]
says("variant-answer", 0, f"{sum(places(4))} places"); says("variant-answer", 1, f"{sum(places(4))} times {sum(places(2))} is {len(V)}")
says("variant-answer", 4, f"add {vs[0]} and {vs[1]}, put that over {len(V)}"); says("variant-answer", 5, f"{len(W)} over {len(V)}")
print("ok: 7/18 (C), variant 11/30")
