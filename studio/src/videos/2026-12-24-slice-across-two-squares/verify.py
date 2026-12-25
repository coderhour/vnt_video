"""Solves the question by search and checks every number the narration speaks."""
import itertools, json, os
from fractions import Fraction as F
T = [l for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"] for l in s["lines"]]
U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
D = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    n = int(n) if n == int(n) else 1 / 0
    if n < 20: return U[n]
    if n < 100: return D[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return U[n // 1000] + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def said(*parts):
    """some narration line holds this text; numbers are the DERIVED ones, spelled out"""
    t = "".join(p if isinstance(p, str) else w(p) for p in parts).lower()
    assert any(t in l.lower() for l in T), "not in narration: " + t
def near(x, opts): return min(opts, key=lambda o: abs(o - x))

C = [48, 54, 72, 90, 96]
said(C[0], ", ", C[1], ", ", C[2], ", ", C[3], ", or ", C[4], "?")
def shoelace(p): return abs(sum(p[i][0] * p[(i + 1) % len(p)][1] - p[(i + 1) % len(p)][0] * p[i][1] for i in range(len(p)))) * F(1, 2)
def solve(s, L):
    y = F(L, s + L) * s                                   # height at x = s of the line (0,0)-(s+L, L)
    # independent check: thin columns, midpoint rule (exact for a straight line)
    n = 1000; col = sum(L - F(L, s + L) * (s + (i + F(1, 2)) * F(L, n)) for i in range(n)) * F(L, n)
    a = shoelace([(s, y), (s + L, L), (s, L)]); assert a == col
    return y, a, shoelace([(s, 0), (s + L, 0), (s + L, L), (s, y)])
y, a, white = solve(4, 12); assert C[1] == a
said("four, then twelve more: ", 4 + 12, " across"); assert F(4, 16) == F(1, 4); said("a quarter of twelve, which is ", y)
said("three below the segment: ", 12 - y, " is left"); said("a ", 12 - y, " by ", 12, " rectangle. That's ", 9 * 12); said(a, " square units!")
said("twelve times twelve: ", 12 * 12); tri = F(16 * 12, 2); tip = F(4 * y, 2)
said("half of sixteen times twelve is ", tri); said("half of twelve: ", tip); said(tri, " minus ", tip, " is ", white)
said(144, " minus ", white, " is ", a, " again")
assert shoelace([(4, 0), (16, 12), (4, 12)]) == C[2]   # half the square = segment from ITS bottom left corner
assert C[2] == F(144, 2) > a and C[3] == white and C[4] == tri and C[0] == F((12 - 4) * 12, 2) and y < 4
y2, a2, w2 = solve(5, 20); said("goes ", 25, " across and twenty up"); said("a fifth of twenty, which is ", y2); assert F(5, 25) == F(1, 5)
said("leaves ", 20 - y2, ". Half of ", 20 - y2, " times twenty is"); said(a2, " square units!")
# OFF-scale figures: small square sp px, large Lp px
def est(sp, Lp, s, L):
    t = Lp * Lp * Lp / (Lp + sp) / 2; return t * (L / Lp) ** 2, t * (s / sp) ** 2
e = est(180, 300, 4, 12); print("estimates", e); assert all(near(x, C) != a for x in e)
e = est(150, 300, 5, 20); print("variant estimates", e); assert all(abs(x - a2) > 20 for x in e)
print("ALL OK", a, "variant", a2)
