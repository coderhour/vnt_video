"""arithmetic c1-826: PB = 3 PA, A=6, B=30 -> P = 12, -6, sum 6 (index 1); variant 12, 42, ratio 4 -> 18, 2, sum 20"""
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
CH = [-6, 6, 12, 18, 24]
def pts(a, b, r):
    """|b-p| = r|a-p| exactly: b-p = +-r(a-p) covers every real p."""
    s = {Q(r * a - b, r - 1), Q(r * a + b, r + 1)}
    assert all(abs(b - p) == r * abs(a - p) for p in s)
    grid = {Q(k, 12) for k in range(-200 * 12, 200 * 12) if abs(b - Q(k, 12)) == r * abs(a - Q(k, 12))}
    assert grid == s and not any(p >= b for p in s)
    return sorted(int(p) for p in s)
p = pts(6, 30, 3); assert p == [-6, 12] and sum(p) == 6 == CH[1]
said("question", 5, *CH); said("sol1-between", 2, 30, 6, 24); said("sol1-between", 5, 24, 1 + 3, 24 // 4, 6, p[1])
said("sol1-between", 6, p[1], p[1] - 6, 30 - p[1]); assert 18 == 3 * 6
said("sol1-outside", 2, 3, 3 - 1, 24 // 2); said("sol1-outside", 3, 12, 6, 12, p[0]); said("sol1-outside", 4, 6 - p[0], 30 - p[0]); assert 36 == 3 * 12
said("sol1-outside", 6, 0, 24); said("sol1-outside", 7, 12, -6, 12, -6); said("sol1-outside", 8, 6)
assert all(q - 30 < q - 6 < 3 * (q - 6) for q in range(31, 500))   # right of B
for q in range(-50, 50):   # solution 2 rewrites
    assert 3 * (q - 6) == 3 * q - 18 and 3 * (6 - q) == 18 - 3 * q
    assert (3 * q - 18 == 30 - q) == (4 * q == 48) == (q == 12) and (18 - 3 * q == 30 - q) == (18 == 30 + 2 * q) == (2 * q == -12) == (q == -6)
said("sol2", 2, 3, 18, 30); said("sol2", 3, 18, 4, 48, 12); said("sol2", 4, 6, 3, 18, 3); said("sol2", 5, 30, 3, 18, 30, 2); said("sol2", 6, 2, -12, -6)
assert p[0] == CH[0] and p[1] == CH[2] and (6 + 30) // 2 == 18 == CH[3] and 30 - 6 == 24 == CH[4]
for i, v in ((1, -6), (2, 12), (3, 18), (4, 24)): said("traps", i, v)
v = pts(12, 42, 4); assert v == [2, 18] and sum(v) == 20
said("variant-answer", 1, 42 - 12, 4, 5, 30 // 5); said("variant-answer", 2, 12, 6, 18); said("variant-answer", 3, 4, 3, 30, 10); said("variant-answer", 4, 12, 10, 2); said("variant-answer", 5, 18, 2); said("variant-answer", 6, 20)
print("OK 6 / 20")
