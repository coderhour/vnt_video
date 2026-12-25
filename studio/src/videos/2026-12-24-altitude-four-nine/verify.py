"""Checks every number of this video. Run: python3 verify.py"""
import json, os, re, sys
from fractions import Fraction as Q
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, ".claude/skills/math-explainer/scripts"))
import tts
QID = "amc_practice_amc8_mock_test_template:c2-928"; BANK, ID = QID.split(":")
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
def solve(p, n):
    h = isqrt(p*n); assert h*h == p*n
    A, B, C, H = (0, 0), (p+n, 0), (p, h), (p, 0)
    assert (A[0]-C[0])*(B[0]-C[0]) + (A[1]-C[1])*(B[1]-C[1]) == 0            # right angle at C
    assert all((k*k == p*n) == (k == h) for k in range(1, 200))              # only one height works
    # equal angles (as tangents): ACH = B is purple, A = HCB is green
    assert Q(d2(A, H), d2(C, H)) == Q(d2(C, H), d2(B, H))
    assert Q(p, h) == Q(h, n)                                                # matching triangles
    assert d2(A, C) == p*p + h*h and d2(B, C) == n*n + h*h and d2(A, C) + d2(B, C) == (p+n)**2
    return h, area(A, B, C)
h, a = solve(4, 9); b = 4 + 9
assert (h, a, b) == (6, 39, 13) and a == ANS
sq = [4*4, 9*9, 4*4 + 9*9, b*b, b*b - 4*4 - 9*9, h*h]; assert sq == [16, 81, 97, 169, 72, 36] and 2*h*h == 72
vh, va = solve(5, 20); assert (vh, va) == (10, 125)
TR = {Q(b*4, 2): "4 as height", b*h: "no half", 4*9: "stopped at 4 x 9", 9*h: "9 x 6"}
assert set(TR) | {a} == set(CH)
spoken(["question", "asked"], [4, 9, b, *CH]); spoken(["sol1-angles"], [2, 90]); spoken(["sol1-height", "sol1-area"], [4, 9, 36, h, b, a, 3]); assert Q(h, 2) == 3
spoken(["sol2"], [4, 9, 2, h, b, *sq]); spoken(["traps"], [*TR, 4, 9, b, h]); spoken(["variant", "variant-answer"], [5, 20, 100, vh, 25, va])
not_leaked(39, ["intro", "asked", "try1", "sol1-angles", "sol1-height"]); not_leaked(125, ["variant", "try2"])
# figures (px, y down): both keep a TRUE right angle at C; before the pause H is in the wrong place
A, B = (160, 700), (940, 700)
def fig(C, H):
    assert (A[0]-C[0])*(B[0]-C[0]) + (A[1]-C[1])*(B[1]-C[1]) == 0 and C[0] == H[0]
    return H[0]-A[0], B[0]-H[0], H[1]-C[1]
l, r, u = fig((400, 340), (400, 700)); assert Q(l, r) == Q(4, 9) and Q(u, l) == Q(6, 4)
l, r, u = fig((316, 388), (316, 700))
rulers = [Q(13*13, 2)*Q(u, l+r), Q(13, 2)*4*Q(u, l), Q(13, 2)*9*Q(u, r)]                # height measured against 13, 4 or 9
assert ANS not in map(nearest, rulers), rulers
l, r, u = 310-160, 910-310, 700-400; assert l*r == u*u and (l, r, u) == (30*5, 30*20, 30*10)     # variant
print("OK", ANS)
