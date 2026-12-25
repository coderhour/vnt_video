"""Verify 2026-12-24-two-circles-on-diameter-twelve (amc_practice_amc8_mixed_template:c1-820)."""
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

choices = [2, 3, 4, 5, 6]
correct_index = 2

def shaded(AB, a): return F(AB * AB) / 4 - F(a) ** 2 / 4 - F(AB - a) ** 2 / 4   # times pi
def solve(AB, sh):
    """All AC < CB on a fine grid; strict growth of shaded() makes the solution unique."""
    g = [F(i, 100) for i in range(1, AB * 50)]; v = [shaded(AB, a) for a in g]
    assert all(x < y for x, y in zip(v, v[1:]))
    return [a for a, x in zip(g, v) if x == sh]
S = solve(12, 16); assert S == [4]; ans = S[0]; assert ans == choices[correct_index]
said("question", 2, 12); said("question", 5, 16); said("question", 6, *choices)
R = 6; small = R * R - 16; assert small == 20
said("sol1", 1, 12, R); said("sol1", 2, 6, R * R); said("sol1", 3, 16, small); said("sol1", 4, 12, R)
pairs = [(r, R - r) for r in range(1, 4)]; tot = [r * r + s * s for r, s in pairs]
for ln, (r, s), t in zip((6, 7, 8), pairs, tot): said("sol1", ln, r, s, r * r, s * s, t)
assert tot[0] > small == tot[1] > tot[2]
r, s = pairs[1]; assert 2 * r == ans
said("sol1-answer", 2, small, r); said("sol1-answer", 4, ans)
# solution 2
assert (r + s) ** 2 == 36 == r * r + s * s + 2 * r * s and 2 * r * s == 16 and r * s == 8
assert [x for x in (F(i, 100) for i in range(1, 300)) if x * (6 - x) == 8] == [2]
said("sol2", 2, 6, 36); said("sol2", 4, 20, 16, 8); said("sol2", 5, 6, 8, r, s)
# traps: AC * CB must be 4rs = 32
assert ans * (12 - ans) == 4 * r * s == 32; said("traps", 1, 8, 32)
assert choices[0] == r
for ln, c in ((3, 3), (4, 5)): said("traps", ln, c, c, 12 - c, c * (12 - c)); assert c * (12 - c) != 32
assert 6 == 12 - 6 and shaded(12, 6) != 16
said("traps", 2, 2); said("traps", 5, 6)
assert all((2 * a) * (2 * (6 - a)) == 4 * a * (6 - a) for a in range(1, 6))   # each diameter is double: 2 x 2 = 4 times
assert not [t for v in N.values() for t in v if t.startswith("A C") or t.startswith("A B")]
# off-scale figure: bank SVG has AC 60 px of AB 240 px -> a ruler reads 3 (choice B), not 4
read = F(60, 240) * 12; assert read == 3 and min(choices, key=lambda c: abs(c - read)) == 3
# variant (same off-scale figure: a ruler reads 4, not 6)
assert F(60, 240) * 16 == 4
V = solve(16, 30); assert V == [6]
assert 8 * 8 == 64 and 64 - 30 == 34 and [(a, 8 - a) for a in range(1, 5) if a * a + (8 - a) ** 2 == 34] == [(3, 5)]
said("variant", 1, 16, 30); said("variant-answer", 1, 8, 64); said("variant-answer", 2, 30, 34); said("variant-answer", 3, 8, 34, 3, 5, 9, 25); said("variant-answer", 5, V[0])
print("OK: answer", ans, "variant", V[0])
