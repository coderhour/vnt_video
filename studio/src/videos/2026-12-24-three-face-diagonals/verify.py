"""Bank c1-485: face diagonals sqrt 13, 40, 45 -> d^2 = 49 (choice B, index 1). Variant 17, 65, 80 -> 81."""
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


CHOICES, CI = [45, 49, 58, 98, 121], 1


def edges_sq(p, q, r):
    """a^2+b^2=p, a^2+c^2=q, b^2+c^2=r: the unique solution of the linear system"""
    s = F(p + q + r, 2)
    A, B, C = s - r, s - q, s - p
    assert A + B == p and A + C == q and B + C == r and min(A, B, C) > 0
    return A, B, C


p, q, r = 13, 40, 45
A, B, C = edges_sq(p, q, r)
d2 = A + B + C
assert d2 == 49 == CHOICES[CI]
# brute force over whole edges too
assert [e for e in product(range(1, 8), repeat=3) if (e[0]**2+e[1]**2, e[0]**2+e[2]**2, e[1]**2+e[2]**2) == (p, q, r)] == [(2, 3, 6)]
a, b, c = isqrt(int(A)), isqrt(int(B)), isqrt(int(C))
d2 = int(d2); d = isqrt(d2)
assert d * d == d2 == a*a + b*b + c*c
said("question", 3, p, q, r); said("question", 5, *CHOICES)
said("sol1-faces", 3, "a squared plus b squared", p); said("sol1-faces", 4, "a squared plus c squared", q, "b squared plus c squared", r)
said("sol1-add", 1, p, q, r, p + q + r); said("sol1-add", 3, "half", p + q + r); said("sol1-add", 5, d2)
before_reveal(w(d2), "intro", "asked", "sol1-faces", "sol1-inside"); before_reveal(w(d2), "asked")
assert all(w(d2) not in l.lower() for l in N["sol1-add"][:4])
# solution 2
assert r - q == b*b - a*a == 5 and [(x, p - x) for x in range(p + 1) if x - (p - x) == r - q] == [(b*b, a*a)] == [(9, 4)]
said("sol2", 2, r, q, r - q, "b squared minus a squared"); said("sol2", 3, p, p, r - q)
said("sol2", 4, b*b, a*a, b, a); said("sol2", 5, q, a*a, c*c, c); said("sol2", 6, a*a, b*b, c*c, d2, d)
# traps
assert max(p, q, r) == CHOICES[0] and d2 == r + a*a; said("traps", 1, r); said("traps", 2, r, a*a)
assert p + r == CHOICES[2] == d2 + b*b; said("traps", 3, p + r, p, r); said("traps", 4, b*b)
assert p + q + r == CHOICES[3] == 2 * d2; said("traps", 5, p + q + r)
assert CHOICES[4] > p + q + r; said("traps", 6, CHOICES[4], p + q + r)
# variant
P, Q, S = 17, 65, 80
E = edges_sq(P, Q, S); v = int(sum(E)); ed = [isqrt(int(x)) for x in E]
assert v == 81 and [x*x for x in ed] == list(E) and ed == [1, 4, 8]
said("variant", 1, P, Q, S); said("variant-answer", 1, P, Q, S, P + Q + S); said("variant-answer", 4, v)
said("variant-answer", 5, *ed, *[x*x for x in ed], v, isqrt(v)); assert isqrt(v)**2 == v
assert all(w(v) not in l.lower() for l in N["variant"] + N["variant-answer"][:3])

# pre-pause drawing (brief): from the shared corner T, edge vectors in px, y down. A labelled face diagonal used as a
# ruler must miss 49, both as drawn on screen and for a box with these drawn edge lengths.
va, vb, vc = (260, -190), (-420, 0), (0, 340)
sq = lambda v: v[0]**2 + v[1]**2
sub = lambda u, v: (u[0] - v[0], u[1] - v[1])
near = lambda x: min(CHOICES, key=lambda k: abs(k - x))
DD = sq(sub(sub(va, vb), vc))  # from T+b+c (front bottom left) to T+a (back top right)
flat = [lab * DD / f for lab, f in zip((p, q, r), (sq(sub(va, vb)), sq(sub(va, vc)), sq(sub(vb, vc))))]
e = [sq(va), sq(vb), sq(vc)]
solid = [lab * sum(e) / f for lab, f in zip((p, q, r), (e[0] + e[1], e[0] + e[2], e[1] + e[2]))]
print("ruler estimates of d^2:", [round(x) for x in flat + solid])
assert all(near(x) != d2 for x in flat + solid)
print("OK d^2 =", d2, "variant", v)
