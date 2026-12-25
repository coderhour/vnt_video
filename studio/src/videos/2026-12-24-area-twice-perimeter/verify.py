"""c2-181: whole-number rectangles with area = 2 x perimeter."""
import json, os, sys
from fractions import Fraction as F
from itertools import combinations, product
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, D + "/../../../../.claude/skills/math-explainer/scripts")
import tts
N = json.load(open(D + "/narration.json"))
CAP = {s["id"]: [N.get("captions", {}).get(l) or tts.caption(l, True) for l in s["lines"]] for s in N["scenes"]}


def says(scene, line, text):
    """The spoken line (as captioned, in digits) contains this text, built from DERIVED numbers."""
    assert text in CAP[scene][line], (scene, line, text, CAP[scene][line])


def rects(k, lim=1200):
    """a <= b; for each a > 2k, b is forced: b = 2k*a / (a - 2k). a <= 2k gives none, a > 4k gives b < a."""
    brute = [(a, b) for a in range(1, 61) for b in range(a, lim) if a * b == k * 2 * (a + b)]
    return brute


CH = [2, 3, 4, 5, 6]
R = rects(2)
assert R == [(5, 20), (6, 12), (8, 8)] and len(R) == CH[1]
says("question", 4, ", ".join(map(str, CH[:-1])) + f", or {CH[-1]}")
for b in range(1, 400):  # bounds, as spoken
    for a in range(1, b + 1):
        assert a > 4 or a * b <= 4 * b < 4 * a + 4 * b
        assert 4 * a + 4 * b <= 8 * b
for a in range(5, 9):
    n, d = 4 * a, a - 4
    says("sol1-table", 2 if a < 7 else 3, f"{a}: {n}/{d}")
    assert (n % d == 0) == (a != 7) and (a == 7 or (a, n // d) in R)
a, b = R[0]
assert a * b == 100 and 2 * (a + b) == 50
says("sol1-table", 4, f"{a} by {b}. The area is {a * b}. The perimeter is {2 * (a + b)}"); says("sol1-table", 6, f"{len(R)} rectangles")
fp = lambda n: [(d, n // d) for d in range(1, n + 1) if n % d == 0 and d * d <= n]
assert [(x + 4, y + 4) for x, y in fp(16)] == R
says("sol2-pairs", 0, "{} × {}, {} × {}, and {} × {}".format(*sum(fp(16), ()))); says("sol2-pairs", 1, "{} by {}, {} by {}, and {} by {}".format(*sum(R, ())))
for a in range(5, 40):
    for b in range(a, 40):
        assert (a - 4) * (b - 4) == a * b - (4 * a + 4 * b - 16)
sq = [r for r in R if r[0] == r[1]]
ns = len(R) - len(sq)
assert (len(R) - len(sq), 2 * ns + len(sq), 2 * len(R), 2 * ns) == (2, 5, 6, 4)
V = rects(1)
assert V == [(3, 6), (4, 4)] == [(x + 2, y + 2) for x, y in fp(4)]
says("variant-answer", 3, "{} by {}, and {} by {}".format(*sum(V, ()))); says("variant-answer", 4, f"{len(V)} rectangles")
assert 3 * 6 == 2 * (3 + 6) == 18
# the generic rectangle drawn before the pause (10 : 17) has the shape of no answer rectangle
assert all(abs(F(17, 10) - F(y, x)) > F(1, 4) for x, y in R + V)
print("ok: 3 (B), variant 2")
