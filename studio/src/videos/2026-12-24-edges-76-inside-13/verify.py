"""Bank c1-492: box diagonal 13, edges total 76 -> surface 192 (choice C, index 2). Variant 11, 68 -> 168."""
import json, os
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, gcd, isqrt

HERE = os.path.dirname(os.path.abspath(__file__))
N = {s["id"]: s["lines"] for s in json.load(open(HERE + "/narration.json"))["scenes"]}
ONES = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "_ _ twenty thirty forty fifty sixty seventy eighty ninety".split()


def w(n):
    """number -> spoken words"""
    if n < 0: return "negative " + w(-n)
    if n < 20: return ONES[n]
    if n < 100: return TENS[n // 10] + ("-" + ONES[n % 10] if n % 10 else "")
    if n < 1000: return ONES[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")


def said(scene, line, *parts):
    """narration scene, 1-based line, contains every (derived) part in this order"""
    t, i = N[scene][line - 1].lower(), 0
    for p in parts:
        p = w(p) if isinstance(p, int) else p.lower()
        j = t.find(p, i)
        assert j >= 0, (scene, line, p, t)
        i = j + len(p)


def before_reveal(word, *scenes):
    for s in scenes:
        for l in N[s]: assert word not in l.lower().replace(",", ""), (s, word, l)


CHOICES, CI = [96, 169, 192, 361, 384], 2


def boxes(d, total):
    s = total // 4
    assert s * 4 == total
    return [(a, b, s - a - b) for a in range(1, s) for b in range(a, s) if b <= s - a - b and a*a + b*b + (s - a - b)**2 == d*d]


def surf(a, b, c): return 2 * (a*b + a*c + b*c)


d, T = 13, 76
s = T // 4
ans = s*s - d*d
assert ans == 192 == CHOICES[CI]
bx = boxes(d, T)
assert bx == [(3, 4, 12)] and surf(*bx[0]) == ans
# the identity, also for a non-whole box with the same two clues: a+b=s-c, ab=((s-c)^2-(d^2-c^2))/2
for c in (F(21, 2), F(11), F(23, 2)):
    ab = ((s - c)**2 - (d*d - c*c)) / 2
    assert ab > 0 and (s - c)**2 >= 4 * ab and 2 * (ab + c * (s - c)) == ans  # a real box, same surface
a, b, c = bx[0]
said("question", 3, d); said("question", 4, T); said("question", 5, *CHOICES)
said("sol1-clues", 2, T, 4, s); said("sol1-clues", 4, d, d*d); said("sol1-square", 1, s); said("sol1-square", 2, s, s, s*s)
pieces = [x + y for x in "abc" for y in "abc"]
assert len(pieces) == 9 and sum(x[0] == x[1] for x in pieces) == 3
assert sorted("".join(sorted(x)) for x in pieces if x[0] != x[1]) == ["ab", "ab", "ac", "ac", "bc", "bc"]
said("sol1-square", 3, 9); said("sol1-square", 4, d*d); said("sol1-answer", 1, s*s, d*d); said("sol1-answer", 3, ans)
for sc in ("intro", "asked", "sol1-clues", "sol1-square"): before_reveal(w(ans), sc)
assert all(w(ans) not in l.lower() for l in N["sol1-answer"][:2])
# solution 2
assert max(e for e in range(1, 50) if e < d) == c == 12
said("sol2", 2, s, d*d); said("sol2", 3, c, c); said("sol2", 4, c, c*c, s - c, d*d - c*c); said("sol2", 5, a, b, a*a, b*b, d*d - c*c)
assert [(x, s - c - x) for x in range(1, 7) if x <= s - c - x and x*x + (s - c - x)**2 == d*d - c*c] == [(a, b)]
said("sol2", 6, a, b, a, c, b, c, a*b, a*c, b*c); half = a*b + a*c + b*c; said("sol2", 7, half, ans)
said("sol2", 8, "one box enough", "two clues fix the surface area")  # the identity above, checked on non-whole boxes too
# traps
assert [half, d*d, s*s, 2*ans] == [CHOICES[i] for i in (0, 1, 3, 4)] and half * 4 == 2 * ans
for i, k in enumerate((half, d*d, s*s, 2*ans)): said("traps", i + 1, k)
# variant
D, U = 11, 68
S = U // 4; v = S*S - D*D; vb = boxes(D, U)
assert v == 168 and vb == [(2, 6, 9)] and surf(*vb[0]) == v
said("variant", 1, D, U); said("variant-answer", 1, U, 4, S); said("variant-answer", 2, S, S*S, D, D*D)
said("variant-answer", 4, v); said("variant-answer", 5, *vb[0])
assert all(w(v) not in l.lower() for l in N["variant"] + N["variant-answer"][:3])
# pre-pause drawing (brief): edge vectors in px from the front top right corner, y down; the 13 used as a ruler must miss 192
va, vb, vc = (120, -90), (-600, 0), (0, 160)
L2 = lambda p: p[0]**2 + p[1]**2
px = [L2(v) ** .5 for v in (va, vb, vc)]
for DD in (L2((va[0] - vb[0] - vc[0], va[1] - vb[1] - vc[1])), sum(x * x for x in px)):
    e = surf(*px) * d*d / DD
    print("ruler estimate:", round(e)); assert min(CHOICES, key=lambda k: abs(k - e)) != ans
print("OK surface", ans, "variant", v)
