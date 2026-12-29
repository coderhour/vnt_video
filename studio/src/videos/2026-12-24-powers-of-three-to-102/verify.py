"""Verify 2026-12-24-powers-of-three-to-102 (amc_practice_amc8_number_theory_template:c1-473)."""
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

choices = [0, 2, 3, 9, 12]
correct_index = 1

S = sum(3 ** k for k in range(1, 103)); ans = S % 10; assert ans == choices[correct_index]
said("question", 3, 102); said("question", 5, *choices); assert 47 % 10 == 7; said("asked", 1, 47, 7)
def cycle(b):
    d = [b % 10]
    while (x := d[-1] * b % 10) != d[0]: d.append(x)
    return d
c = cycle(3); assert all(3 ** k % 10 == c[(k - 1) % len(c)] for k in range(1, 103))
P = [3 ** k for k in range(1, 7)]
said("sol1", 3, *P[:4], *c); said("sol1", 4, P[3], 3, P[4], P[4] % 10); said("sol1", 5, *c); said("sol1", 6, *c, sum(c))
assert sum(c) % 10 == 0 and len(c) == 4
q, r = divmod(102, len(c)); left = [3 ** k % 10 for k in range(103 - r, 103)]
assert left == c[:r] and sum(3 ** k for k in range(1, 101)) % 10 == 0
said("sol1-answer", 1, 102, len(c)); said("sol1-answer", 2, q, q * 4, r); said("sol1-answer", 3, *left); said("sol1-answer", 4, *left, sum(left), 1); said("sol1-answer", 5, ans)
# solution 2: 3 + 9, then 25 groups of four starting at 3^3
G = [[3 ** k for k in range(i, i + 4)] for i in range(3, 103, 4)]
assert len(G) == 25 and G[-1][-1] == 3 ** 102 and 3 + 9 + sum(map(sum, G)) == S
assert 1 + 3 + 9 + 27 == 40 and all(sum(g) == 40 * g[0] and sum(g) % 10 == 0 for g in G)
said("sol2", 2, 100, len(G), 4); said("sol2", 3, *G[0]); assert all([x // g[0] for x in g] == [1, 3, 9, 27] for g in G); said("sol2", 4, 3, 1, 3, 9, 27); said("sol2", 5, 1, 3, 9, 27, 40, 40)
assert S % 40 == 12                                                    # sol2 also works when dividing by 40
# traps
assert sum(c) * q % 10 == choices[0] and left[0] == choices[2] and 3 ** 102 % 10 == choices[3] and sum(left) == choices[4]
for ln, c in zip((1, 2, 3, 4), (0, 3, 9, 12)): said("traps", ln, c)
assert all(sum(3 ** k for k in range(1, n)) % 10 == sum(3 ** k % 10 for k in range(1, n)) % 10 for n in range(2, 104))
# variant
said("variant", 2, 75)
V = sum(2 ** k for k in range(1, 76)); v = cycle(2); vq, vr = divmod(75, len(v))
said("variant-answer", 1, *[2 ** k for k in range(1, 6)], *v); assert sum(v) == 20; said("variant-answer", 2, 20)
said("variant-answer", 3, vq, vq * 4, vr, *v[:vr]); said("variant-answer", 4, sum(v[:vr])); said("variant-answer", 5, V % 10)
# groups on screen: every exponent used exactly once, the right ones left over
assert [k for g in range(25) for k in range(4 * g + 1, 4 * g + 5)] + [101, 102] == list(range(1, 103))              # sol1-answer, trap A
assert [1, 2] + [k for g in range(25) for k in range(4 * g + 3, 4 * g + 7)] == list(range(1, 103))                  # sol2
assert [k for g in range(18) for k in range(4 * g + 1, 4 * g + 5)] + [73, 74, 75] == list(range(1, 76))             # variant
assert [2 ** k % 10 for k in (73, 74, 75)] == [2, 4, 8] and [3 ** k % 10 for k in (101, 102)] == [3, 9]
print("OK: answer", ans, "variant", V % 10)
