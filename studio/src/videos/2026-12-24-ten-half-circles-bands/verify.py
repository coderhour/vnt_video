"""Verify 2026-12-24-ten-half-circles-bands (amc_practice_amc8_geometry_template:c1-768)."""
import json, os
from fractions import Fraction as F
N = {s["id"]: s["lines"] for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "- - twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    n = int(n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")
    return W(n // 1000) + " thousand" + (" " + W(n % 1000) if n % 1000 else "")
def said(scene, line, *nums):
    """The derived numbers are spoken, in this order, in that line (1-based)."""
    t, p = N[scene][line - 1].lower().replace(",", ""), 0
    for n in nums:
        w = W(n); q = t.find(w, p); assert q >= 0, (scene, line, n, t); p = q + len(w)

choices = [F(45, 2), F(25), F(55, 2), F(50), F(55)]  # times pi
correct_index = 2

def bands(n):
    """(outer, inner, r^2 difference, shaded?) from the outside in; the last piece is the half disk of radius 1."""
    return [(r, r - 1, r * r - (r - 1) ** 2, i % 2 == 0) for i, r in enumerate(range(n, 0, -1))]
def area(n, shade=True): return sum(F(d, 2) for *_, d, s in bands(n) if s == shade)

B = bands(10); sh = [b for b in B if b[3]]; wh = [b for b in B if not b[3]]
assert len(sh) == len(wh) == 5 and not B[-1][3]                      # asked: 5 + 5, smallest is white
ans = area(10); assert ans == choices[correct_index]
# independent check: midpoint radial integral of pi*r over the shaded bands (exact for a linear integrand)
assert sum(F(2 * k + 1, 200) * F(1, 100) for k in range(1000) if (9 - k // 100) % 2 == 0) == ans
said("question", 6, 45, 2, 25, 55, 2, 50, 55); said("asked", 2, len(sh), len(wh))
said("sol1-band", 3, sh[0][1], sh[0][0]); said("sol1-band", 4, 10, 9, 100, 81, sh[0][2]); said("sol1-band", 5, 19)
said("sol1-all", 1, sh[1][1], sh[1][0])
for ln, b in ((2, sh[1]), (3, sh[2])): said("sol1-all", ln, b[0], b[1], b[0] ** 2, b[1] ** 2, b[2])
said("sol1-all", 4, 4, 3, sh[3][2], 2, 1, sh[4][2])
said("sol1-all", 5, *[b[2] for b in sh], sum(b[2] for b in sh)); said("sol1-all", 7, 2 * ans, 2)
# solution 2
d = [b[2] for b in B]; assert d == list(range(19, 0, -2))
assert all(s[2] - w[2] == 2 for s, w in zip(sh, wh)) and all(s[1] == w[0] for s, w in zip(sh, wh))
said("sol2", 2, 19, 9 ** 2, 8 ** 2, wh[0][2]); said("sol2", 4, 2, *d[:3], d[-1])
diff = area(10) - area(10, False); whole = F(100, 2)
assert diff == 5 and whole == 50 == area(10) + area(10, False) and whole - diff == 45 and (whole - diff) / 2 + diff == ans
said("sol2", 6, 100, whole); said("sol2", 7, diff, whole - diff); said("sol2", 8, 45, 2, 5, 55, 2)
# traps
assert area(10, False) == choices[0] and whole / 2 == choices[1] and whole == choices[3] and 2 * ans == choices[4]
assert ans > whole / 2
for ln, *ns in ((1, 45, 2), (2, 25), (4, 50), (5, 55, 10)): said("traps", ln, *ns)
said("sol2", 5, diff); assert all(k * k - (k - 1) ** 2 == 2 * k - 1 for k in range(1, 11))
# choice E as spoken: the same shading in ten FULL circles really is 55 pi
assert sum(F(r * r - q * q) for r, q, _, on in B if on) == choices[4] == 55
# variant
said("variant", 1, 8, 1, 2, 3, 8)
V = bands(8); vs = [b for b in V if b[3]]
said("variant-answer", 1, *[b[0] for b in vs]); said("variant-answer", 2, *[b[2] for b in vs], sum(b[2] for b in vs))
said("variant-answer", 4, area(8)); assert area(8) == 18
print("OK: answer", ans, "pi; variant", area(8), "pi")
