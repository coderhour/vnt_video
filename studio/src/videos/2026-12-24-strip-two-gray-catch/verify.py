"""c1-503: strip of 6 squares, 2nd and 5th shaded: rectangles with at least one shaded square."""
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


def strip(n, gray):
    r = [(a, b) for a in range(1, n + 1) for b in range(a, n + 1)]
    inside = lambda t: [g for g in gray if t[0] <= g <= t[1]]
    return r, [t for t in r if inside(t)], [t for t in r if not inside(t)], [t for t in r if len(inside(t)) == len(gray)]


def runs(n, gray):
    e = [0, *gray, n + 1]
    return [b - a - 1 for a, b in zip(e, e[1:])]


CH = [5, 10, 16, 20, 21]
G = (2, 5)
al, hit, miss, both = strip(6, G)
assert CH[2] == len(hit) == 16
says("question", 4, ", ".join(map(str, CH[:-1])) + f", or {CH[-1]}")
bylen = [sum(b - a + 1 == k for a, b in al) for k in range(1, 7)]
says("sol1-all", 1, f"1 square long: {bylen[0]} places"); says("sol1-all", 1, f"slide it along, {bylen[1]} places")
says("sol1-all", 2, f"{bylen[2]}, then {bylen[3]}, then {bylen[4]}, then {bylen[5]} for the whole strip")
says("sol1-all", 3, " plus ".join(map(str, bylen)) + f": {len(al)} rectangles")
ru = runs(6, G)
assert ru == [1, 2, 1]
per = [r * (r + 1) // 2 for r in ru]
says("sol1-miss", 3, f"That's {per[1]}"); says("sol1-miss", 4, " plus ".join(map(str, per)) + f": {len(miss)} misses")
says("sol1-answer", 0, f"{len(al)} minus {len(miss)}"); says("sol1-answer", 1, f"{len(hit)} rectangles")
# solution 2
one = [[t for t in al if t[0] <= g <= t[1]] for g in G]
lefts, rights = sorted({a for a, b in one[0]}), sorted({b for a, b in one[0]})
assert lefts == [1, 2] and rights == [2, 3, 4, 5, 6]
says("sol2", 2, f"{len(lefts)} times {len(rights)} is {len(one[0])}"); says("sol2", 3, f"so {len(one[1])} rectangles")
assert {a for a, b in both} == {1, 2} and {b for a, b in both} == {5, 6}
says("sol2", 5, f"is {len(both)}"); says("sol2", 6, f"{len(one[0])} plus {len(one[1])} minus {len(both)} is {len(hit)}")
# traps
traps = {len(miss): 0, len(al): 1, len(one[0]): 2, len(one[0]) + len(one[1]): 3}
assert set(traps) == set(CH) - {len(hit)}
for v, i in traps.items():
    says("traps", i, f"{v} is ")
# variant
vg = (3, 6)
va, vh, vm, _ = strip(8, vg)
assert runs(8, vg) == [2, 2, 2] and len(vh) == 27
says("variant-answer", 0, f"{len(va)}."); says("variant-answer", 2, f"{len(vm)} misses")
says("variant-answer", 3, f"{len(va)} minus {len(vm)}"); says("variant-answer", 4, f"{len(vh)} rectangles")
print("ok: 16 (C), variant 27")
