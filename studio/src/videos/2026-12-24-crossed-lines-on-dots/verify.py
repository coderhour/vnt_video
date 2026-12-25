"""Verify 2026-12-24-crossed-lines-on-dots (amc_practice_amc8_geometry_template:c1-619): answer, choices, variant and every number the narration speaks, derived from the figure data."""
import json, math, os, re
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, ID = "amc_practice_amc8_geometry_template:c1-619".split(":")
q = next(x for x in json.load(open(f"/home/brad/code/vnt/priv/quiz_banks/{BANK}.json"))["questions"] if x["id"] == ID)
CH = [re.sub(r"\\\(|\\\)", "", c) for c in q["choices"]]
LINES = {s["id"]: s["lines"] for s in json.load(open(HERE + "/narration.json"))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    """number -> spoken words (whole numbers and halves)"""
    n = F(n)
    if n.denominator == 2: return ("" if n < 1 else w(int(n)) + " and ") + ("one half" if n < 1 else "a half")
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def says(scene, i, *phrases):
    """line i (1-based) of the scene contains each phrase (case ignored)"""
    t = LINES[scene][i - 1].lower()
    for p in phrases: assert p.lower() in t, (scene, i, p, t)
def area(P):
    return abs(sum(P[i][0]*P[(i+1) % len(P)][1] - P[(i+1) % len(P)][0]*P[i][1] for i in range(len(P)))) / F(2)
def clip(S, C):
    """convex polygon S clipped by convex counterclockwise C (exact)"""
    for i in range(len(C)):
        a, b = C[i], C[(i+1) % len(C)]
        side = lambda p: (b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0])
        out = []
        for j in range(len(S)):
            p, r = S[j], S[(j+1) % len(S)]; sp, sr = side(p), side(r)
            if sp >= 0: out.append(p)
            if sp * sr < 0:
                t = F(sp) / (sp - sr); out.append((p[0] + t*(r[0]-p[0]), p[1] + t*(r[1]-p[1])))
        S = out
    return S
def angle(P, V, Q):
    d = abs(math.degrees(math.atan2(P[1]-V[1], P[0]-V[0]) - math.atan2(Q[1]-V[1], Q[0]-V[0]))) % 360
    return min(d, 360 - d)
near = lambda a, b: abs(a - b) < 1e-7

def cross(ac, db, wd):
    """A=(0,0) D=(wd,0) C=(0,ac) B=(wd,db): fraction AP/AB and P, by exact line intersection"""
    x = F(ac) / (F(db, wd) + F(ac, wd)); y = F(db, wd) * x
    assert y == ac - F(ac, wd) * x
    return x / wd, (x, y)
A, B_, C, D = (0, 0), (6, 4), (0, 3), (6, 0)
seg = re.findall(r'<line x1="([\d.]+)" y1="([\d.]+)" x2="([\d.]+)" y2="([\d.]+)"', q["figure"])
g = lambda x, y: (round((float(x) - 30)/36.667), round((176.7 - float(y))/36.667))
assert [(g(a, b), g(c, d)) for a, b, c, d in seg] == [(A, B_), (C, D)]             # the bank figure
val = [F(*map(int, re.search(r"frac\{(\d+)\}\{(\d+)\}", c).groups())) for c in CH]
assert val == [F(2,5), F(3,7), F(1,2), F(4,7), F(3,4)]
fr, P = cross(3, 4, 6); assert fr == F(3, 7) == val[q["correct_index"]] and q["correct_index"] == 1
ORD = {5: "fifths", 7: "sevenths", 8: "eighths", 4: "fourths"}
sp = lambda f: "one half" if f == F(1,2) else f"{w(f.numerator)} {ORD[f.denominator]}"
says("question", 4, *[sp(v) for v in val]); says("sol1-parts", 4, sp(fr), "Choice B")
says("sol1-walls", 2, w(C[1] - A[1]) + " units above A"); says("sol1-walls", 3, w(B_[1] - D[1]) + " units above D")
assert P[0].denominator > 1 or P[1].denominator > 1                                # P is not on a dot
# bowtie: ratios of all three pairs of sides
d = lambda a, b: math.dist([float(t) for t in a], [float(t) for t in b])
for u, v in ((d(A, P), d(B_, P)), (d(C, P), d(D, P)), (3, 4)): assert near(u / v, 3/4)
says("sol1-parts", 1, "three to four"); assert 3 + 4 == 7; says("sol1-parts", 3, "three plus four makes seven")
# gap: CD minus AB, linear from +3 to -4
gap = lambda t: 3 - 7*F(t); assert gap(0) == C[1] - A[1] and gap(1) == D[1] - B_[1] == -4 and gap(fr) == 0
for k in range(8):
    x = F(6*k, 7); assert (3 - x/2) - (F(2,3)*x) == gap(F(k, 7))
says("sol2", 2, "three units above"); says("sol2", 3, "four units below"); says("sol2", 4, "drops seven units"); says("sol2", 6, "three of the seven units", sp(fr))
# traps
M = (F(6, 2), F(4, 2)); assert M == (3, 2) and 3 - M[0]/2 < M[1]; says("traps", 2, "three across and two up", "below")
assert 1 - fr == val[3]; says("traps", 3, sp(val[3])); assert F(3, 4) == val[4]; says("traps", 4, sp(val[4]))
assert F(2, 2 + 3) == val[0] and F(2, 3) != F(3, 4); says("traps", 5, sp(val[0]), "two to three")
# variant: any width gives the same fraction
assert {cross(5, 3, wd)[0] for wd in range(1, 30)} == {F(5, 8)} and {cross(3, 4, wd)[0] for wd in range(1, 30)} == {fr}
says("variant", 2, "C is five units above A", "B is three units above D"); says("variant-answer", 3, w(5 + 3)); says("variant-answer", 4, sp(F(5, 8)))
assert cross(5, 3, 7)[1] == (F(35, 8), F(15, 8))                                   # drawn on an 8 by 6 dot grid
says("traps", 1, sp(val[2])); says("variant-answer", 2, "five to three")
print("all checks passed")
