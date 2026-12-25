"""Verify 2026-12-24-triangles-share-corner (amc_practice_amc8_geometry_template:c1-383): answer, choices, variant and every number the narration speaks, derived from the figure data."""
import json, math, os, re
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, ID = "amc_practice_amc8_geometry_template:c1-383".split(":")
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

T1, T2 = [(0,0),(6,0),(0,6)], [(0,0),(6,2),(2,6)]
pr = q["prompt"]; assert [tuple(map(int, t)) for t in re.findall(r"\((\d+), (\d+)\)", pr)] == T1 + T2
val = [int(c) for c in CH]; assert val == [8, 9, 12, 16, 18]
O = clip(T2, T1); ans = area(O); assert ans == 9 == val[q["correct_index"]] and q["correct_index"] == 1
says("question", 5, *[w(v) for v in val]); says("sol1-cut", 6, w(ans), "Choice B")
P, Q = (F(9,2), F(3,2)), (F(3,2), F(9,2)); assert sorted(set(O)) == sorted([(0,0), P, Q])
for i in range(7): assert sum((6 - i, i)) == 6
says("sol1-cross", 5, "Four parts make six", w(F(6, 4)), f"{w(P[0])}, {w(P[1])}"); says("sol1-cross", 7, f"{w(Q[0])}, {w(Q[1])}")
assert P[0] == 3 * P[1] and 6 == 3 * 2 and 6 + 2 > 6                               # far side x + y = 8 is past x + y = 6
assert area(T1) == 18; bottom, leftp = area([(0,0),(6,0),P]), area([(0,0),(0,6),Q])
assert bottom == leftp == F(9,2) == 3 * F(3,2) and 18 - bottom - leftp == 9
says("sol1-cut", 2, w(18), "two white pieces"); says("sol1-cut", 4, w(bottom)); says("sol1-cut", 5, w(18), w(bottom))
assert (P[0] - Q[0]) / 6 == F(3, 6) and ans == area(T1) / 2; says("sol2", 3, w(Q[0]) + " to " + w(P[0])); says("sol2", 4, "three out of six")
# traps
assert abs(P[0]*Q[1] - P[1]*Q[0]) == 18                                            # shoelace before halving
assert area(T2) == 16 and area(T2) / 2 == 8
assert area([(0,0),(5,1),(1,5)]) == 12 and 5+1 == 6 and 5 != 3*1                    # dots on the slanted side, off the sides of T2
assert min((abs(P[0]-x) + abs(P[1]-y), (x,y)) for x, y in ((5,1),(4,2)))[0] == 1
says("traps", 5, "five, one and one, five")
# variant
V1, V2 = [(0,0),(10,0),(0,10)], [(0,0),(12,3),(3,12)]
for i, t in ((1, V1), (2, V2)): says("variant", i, "; ".join(f"{w(x)}, {w(y)}" for x, y in t[:2]), f"{w(t[2][0])}, {w(t[2][1])}")
O2 = clip(V2, V1); assert sorted(set(O2)) == [(0,0), (2,8), (8,2)] and area(V1) == 50 and area(O2) == 30 == 50 * F(6, 10)
assert 12 / 3 == 4 and F(10, 4 + 1) == 2; says("variant-answer", 2, "eight, two", "two, eight"); says("variant-answer", 5, w(30))
says("traps", 1, w(area(T1))); says("traps", 3, w(area(T2))); says("traps", 4, w(area(T2) / 2)); says("traps", 5, w(area([(0,0),(5,1),(1,5)])))
says("variant-answer", 3, "two to eight is six out of ten"); says("variant-answer", 4, w(area(V1)))
print("all checks passed")
