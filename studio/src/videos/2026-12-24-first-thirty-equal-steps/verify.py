"""arithmetic c1-848: sums 100, 400 -> 900 (index 3); variant 50, 175 -> 375"""
import json, os
D = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
L = {s["id"]: [l.lower() for l in s["lines"]] for s in D["scenes"]}
_1 = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
_10 = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 0: return "negative " + w(-n)
    if n < 20: return _1[n]
    if n < 100: return _10[n // 10] + ("-" + _1[n % 10] if n % 10 else "")
    if n % 1000 >= 100 and n > 1000: return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 100) + " hundred" + (" " + w(n % 100) if n % 100 else "")
def said(scene, line, *vals):
    """The derived values are spoken, in this order, in that line (1-based)."""
    t, at = L[scene][line - 1], 0
    for v in vals:
        v = w(v) if isinstance(v, int) else v
        k = t.find(v, at); assert k >= 0, (scene, line, v, t); at = k + len(v)


from fractions import Fraction as Q
CH = [600, 700, 800, 900, 1200]
def solve(n, s1, s2):
    """All equal-step lists: s1 = n a + T1 d, s2 = 2n a + T2 d (unique solution)."""
    t1, t2 = sum(range(n)), sum(range(2 * n)); det = n * t2 - 2 * n * t1; assert det
    a, d = Q(s1 * t2 - s2 * t1, det), Q(n * s2 - 2 * n * s1, det)
    lst = [a + d * k for k in range(3 * n)]; assert sum(lst[:n]) == s1 and sum(lst[:2 * n]) == s2 and d > 0
    return lst, d
x, d = solve(10, 100, 400); ans = int(sum(x)); assert ans == 900 == CH[3]
b = [int(sum(x[i:i + 10])) for i in (0, 10, 20)]; assert b == [100, 300, 500]
said("question", 5, *(["six hundred", "seven hundred", "eight hundred", "nine hundred", "twelve hundred"]))
said("sol1-blocks", 3, 400, 100, b[1]); said("sol1-third", 1, b[1] - b[0]); said("sol1-third", 2, 300, 200, b[2]); said("sol1-third", 3, *b); said("sol1-third", 4, ans)
assert all(x[i + 10] - x[i] == 10 * d == 20 for i in range(20)) and d == 2
said("sol2", 1, 200); said("sol2", 2, 10, 20, 20, 10, 2)
assert sum(range(10)) == 45 and 45 * d == 90 and 100 - 90 == 10 * x[0] and x[0] == 1
said("sol2", 4, 0, 9, 45, 45, 2, 90); said("sol2", 5, 100, 90, 10, 10, 1)
assert x[:4] == [1, 3, 5, 7] and x[29] == 59 == 1 + 29 * 2; said("sol2", 6, 1, 3, 5, 7, 29, 59)
assert all(x[i] + x[29 - i] == 60 for i in range(15)) and 15 * 60 == 900; said("sol2", 7, 60, 60); said("sol2", 8, 30, 15, 15, 60, 900)
# traps
assert 400 // 20 == 20 and 20 * 30 == 600 == CH[0] and min(x[20:]) > 20; said("traps", 1, 600, 20, 20, 30, 20); said("traps", 2, 10, 20)
assert 400 + 300 == 700 == CH[1] and b[2] > b[1]
assert 2 * 400 == 800 == CH[2] and 800 - 400 == 400 != b[2]
assert 3 * 400 == 1200 == CH[4]
for i, v in ((1, 600), (3, 700), (4, 800)): said("traps", i, v)
said("traps", 5, "twelve hundred", 400, 400, 2)
# variant
y, e = solve(5, 50, 175); c = [int(sum(y[i:i + 5])) for i in (0, 5, 10)]
assert sum(y) == 375 and c == [50, 125, 200] and e == 3
said("variant-answer", 1, 50); said("variant-answer", 2, 175, 50, 125); said("variant-answer", 3, 75, 75, 200); said("variant-answer", 4, 175, 200); said("variant-answer", 5, 375)
print("OK 900 / 375")
