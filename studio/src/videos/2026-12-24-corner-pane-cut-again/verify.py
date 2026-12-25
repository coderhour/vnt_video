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

from collections import Counter
C = [13, 16, 17, 19, 36]
said(C[0], ", ", C[1], ", ", C[2], ", ", C[3], ", or ", C[4], "?")
# side 4, y up. A line = set of unit pieces. Quarter (qx,qy) in {0,2}^2 may be cut again.
def rects(cut, full=False):
    v = {(x, y) for x in (0, 2, 4) for y in range(4)}; h = {(x, y) for y in (0, 2, 4) for x in range(4)}
    for qx, qy in cut:
        v |= {(qx + 1, y) for y in (range(4) if full else (qy, qy + 1))}
        h |= {(x, qy + 1) for x in (range(4) if full else (qx, qx + 1))}
    return [(a, b, c, d) for a, b in itertools.combinations(range(5), 2) for c, d in itertools.combinations(range(5), 2)
            if all((a, y) in v and (b, y) in v for y in range(c, d)) and all((x, c) in h and (x, d) in h for x in range(a, b))]
R = rects([(2, 2)]); ans = len(R); assert ans == C[3]
big = rects([]); small = [r for r in R if r[0] >= 2 and r[2] >= 2]
assert len(big) == len(small) == 9 and set(big) & set(small) == {(2, 4, 2, 4)}
bs = Counter((r[1] - r[0]) * (r[3] - r[2]) for r in big); assert bs == {4: 4, 8: 4, 16: 1}
said("four plus four plus one is ", len(big))
u = set(big) | set(small); said("and we have ", len(u)); assert len(u) == 17
mixed = set(R) - u; assert mixed == {(0, 3, 2, 4), (2, 4, 0, 3)}   # left 3/4 of top half, bottom 3/4 of right half
assert all(r in small for r in R if r[0] == 3) and all(r in small for r in R if r[2] == 3)   # as a left side / bottom side a short line stays inside
assert [r for r in R if r[1] == 3 and r not in small] == [(0, 3, 2, 4)] and [r for r in R if r[3] == 3 and r not in small] == [(2, 4, 0, 3)]
said(len(u), " plus ", len(mixed), " is"); said(ans, " rectangles!")
sz = Counter((r[1] - r[0]) * (r[3] - r[2]) for r in R); print("sizes", dict(sz))
assert sz == {1: 4, 2: 4, 4: 4, 6: 2, 8: 4, 16: 1} and sum(r in big for r in R if (r[1]-r[0])*(r[3]-r[2]) == 4) == 4
said("four, four, four, two, four and one"); assert [sz[k] for k in (1, 2, 4, 6, 8, 16)] == [4, 4, 4, 2, 4, 1]
# traps
assert len(big) + 4 == C[0] and 9 + 9 - 1 - 1 == C[1] and len(u) == C[2]
fullg = rects([(2, 2)], full=True); assert len(fullg) == C[4] == 6 * 6 and len(list(itertools.combinations(range(4), 2))) == 6
# variant: opposite corners
R2 = rects([(2, 2), (0, 0)]); s2 = [r for r in R2 if r[1] <= 2 and r[3] <= 2]
s1 = [r for r in R2 if r[0] >= 2 and r[2] >= 2]; assert len(s1) == len(s2) == 9
u2 = set(big) | set(s1) | set(s2); mix2 = set(R2) - u2
said("nine rectangles each: ", 27); said("that's ", len(u2)); assert mix2 == {(0, 3, 2, 4), (2, 4, 0, 3), (1, 4, 0, 2), (0, 2, 1, 4)}; assert len(u2) == 25 and len(mix2) == 4 and 27 - 2 == 25
only1, only2 = set(rects([(2, 2)])), set(rects([(0, 0)]))
assert set(R2) == only1 | only2 and len(only1 - u2) == len(only2 - u2) == 2   # no rectangle needs both corners
said(len(R2), " rectangles!")
print("ALL OK", ans, "variant", len(R2))
