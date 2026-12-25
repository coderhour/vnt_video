"""Verify 2026-12-24-dot-triangle-corner-x (amc_practice_amc8_geometry_template:c1-081): answer, choices, variant and every number the narration speaks, derived from the figure data."""
import json, math, os, re
from fractions import Fraction as F
HERE = os.path.dirname(os.path.abspath(__file__))
BANK, ID = "amc_practice_amc8_geometry_template:c1-081".split(":")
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

A, B_, C = (1, 0), (4, 1), (0, 3)
svg = q["figure"]
pts = [tuple(map(int, p.split(","))) for p in re.search(r'polygon points="([^"]+)"', svg)[1].split()]
assert [((x - 30)//50, (180 - y)//50) for x, y in pts] == [A, B_, C]          # the bank figure
val = [int(c) for c in CH]; assert val == [30, 40, 45, 50, 60]
ans = angle(A, B_, C); assert near(ans, 45) and near(ans, val[q["correct_index"]]) and q["correct_index"] == 2
says("question", 4, *[w(v) for v in val]); says("sol1-base", 3, w(45), "Choice C")
sub = lambda p, r: (p[0]-r[0], p[1]-r[1])
def steps(v): return f"{w(abs(v[0]))} step{'s' if abs(v[0]) > 1 else ''} {'right' if v[0] > 0 else 'left'} and {w(abs(v[1]))} step{'s' if abs(v[1]) > 1 else ''} {'up' if v[1] > 0 else 'down'}"
ab, ac, bc = sub(B_, A), sub(C, A), sub(C, B_)
says("sol1-steps", 2, steps(ab)); says("sol1-steps", 3, steps(ac))
left = lambda v: (-v[1], v[0]); right = lambda v: (v[1], -v[0])
assert left(ab) == ac and left((1, 0)) == (0, 1) and left((0, 1)) == (-1, 0)       # right->up, up->left
assert near(angle(B_, A, C), 90) and near(angle(A, C, B_), 45)
sq = lambda v: v[0]**2 + v[1]**2
assert (sq(ab), sq(ac), sq(bc)) == (10, 10, 20) and sq(ab) + sq(ac) == sq(bc)
says("sol2", 2, "three squared plus one squared is nine plus one: " + w(sq(ab)))
says("sol2", 3, "one squared plus three squared is " + w(sq(ac)))
assert bc == (-4, 2); says("sol2", 4, "four left and two up", "sixteen plus four is " + w(sq(bc)))
# traps: with 90 at A the other two add to 90, so the wrong choices come in pairs
assert 30 + 60 == 40 + 50 == 90; says("traps", 5, "If B were forty, C would have to be " + w(90 - 40))
assert sq(bc) != sq(ab)                                                            # not equilateral
# variant
Q, P, R = (0, 0), (-3, 2), (2, 3)
assert right(P) == R and right((-1, 0)) == (0, 1) and right((0, 1)) == (1, 0)      # left->up, up->right
assert near(angle(P, Q, R), 90); says("variant", 1, "three left and two up"); says("variant", 2, "two right and three up"); says("variant-answer", 5, w(90))
# recap rule: (a,b) with numbers swapped and exactly one direction flipped is always perpendicular and equal
for a in range(-6, 7):
    for b in range(-6, 7):
        if a and b:
            for v in ((-b, a), (b, -a)):
                assert a*v[0] + b*v[1] == 0 and sq(v) == a*a + b*b
                assert (v[0]*a < 0) != (v[1]*b < 0)     # exactly one of left/right, up/down flips
says("sol2", 5, "ten plus ten is " + w(sq(ab) + sq(ac)))
assert near(math.degrees(math.atan2(1, math.sqrt(3))), 30) and not near(1, math.sqrt(3))   # 30-60-90: short sides differ
says("traps", 1, w(val[0]), w(val[4])); says("traps", 3, w(val[4])); says("traps", 4, w(val[1]), w(val[3]))
print("all checks passed")
