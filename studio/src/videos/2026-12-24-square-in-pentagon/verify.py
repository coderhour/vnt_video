"""Verify 2026-12-24-square-in-pentagon (amc_practice_amc8_mixed_template:c1-664): answer, choices, variant and every number the narration speaks, derived from the figure data."""
import json, math, os, re
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, ID = "amc_practice_amc8_mixed_template:c1-664".split(":")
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

def poly(n):
    """regular n-gon, side 1, A=(0,0) B=(1,0), counterclockwise"""
    P, h = [(0.0, 0.0), (1.0, 0.0)], 0.0
    for _ in range(n - 2):
        h += 360/n; x, y = P[-1]; P.append((x + math.cos(math.radians(h)), y + math.sin(math.radians(h))))
    assert near(math.dist(P[-1], P[0]), 1)
    return P
def inside(p, C): return all((C[(i+1)%len(C)][0]-C[i][0])*(p[1]-C[i][1]) - (C[(i+1)%len(C)][1]-C[i][1])*(p[0]-C[i][0]) > 0 for i in range(len(C)))
A, B_, C, D, E = PENT = poly(5); G, Fp = (0.0, 1.0), (1.0, 1.0)                    # square ABFG, F above B, G above A
assert inside(G, PENT) and inside(Fp, PENT)
val = [int(c) for c in CH]; assert val == [72, 75, 78, 81, 84]
ans = angle(A, G, E); assert near(ans, 81) and val[q["correct_index"]] == 81 and q["correct_index"] == 3
says("question", 3, *[w(v) for v in val]); says("sol1-iso", 6, w(81), "Choice D")
assert 3*180 == 540 and 540/5 == 108 and near(angle(E, A, B_), 108); says("sol1-corner", 4, w(540), w(108))
assert near(angle(B_, A, G), 90) and near(angle(E, A, G), 18); says("sol1-split", 3, w(108), w(90), w(18))
assert near(math.dist(A, G), math.dist(A, E)) and near(angle(A, E, G), ans)
assert 180 - 18 == 162 and 162/2 == 81; says("sol1-iso", 4, w(180), w(18), w(162)); says("sol1-iso", 5, w(162))
M = ((E[0]+G[0])/2, (E[1]+G[1])/2)                                                 # fold line A-M
assert near(angle(G, A, M), 9) and near(angle(A, M, G), 90) and 90 - 9 == 81; says("sol2", 3, w(9)); says("sol2", 4, "ninety minus nine is " + w(81))
# traps
assert 90 - 18 == 72; hexc = 4*180//6; assert hexc == 120 and (180 - (hexc - 90)) / 2 == 75; says("traps", 3, w(75), w(hexc))
for i, v, left in ((4, 78, 24), (5, 84, 12)): assert 180 - 2*v == left != 18; says("traps", i, w(v), w(2*v), w(left))
# variant: regular 9-gon, square ABFG inside, H = other neighbour of A
N = poly(9); H = N[-1]; assert inside(G, N) and inside(Fp, N)
assert 9 - 2 == 7 and 7*180 == 1260 and 1260/9 == 140 and 140 - 90 == 50 and 180 - 50 == 130 and 130/2 == 65
assert near(angle(H, A, B_), 140) and near(angle(H, A, G), 50) and near(angle(A, G, H), 65)
says("variant-answer", 1, "seven triangles", w(1260)); says("variant-answer", 2, w(140), w(50)); says("variant-answer", 4, w(130)); says("variant-answer", 5, w(65))
says("traps", 1, w(val[0]), w(18), w(90)); assert all(abs(angle(*t) - 90) > 1 for t in ((A, G, E), (A, E, G), (E, A, G))); says("traps", 2, "doesn't have a right angle")
print("all checks passed")
