"""Checks every number of this video. Run: python3 verify.py"""
import json, os, re, sys
from fractions import Fraction as Q
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, ".claude/skills/math-explainer/scripts"))
import tts
QID = "amc_practice_amc8_geometry_template:c1-302"; BANK, ID = QID.split(":")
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

def solve(s, e):
    A, B, C, D, E = (0, 0), (s, 0), (s, s), (0, s), (e, s)                    # y up, A bottom left
    F = meet(A, E, B, D); h = F[1]
    assert Q(s - h, h) == Q(e, s) and area(F, B, A)*e*e == area(F, D, E)*s*s
    assert area(A, B, F) + area(A, D, F) == area(A, B, D) == Q(s*s, 2)
    assert d2(B, F)*e*e == d2(F, D)*s*s                                      # BF : FD = AB : DE
    return h, area(A, B, F), area(A, B, D), area(A, D, F)
h, a, half, rest = solve(12, 4)
assert (h, a, half, rest) == (9, 54, 72, 18) and a == ANS and a == Q(3, 4)*half and 12*12 == 144 and Q(12, 4) == 3 and 6*9 == 54
vh, va, _, _ = solve(20, 5); assert (vh, va) == (16, 160) and Q(20, 5) == 4
assert Q(12*6, 2) == 36 and 12 - 4 == 8 and Q(12*8, 2) == 48 and Q(12*10, 2) == 60 and {half, 36, 48, 60, a} == set(CH)
spoken(["question", "asked"], [12, 4, *CH]); spoken(["sol1-match", "sol1-height", "sol1-area"], [2, 1, 3, 4, 12, h, 6, a]); spoken(["sol2"], [12, 144, 2, half, 3, 1, 4, rest, a])
spoken(["traps"], [*CH, 6, 4, 12, 8, 10, h]); spoken(["variant", "variant-answer"], [20, 5, 1, 4, vh, va]); not_leaked(160, ["variant", "try2"])
not_leaked(54, ["intro", "asked", "try1", "sol1-match", "sol1-height"])
# figures (px, y down): A (240, 770), side 600
def fig(e): return meet((240, 770), (240 + e, 170), (840, 770), (240, 170))
assert fig(200) == (390, 320)                                                # true: 450 px up
assert fig(360) == (465, 395)                                                # before the pause: 375 px up
f = Q(360, 600); fh = 1/(1+f)
rulers = [Q(12*12, 2)*fh, Q(12, 2)*4*fh/f, Q(4*4, 2)*fh/f/f]                 # height (and base) measured against 12 or 4
assert ANS not in map(nearest, rulers), rulers
assert fig(150) == (360, 290)                                                # variant
print("OK", ANS)
