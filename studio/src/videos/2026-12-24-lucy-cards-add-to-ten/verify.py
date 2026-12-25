"""counting c1-875: 2 cards each 1-10, two sum to 10 -> 12 (index 2); variant 3 cards each 1-8, sum 8 -> 14"""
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


from itertools import product
CH = [10, 11, 12, 13, 20]
def biggest_safe(top, copies, total, same_ok=False, drop=()):
    """Every hand as counts per number; returns the biggest size with no two cards summing to total, and those hands."""
    N = [n for n in range(1, top + 1) if n not in drop]; best, hands = -1, []
    for h in product(range(copies + 1), repeat=len(N)):
        c = dict(zip(N, h))
        if any(k and total - n > n and c.get(total - n) for n, k in c.items()): continue
        if not same_ok and total % 2 == 0 and c.get(total // 2, 0) > 1: continue
        if sum(h) > best: best, hands = sum(h), []
        if sum(h) == best: hands.append(c)
    return best, hands
best, hands = biggest_safe(10, 2, 10); assert best == 11 and best + 1 == 12 == CH[2]   # subsets of safe hands are safe, so 12 and up always work
assert {1: 0, 2: 0, 3: 0, 4: 0, 5: 1, 6: 2, 7: 2, 8: 2, 9: 2, 10: 2} in hands
pairs = [(a, 10 - a) for a in range(1, 5)]
said("question", 2, 20, 2, 1, 10); said("question", 5, *CH); said("sol1-pairs", 2, *[n for p in pairs for n in p])
said("sol1-pairs", 6, len(pairs), 2, 2 * len(pairs)); said("sol1-special", 2, 5, 5, 10, 2 * len(pairs) + 1); said("sol1-special", 4, best, 10); said("sol1-special", 7, best + 1)
assert all(sum(h[n] for n in p) == 2 for h in hands for p in pairs) and all(h[5] == 1 and h[10] == 2 for h in hands)
assert 20 - best == 9 == 2 * 4 + 1; said("sol2", 2, 4, 2); said("sol2", 3, 4, 8); said("sol2", 4, 9); said("sol2", 5, 20, 9, 11, 12)
# traps
assert biggest_safe(10, 2, 10, drop=(10,))[0] == 9 and 9 + 1 == CH[0]; said("traps", 1, 10, 9)
assert best == CH[1]; said("traps", 2, 11, 11)
assert biggest_safe(10, 2, 10, same_ok=True)[0] + 1 == 13 == CH[3]; said("traps", 3, 13, 5, 5, 10)
assert 2 * 10 == CH[4]; said("traps", 4, 20)
# variant
vb, vh = biggest_safe(8, 3, 8); assert vb == 13 and 3 * 8 == 24
said("variant", 1, 24, 3, 1, 8); said("variant-answer", 1, 1, 7, 2, 6, 3, 5); said("variant-answer", 2, 3, 3, 9); said("variant-answer", 3, 4, 4, 8, 4, 10); said("variant-answer", 4, 3, 13); said("variant-answer", 6, vb + 1)
assert all(h[4] == 1 and h[8] == 3 for h in vh)
print("OK 12 / 14")
