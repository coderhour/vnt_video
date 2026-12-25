"""Verify 2026-12-24-four-square-on-diamond (amc_practice_amc8_geometry_template:c1-387): answer, choices, variant and every number the narration speaks, derived from the figure data."""
import json, math, os, re
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, ID = "amc_practice_amc8_geometry_template:c1-387".split(":")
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

T, S = [(4,0),(8,4),(4,8),(0,4)], [(3,3),(7,3),(7,7),(3,7)]
g = lambda s: [((int(x) - 30)//27, (246 - int(y))//27) for x, y in (p.split(",") for p in s.split())]
polys = [g(p) for p in re.findall(r'polygon points="([^"]+)"', q["figure"])]
assert T in polys and S in polys                                                   # the bank figure
val = [int(c) for c in CH]; assert val == [12, 13, 14, 16, 18]
O = clip(S, T); ans = area(O); assert ans == 14 == val[q["correct_index"]] and q["correct_index"] == 2
says("question", 5, *[w(v) for v in val]); says("sol1-area", 3, w(ans), "Choice C")
# corners: |x-cx|+|y-cy| against the half diagonal
def spots(T, S):
    c, r = (T[0][0], T[1][1]), T[1][0] - T[0][0]
    return [(abs(x-c[0]) + abs(y-c[1]) > r) - (abs(x-c[0]) + abs(y-c[1]) < r) for x, y in S]    # -1 in, 0 edge, 1 out
assert spots(T, S) == [-1, 0, 1, 0]                                                # BL in, BR + TL on the edge, TR out
# cut: tilted edge x + y = 12 through dots
assert (8+4 == 12 == 4+8) and 7 - (12 - 7) == 2; leg = 7 - (12 - 7)
says("sol1-cut", 2, w(leg) + " units below", w(leg) + " units left"); assert F(leg*leg, 2) == 2 == area(S) - ans
assert area(S) == 16; says("sol1-area", 1, w(16))
# build it up
parts = [[(3,3),(7,3),(7,5),(3,5)], [(3,5),(5,5),(5,7),(3,7)], [(5,5),(7,5),(5,7)]]
a = [area(p) for p in parts]; assert a == [8, 4, 2] and sum(a) == ans and all(area(clip(p, O)) == area(p) for p in parts)
for i, v in enumerate(a): says("sol2", 2 + i, "that's " + w(v))
says("sol2", 5, "eight plus four plus two is fourteen")
# traps
out = [(7,5),(7,7),(5,7)]
touched = [area(clip([(x,y),(x+1,y),(x+1,y+1),(x,y+1)], out)) for x in range(3,7) for y in range(3,7)]
touched = sorted(t for t in touched if t > 0); assert touched == [F(1,2), F(1,2), 1]
assert 16 - 2*2 == 12 and 16 - leg*leg == 12 and 16 - len(touched) == 13 and 16 + 2 == 18
says("traps", 4, "thirteen", w(len(touched)) + " small squares")
# variant
T2, S2 = [(6,0),(12,6),(6,12),(0,6)], [(5,5),(11,5),(11,11),(5,11)]
says("variant", 1, "; ".join(f"{w(x)}, {w(y)}" for x, y in T2[:3]), "zero, six"); says("variant", 2, "six by six", "five, five and eleven, eleven")
assert spots(T2, S2) == [-1, 0, 1, 0]; L2 = 11 - (18 - 11); assert L2 == 4 and F(L2*L2, 2) == 8 and area(S2) == 36
v = area(clip(S2, T2)); assert v == 28 == 36 - 8; says("variant-answer", 2, "four units below", "four units to its left"); says("variant-answer", 4, w(v))
says("traps", 1, w(area(S))); says("traps", 2, w(16 - 2*2), "two triangles"); says("traps", 6, w(16 + 2)); says("variant-answer", 3, w(8), w(36))
says("variant-answer", 1, "one corner is inside, two land on the tilted edges, and the top right one pokes out")
print("all checks passed")
