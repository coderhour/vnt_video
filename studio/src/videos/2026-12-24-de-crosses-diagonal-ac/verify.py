"""Checks every number of this video. Run: python3 verify.py"""
import json, os, re, sys
from fractions import Fraction as Q
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, ".claude/skills/math-explainer/scripts"))
import tts
QID = "amc_practice_amc8_mock_test_template:c2-135"; BANK, ID = QID.split(":")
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
    A, B, C, D, E = (0, 0), (s, 0), (s, s), (0, s), (e, 0)                    # y down, A top left
    F = meet(D, E, A, C); t = F[1]
    assert F[0] == F[1] and area(C, D, F)*e*e == area(A, E, F)*s*s and Q(t, s - t) == Q(e, s)
    assert area(A, E, F) + area(A, D, F) == area(A, E, D) == Q(e*s, 2)       # solution 2
    assert area(A, E, F) == Q(e, 2)*t and area(A, D, F) == Q(s, 2)*t
    return t, s - t, area(A, E, F), area(A, E, D)
t, low, a, half = solve(12, 4)
assert (t, low, a, half) == (3, 9, 6, 24) and a == ANS and Q(12, 4) == 3 and Q(4, 2) == 2 and Q(12, 2) == 6 and 2 + 6 == 8 and Q(half, 8) == t
vt, vlow, va, _ = solve(15, 10); assert (vt, vlow, va) == (6, 9, 30) and Q(10, 15) == Q(2, 3) and Q(15, 5) == 3
assert Q(4*4, 2) == 8 and Q(12, 3) == 4 and Q(4*6, 2) == 12 and low == 9 and Q(4*2, 2) == 4 and {4, 8, 9, 12, a} == set(CH)
spoken(["question", "asked"], [*CH]); spoken(["sol1-bowtie", "sol1-height", "sol1-area"], [2, 3, 4, 12, t, a]); spoken(["sol2"], [4, 12, 2, 6, 8, half, t])
spoken(["traps"], [*CH, 3, 2]); spoken(["variant", "variant-answer"], [15, 10, 2, 3, 5, vt, va]); not_leaked(30, ["variant", "try2"])
not_leaked(6, ["intro", "asked", "try1", "sol1-bowtie", "sol1-height"])
# figures (px): square corner A (240, 170), side 600
def fig(e):
    o = lambda x, y: (240 + x, 170 + y)
    return meet(o(0, 600), o(e, 0), o(0, 0), o(600, 600))
assert fig(200) == (390, 320)                                                # true
F0 = fig(390); assert (round(F0[0]), round(F0[1])) == (476, 406)              # before the pause
f = Q(390, 600); fh = f/(1+f)                                                # AE and height, as parts of the side
rulers = [Q(4, 2)*12*fh, Q(4, 2)*4*fh/f, Q(12*12, 2)*f*fh]
assert ANS not in map(nearest, rulers), rulers
assert fig(400) == (480, 410)                                                # variant
print("OK", ANS)
