"""Verify 2026-12-24-triangle-meets-mirror-twin (amc_practice_amc8_geometry_template:c1-998)."""
from fractions import Fraction as F

# every spoken list / number below is built from the data and must appear in the captions
import json, os, sys
sys.path.insert(0, "/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts"); import tts
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: " | ".join(N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]) for s in N["scenes"]}
def said(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
def unsaid(scenes, *parts):
    for s in scenes:
        for p in parts:
            assert str(p) not in CAP[s], (s, p)

def area(P): return abs(sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))) / F(2)
def ccw(P):
    s = sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P)))
    return P if s > 0 else P[::-1]
def clip(P, Q):
    """Sutherland-Hodgman, exact, convex Q"""
    Q = ccw(Q)
    for i in range(len(Q)):
        a, b = Q[i], Q[(i + 1) % len(Q)]; out = []
        side = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
        for j in range(len(P)):
            p, q = P[j], P[(j + 1) % len(P)]; sp, sq = side(p), side(q)
            if sp >= 0: out.append(p)
            if sp * sq < 0:
                t = F(sp) / (sp - sq); out.append((p[0] + t * (q[0] - p[0]), p[1] + t * (q[1] - p[1])))
        P = [p for k, p in enumerate(out) if p != out[k - 1]]
    return P
def solve(n, m):
    T = [(0, 0), (n, 0), (0, n)]; I = [(2 * m - x, y) for x, y in T]
    return T, I, clip(T, I)
S = lambda p: f"({p[0]}, {p[1]})".replace("-", "−")
choices, correct_index = [8, 10, 12, 14, 18], 2
T, I, O = solve(6, 2)
assert area(O) == 12 == choices[correct_index]
assert set(O) == {(0, 0), (4, 0), (4, 2), (2, 4), (0, 2)}
said("question", *map(S, T), "8, 10, 12, 14, or 18"); said("sol1-flip", *map(S, T), *map(S, I))
assert I == [(4, 0), (-2, 0), (4, 6)]
# box and cut
w, h = max(x for x, _ in O), max(y for _, y in O); assert (w, h) == (4, 4) and w * h == 16
assert min(x for x, _ in I + T if x >= 0) == 0 and max(x for x, _ in I) == 4
cut = area([(4, 4), (4, 2), (2, 4)]); assert cut == area([(0, 4), (0, 2), (2, 4)]) == 2 and w * h - cut - cut == 12
# right half
half = clip(O, [(2, 0), (9, 0), (9, 9), (2, 9)]); assert area(half) == 6 == F(4 + 2, 2) * 2
# traps, as spoken
assert area(T) == 18 == choices[4] and 16 - cut == 14 == choices[3]
right = clip(T, [(2, 0), (9, 0), (9, 9), (2, 9)]); left = clip(T, [(-9, 0), (2, 0), (2, 9), (-9, 9)])
assert area(right) == 8 == choices[0] and area(left) == 10 == choices[1]
assert set(right) == {(2, 0), (6, 0), (2, 4)} and 18 - 8 == 10
said("traps", "legs 4 and 4: area 8. That leaves 10")
# variant
T2, I2, O2 = solve(8, 3); assert area(O2) == 21 and 21 not in choices
assert set(O2) == {(0, 0), (6, 0), (6, 2), (3, 5), (0, 2)} and 6 * 5 == 30 and 2 * area([(6, 5), (6, 2), (3, 5)]) == 9 == 3 * 3
said("variant", *map(S, T2), "x = 3")
unsaid(["intro", "asked", "try1", "sol1-flip", "sol1-shape"], "12"); unsaid(["variant"], "21")
# heights of the overlap: the lower of the two slanted sides, highest on the mirror, falling both ways
def heights(n, m, w): return [min(n - x, n - (2 * m - x)) for x in range(w + 1)]
assert heights(6, 2, 4) == [2, 3, 4, 3, 2] and heights(8, 3, 6) == [2, 3, 4, 5, 4, 3, 2]
assert sum(F(a + b, 2) for a, b in zip(heights(6, 2, 4), heights(6, 2, 4)[1:])) == 12        # a second way to the area
assert sum(F(a + b, 2) for a, b in zip(heights(8, 3, 6), heights(8, 3, 6)[1:])) == 21
unsaid(["sol1-cut"], "12 ", "is 12")
print("answer", area(O), "variant", area(O2), "all checks pass")
