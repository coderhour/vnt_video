"""c1-559: lines through at least two of 8 points in two rows of 4."""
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


def lines(P):
    out = {}
    for (a, b), (c, d) in combinations(P, 2):
        k = frozenset(p for p in P if (c - a) * (p[1] - b) == (d - b) * (p[0] - a))
        out.setdefault(k, []).append(((a, b), (c, d)))
    return out  # line -> the pairs of points that give it


CH = [16, 18, 20, 26, 28]
P = [(x, y) for y in (0, 1) for x in range(4)]
L = lines(P)
ans = len(L)
assert ans == CH[1] == 18
says("question", 3, ", ".join(map(str, CH[:-1])) + f", or {CH[-1]}")
row = [k for k in L if len({y for _, y in k}) == 1]
cross = [k for k in L if len({y for _, y in k}) == 2]
assert len(row) == 2 and len(cross) == 16 and all(len(k) == 2 for k in cross)
says("sol1-cross", 1, f"4 times 4 is {len(cross)}"); says("sol1-cross", 4, f"{len(row)} row lines plus {len(cross)} crossing"); says("sol1-cross", 5, f"{ans} lines")
pairs = len(list(combinations(P, 2)))
inrow = {len(L[k]) for k in row}
assert inrow == {6}
assert all(len(L[k]) == 1 for k in cross)  # only pairs in the same row can share a line
rep = pairs - ans
says("sol2", 1, f"8 times 7 is {2 * pairs}"); says("sol2", 2, f"{pairs} pairs"); says("sol2", 3, "3, plus 2, plus 1. 6 pairs"); assert 3 + 2 + 1 == 6
says("sol2", 4, f"so {rep // 2} of them are repeats"); says("sol2", 5, f"2 rows make {rep} repeats. {pairs} minus {rep} is {ans}")
upright = [k for k in L if len({x for x, _ in k}) == 1]
assert len(upright) == 4 and all(u in cross for u in upright)
T = {len(cross): 0, pairs: 1, pairs - 2: 2, len(cross) + len(upright): 4}
assert set(T) == set(CH) - {ans}
for v, i in T.items():
    says("traps", i, f"{v} ")
# variant: 3 above 5, for every sideways placement on the same spacing (and half steps)
for shift in (F(k, 2) for k in range(-6, 12)):
    V = lines([(x + shift, 1) for x in range(3)] + [(F(x), 0) for x in range(5)])
    assert len(V) == 17
    rows = {next(iter(k))[1]: len(v) for k, v in V.items() if len({y for _, y in k}) == 1}
    assert sum(map(len, V.values())) == pairs and all(len(v) == 1 for k, v in V.items() if len({y for _, y in k}) == 2)
top, bot = rows[1], rows[0]
assert (top, bot) == (2 + 1, 4 + 3 + 2 + 1)
assert (top - 1, bot - 1) == (2, 9) and pairs - 11 == 17 and 2 + 3 * 5 == 17
says("variant-answer", 5, f"2 plus 1, {top} pairs. They share a line, so {top - 1} are repeats"); says("variant-answer", 6, f"4 plus 3 plus 2 plus 1, {bot} pairs. So {bot - 1} are repeats")
says("variant-answer", 7, f"{top - 1} plus {bot - 1} is {top + bot - 2} repeats. 28 minus 11 is 17"); says("variant-answer", 3, "17 lines")
print("ok: 18 (B), variant 17")
