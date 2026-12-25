"""c1-775: painted 4 x 5 x 6 box, unit cubes with at least two painted faces."""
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


def paint(dims):
    c = [0] * 7
    for p in product(*map(range, dims)):
        c[sum((x == 0) + (x == n - 1) for x, n in zip(p, dims))] += 1
    return c


CH = [36, 44, 48, 56, 64]
B = (4, 5, 6)
c = paint(B)
ans = sum(c[2:])
assert ans == CH[1] == 44 and sum(c) == 120 and c[4:] == [0, 0, 0]
says("question", 2, f"{sum(c)} unit cubes"); says("question", 4, ", ".join(map(str, CH[:-1])) + f", or {CH[-1]}")
mid = [n - 2 for n in B]
says("sol1-count", 0, f"{c[3]} cubes with 3"); says("sol1-count", 3, "{}, {}, or {}".format(*mid))
says("sol1-count", 4, "{} plus {} plus {} is ".format(*mid) + str(sum(mid))); says("sol1-count", 4, f"4 times {sum(mid)} is {c[2]}")
says("sol1-count", 5, f"{c[3]} corner cubes plus {c[2]} edge cubes"); says("sol1-count", 6, f"{ans} cubes")
says("sol2", 2, "{} by {} by {}".format(*mid) + f": {c[0]} cubes")
fm = [a * b for a, b in combinations(mid, 2)]
says("sol2", 4, ", ".join(f"{a} by {b}" for a, b in list(combinations(mid, 2))[:2]) + ", and {} by {}".format(*mid[1:]))
says("sol2", 5, " plus ".join(map(str, fm)) + f" is {sum(fm)}"); assert 2 * sum(fm) == c[1]
says("sol2", 5, f"so {c[1]}."); says("sol2", 6, f"{sum(c)}, minus {c[0]}, minus {c[1]}, is {ans}")
# traps
one_off = [n - 1 for n in B]
t48 = 4 * sum(one_off)
full = 4 * sum(B)
assert c[2] == CH[0] and t48 == CH[2] == c[2] + 12 and t48 + 8 == CH[3]
assert full == c[2] + 3 * c[3] == 60 < CH[4]
says("traps", 0, f"{c[2]} counts"); says("traps", 1, f"{t48} is"); says("traps", 4, f"{t48 + 8} is")
says("traps", 2, " plus ".join(map(str, one_off)) + f" is {sum(one_off)}, and 4 times {sum(one_off)} is {t48}"); says("traps", 5, f"only {full}")
# variant
v = paint((3, 4, 5))
assert sum(v[2:]) == 32 and v[3] == 8 and v[2] == 24 == 4 * (1 + 2 + 3)
says("variant-answer", 2, f"{v[2]} edge cubes"); says("variant-answer", 3, f"{v[3]} plus {v[2]}"); says("variant-answer", 4, f"{sum(v[2:])} cubes")
print("ok: 44 (B), variant 32")
