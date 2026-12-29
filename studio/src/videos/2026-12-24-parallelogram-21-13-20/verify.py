"""Checks every number of this video. Run: python3 verify.py"""
import json, os, re, sys
from fractions import Fraction as Q
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, ".claude/skills/math-explainer/scripts"))
import tts
QID = "amc_practice_amc8_geometry_template:c1-357"; BANK, ID = QID.split(":")
def find(o):
    if isinstance(o, dict):
        if o.get("id") == ID and "choices" in o: return o
        o = list(o.values())
    if isinstance(o, list):
        for x in o:
            r = find(x)
            if r: return r
q = find(json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{BANK}.json")))
CH = [int(re.sub(r"\D", "", c)) for c in q["choices"]]; ANS = CH[q["correct_index"]]
N = json.load(open(os.path.join(HERE, "narration.json")))
SC = {s["id"]: [tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}
def area(*p): return abs(sum(p[i][0]*p[i-1][1] - p[i-1][0]*p[i][1] for i in range(len(p)))) / Q(2)
def meet(a, b, c, d):
    """Crossing point of lines ab and cd."""
    r = (b[0]-a[0], b[1]-a[1]); s = (d[0]-c[0], d[1]-c[1]); k = r[0]*s[1] - r[1]*s[0]
    t = Q((c[0]-a[0])*s[1] - (c[1]-a[1])*s[0]) / k
    return (a[0] + t*r[0], a[1] + t*r[1])
def d2(a, b): return (a[0]-b[0])**2 + (a[1]-b[1])**2
def spoken(ids, ok):
    """Every number said in these scenes is one of the derived numbers."""
    said = {int(n) for i in ids for l in SC[i] for n in re.findall(r"\d+", l)}
    assert said <= {int(x) for x in ok}, (ids, said - {int(x) for x in ok})
def nearest(x): return min(CH, key=lambda c: abs(c - x))
def not_leaked(ans, ids):
    for i in ids: assert not any(re.search(rf"\b{ans}\b", l) for l in SC[i]), i

from math import isqrt
def solve(ab, ad, bd):
    x = Q(ad*ad - bd*bd + ab*ab, 2*ab); h2 = ad*ad - x*x; h = isqrt(int(h2))
    assert x.denominator == 1 and h*h == h2 and 0 < x < ab                   # H lands between A and B
    A, B, D = (0, 0), (ab, 0), (x, h); C = (x + ab, h)
    assert d2(A, D) == ad*ad and d2(B, D) == bd*bd and d2(B, C) == ad*ad
    s = Q(ab + ad + bd, 2); assert s*(s-ab)*(s-ad)*(s-bd) == area(A, B, D)**2  # Heron
    assert area(A, B, D) == area(B, C, D)
    return x, h, area(A, B, C, D), area(A, B, D)
x, h, a, half = solve(21, 13, 20)
assert (x, h, a) == (5, 12, 252) and a == ANS
lin = [13*13, 20*20, 21*21, 2*21, 21*21 - 20*20]; assert lin == [169, 400, 441, 42, 41] and 42*x == 210 == 169 + 41 and h*h == 144 and x*x == 25
assert 5*5 + 12*12 == 13*13 and [3*4, 4*4, 5*4] == [12, 16, 20] and 5 + 16 == 21
vx, vh, va, _ = solve(17, 25, 26)
assert (vx, vh, va) == (7, 24, 408) and [25*25, 26*26, 17*17, 2*17, 34*7, 7*7, 24*24] == [625, 676, 289, 34, 238, 49, 576] and 625 == 676 - 289 + 238 and 676 - 289 == 387
for t in range(-30, 31):                                                     # the expansions as spoken, for every x
    assert 400 - (21-t)**2 == -41 + 42*t - t*t and 676 - (17-t)**2 == 387 + 34*t - t*t
TR = {21*13: "side", 21*20: "diagonal", Q(21*20, 2): "half of that", half: "one triangle"}
assert set(TR) | {a} == set(CH)
spoken(["question", "asked"], [21, 13, 20, *CH]); spoken(["sol1-drop", "sol1-solve", "sol1-area"], [2, 21, 13, 20, *lin, 210, x, 25, 144, h, a])
spoken(["sol2"], [2, 3, 4, 5, 12, 13, 16, 20, 21]); spoken(["traps"], [*TR, 21, 13, 20, 2])
spoken(["variant", "variant-answer"], [17, 25, 26, 625, 676, 289, 34, 238, vx, 49, 576, 387, vh, va]); not_leaked(408, ["variant", "try2"])
not_leaked(252, ["intro", "asked", "try1", "sol1-drop", "sol1-solve"])
# figures (px, y down): true = 30 px per unit
A, B, C, D = (140, 700), (770, 700), (920, 340), (290, 340)
assert d2(A, B) == 630**2 and d2(A, D) == 390**2 and d2(B, D) == 600**2
D0, C0 = (360, 435), (990, 435); hh = 700 - 435
def close(k, dd): return 21*k*hh/dd**.5                                      # height measured against a labelled length
rulers = [close(21, 630**2), close(13, d2(A, D0)), close(20, d2(B, D0))]
assert ANS not in map(nearest, rulers), rulers
# variant figure: 25 px per unit
assert (60 + 7*25, 60 + 17*25, 24*25) == (235, 485, 600)
assert set(map(nearest, rulers)) == {210}
# as built: read the drawn coordinates from Composition.tsx; every label must match its line in the true-scale figures
SRC = open(os.path.join(HERE, "Composition.tsx")).read()
def nums(pat): return [int(v) for v in re.search(pat, SRC).groups()]
dx0, dx1, dy0, dy1 = nums(r"D = T\(mix\((\d+), (\d+), m\), mix\((\d+), (\d+), m\)\)")
assert ((dx0, dy0), (dx1, dy1)) == (D0, D) and "A = T(140, 700), B = T(770, 700)" in SRC
vx0, vx1, vy0, vy1 = nums(r"dx = s \* mix\((\d+), (\d+), m\), dy = s \* mix\((\d+), (\d+), m\)")
VA, VB, VD, VD0 = (0, 0), (17, 0), (vx1, vy1), (vx0, vy0)
assert (d2(VA, VB), d2(VA, VD), d2(VB, VD)) == (17**2, 25**2, 26**2)
vr = [vy0, 25*vy0/d2(VA, VD0)**.5, 26*vy0/d2(VB, VD0)**.5]                    # variant before the pause: every ruler is far from 24
assert all(17*r < 0.92*408 for r in vr), vr
assert "H1: P2 = [1010 + 5 * S, Y]" in SRC and "B2: P2 = [H2[0] + 16 * S, Y]" in SRC and "hh = 12 * S" in SRC
print("OK", ANS)
