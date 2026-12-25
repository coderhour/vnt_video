"""Verify 2026-12-24-kim-takes-ten-blue (amc_practice_amc8_mock_test_template:c2-033)."""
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

choices = [10, 15, 20, 25, 30]
correct_index = 1

def solve(before, after, out, top=3000):
    """All bags (red, blue, green) at first that fit the story."""
    res = []
    for T in range(1, top):
        red = before * T
        if red.denominator > 1 or red != after * (T - out): continue
        rest = T - out - red
        if rest >= 0 and rest % 2 == 0: res.append((int(red), int(rest / 2) + out, int(rest / 2)))
    return res
S = solve(F(1, 3), F(2, 5), 10); assert S == [(20, 25, 15)]
red, blue, green = S[0]; T = sum(S[0]); assert green == choices[correct_index]
said("question", 6, *choices); assert blue > 10
# solution 1
assert F(1, 3) == F(2, 6); part = F(10, 6 - 5); assert part == 10
assert T == 6 * part and T - 10 == 5 * part and red == 2 * part
said("sol1", 4, 6, 2); said("sol1", 5, 5, 2)
said("sol1-answer", 1, 6, 5, 10); said("sol1-answer", 2, part, 2, red); said("sol1-answer", 3, 3, 3 * part); said("sol1-answer", 5, green)
assert 3 * part == 2 * green
said("sol1-answer", 6, red, blue, green, T, T // 3); said("sol1-answer", 7, red, blue - 10, green, red, T - 10); assert F(red, T - 10) == F(2, 5)
# solution 2: T/3 = 2/5 (T-10), times 15: 5T = 6T - 60
assert all((F(t, 3) == F(2, 5) * (t - 10)) == (5 * t == 6 * t - 60) == (t == 60) for t in range(1, 500))
said("sol2", 4, 15, 5, 6, 60); said("sol2", 5, T, T - 10, red); said("sol2", 6, 30, green)
# traps
assert choices[0] == part == 10 and choices[2] == red and choices[3] == blue and choices[4] == (blue - 10) + green
for ln, c in ((1, 10), (3, 25), (4, 30)): said("traps", ln, c)
said("traps", 2, red)
# the reds' fraction really goes up (hook)
assert F(2, 5) > F(1, 3)
# variant
V = solve(F(1, 4), F(2, 7), 4); assert V == [(8, 14, 10)]
assert F(1, 4) == F(2, 8) and 5 * 4 == 20 == 2 * V[0][2]
said("variant", 2, 4); said("variant-answer", 1, 2, 8, 2, 7); said("variant-answer", 2, 1, 4, 4)
assert sum(V[0]) == 8 * 4 and sum(V[0]) - 4 == 7 * 4 and V[0][0] == 2 * 4
said("variant-answer", 3, 5, 20); said("variant-answer", 4, V[0][2])
print("OK: answer", green, "variant", V[0][2])
