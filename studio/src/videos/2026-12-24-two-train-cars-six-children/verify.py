"""Verify 2026-12-24-two-train-cars-six-children (amc_practice_amc8_mixed_template:c1-149)."""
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

choices = [40, 50, 60, 70, 80]
correct_index = 2

def solve(a, c, a2, c2, move, top=2000):
    """All per-car sizes n that fit the whole story."""
    out = []
    for n in range(1, top):
        if n % (a + c) or n % (a2 + c2): continue
        ad, ch = n * a // (a + c), n * c // (a + c)
        if n * c2 // (a2 + c2) >= move and 2 * (ch + move) == n + move: out.append(n)
    return out
S = solve(3, 2, 1, 2, 6); assert S == [30]
n = S[0]; ans = 2 * n; assert ans == choices[correct_index]
said("question", 3, 3, 2, 1, 2); said("question", 5, *choices); said("asked", 1, 3, 2, 5, 3, 2)
# solution 1: adults 3 parts, children 2 parts -> 3 parts
part = F(6, 3 - 2); assert part == 6 and 5 * part == n
said("sol1", 5, 1, part); said("sol1-answer", 1, 5, 5, part, n); said("sol1-answer", 3, ans)
ad, ch = n * 3 // 5, n * 2 // 5; assert ch + 6 == ad
said("sol1-answer", 4, ad, ch, 6, ch + 6); said("sol1-answer", 5, n, 1, 2, n // 3, 2 * n // 3)
# solution 2: 3n/5 = (n+6)/2, times 10: 6n = 5n + 30
assert F(3, 5) * 10 == 6 and F(1, 2) * 10 == 5 and 5 * 6 == 30
assert all((F(3, 5) * k == F(k + 6, 2)) == (6 * k == 5 * k + 30) == (k == 30) for k in range(1, 500))
# traps: every wrong choice, as spoken
WORD = {2: "two too many", 1: "one too many", -1: "one too few", -2: "two too few"}
for ln, t in ((2, 40), (3, 50), (4, 70), (5, 80)):
    k = t // 2; A, C = k * 3 // 5, k * 2 // 5; assert A + C == k
    said("traps", ln, t, A, C, 6, C + 6); assert WORD[C + 6 - A] in N["traps"][ln - 1].lower()
said("traps", 6, n)
assert "half the total is one car" in N["traps"][0].lower() and "children must match adults" in N["traps"][0].lower()
# variant
V = solve(5, 3, 1, 3, 8); assert V == [32]
p = F(8, 5 - 3); assert p == 4 and 8 * p == V[0]
said("variant", 2, 5, 3, 1, 3); said("variant-answer", 2, 2, 8, 1, p); said("variant-answer", 3, 8, 8, p, V[0]); said("variant-answer", 5, 2 * V[0])
said("variant", 3, 8); said("variant-answer", 1, 5, 3, 5); said("variant-answer", 4, V[0])
print("OK: answer", ans, "variant", 2 * V[0])
