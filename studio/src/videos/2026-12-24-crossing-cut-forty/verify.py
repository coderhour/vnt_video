"""Checks every number of this video. Run: python3 verify.py"""
import json, os, re, sys
from fractions import Fraction as Q
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, "../../../..")
sys.path.insert(0, os.path.join(ROOT, ".claude/skills/math-explainer/scripts"))
import tts
QID = "amc_practice_amc8_geometry_template:c1-298"; BANK, ID = QID.split(":")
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

def solve(m, n, total, w=(0, 0)):
    """Exact figure: A, B on the x axis, C and D on a slanted line through P; scaled so the area is `total`."""
    out = set()
    for ab in (Q(5), Q(11)):
        for p in (Q(1), Q(2), Q(4)):
            for run in (Q(-1, 3), Q(0), Q(1, 2)):           # slant of CD
                for h in (Q(1), Q(7)):
                    A, B, P = (Q(0), Q(0)), (ab, Q(0)), (p, Q(0))
                    C, D = (p + m*h*run, m*h), (p - n*h*run, -n*h)
                    assert meet(A, B, C, D) == P and d2(C, P)*n*n == d2(P, D)*m*m
                    # solution 1: feet of the heights, right triangles at P with equal angles, heights m : n
                    HC, HD = (C[0], Q(0)), (D[0], Q(0))
                    assert d2(C, HC)*n*n == d2(D, HD)*m*m and d2(HC, P)*n*n == d2(HD, P)*m*m
                    k = total / area(A, C, B, D)
                    top, bot = k*area(A, B, C), k*area(A, B, D)
                    assert top + bot == total
                    # solution 2: each side is split m : n as well
                    assert area(A, C, P)*n == area(A, D, P)*m and area(B, C, P)*n == area(B, D, P)*m
                    out.add((top, bot))
    assert len(out) == 1
    return out.pop()
top, bot = solve(3, 2, 40); part = Q(40, 5)
assert top == ANS == 24 and part == 8 and 3*part == 24
vtop, vbot = solve(5, 3, 56); vpart = Q(56, 8); assert vbot == 3*vpart == 21 and vpart == 7
# traps, one per wrong choice
TR = {bot: "bottom", Q(40, 2): "halves", Q(3, 4)*40: "three fourths", top/2: "halved again"}
assert set(TR) | {top} == set(CH) and top > 20
spoken(["question", "asked"], [3, 2, 40, *CH]); spoken(["sol1-heights", "sol1-parts", "sol2"], [2, 3, 5, 40, part, top, 4])
spoken(["traps"], [*TR, top, 40, 1, 2, 3, 4, 5]); spoken(["variant", "variant-answer"], [5, 3, 56, 8, vpart, vbot]); not_leaked(21, ["variant", "try2"])
not_leaked(24, ["intro", "asked", "try1", "sol1-heights"])
# figures (px, y down). True after the pause, off-scale before it
A, B = (180, 470), (900, 470)
C, D = (420, 200), (660, 650); P = meet(A, B, C, D); assert P == (564, 470) and (470-200)*2 == (650-470)*3
C0, D0 = (420, 155), (660, 605); P0 = meet(A, B, C0, D0); assert P0 == (588, 470)
r = 40*area(A, B, C0)/area(A, C0, B, D0); assert r == 28 and nearest(r) == 30 != ANS
assert meet((180, 510), (900, 510), (420, 210), (660, 690)) == (570, 510) and (510-210)*3 == (690-510)*5
print("OK", ANS)
