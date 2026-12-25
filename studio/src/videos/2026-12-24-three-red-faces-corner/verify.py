"""Bank c2-620: 3 random red cube faces meet at one corner: 2/5 (choice C, index 2). Variant, 3 random edges: 2/55."""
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


CHOICES, CI = [F(1, 5), F(1, 4), F(2, 5), F(1, 2), F(3, 5)], 2
FACES = [(ax, v) for ax in range(3) for v in (0, 1)]
CORNERS = list(product((0, 1), repeat=3))
at = lambda f, c: c[f[0]] == f[1]
opp = lambda f, g: f[0] == g[0] and f != g
allp = list(combinations(FACES, 3))
good = [t for t in allp if any(all(at(f, c) for f in t) for c in CORNERS)]
ans = F(len(good), len(allp))
assert ans == F(2, 5) == CHOICES[CI] and (len(good), len(allp)) == (8, 20)
said("question", 5, "one fifth", "one fourth", "two fifths", "one half", "three fifths")
said("sol1-total", 2, 6, 5, 4, 6*5*4); orders = len(list(permutations(range(3)))); assert orders == 6
said("sol1-total", 3, orders, "three times two times one"); said("sol1-total", 4, 120, orders, len(allp))
# one choice per corner, all different
byc = [frozenset(f for f in FACES if at(f, c)) for c in CORNERS]
assert all(len(x) == 3 for x in byc) and len(set(byc)) == 8 == len(good)
assert [sum(c[2] == z for c in CORNERS) for z in (1, 0)] == [4, 4]
said("sol1-corners", 1, "exactly three faces"); said("sol1-corners", 3, 4, 4, 8); said("sol1-corners", 4, 8, 20, gcd(8, 20)); said("sol1-corners", 5, "two fifths")
for sc in ("intro", "asked", "sol1-total"): before_reveal("two fifths", sc)
assert all("two fifths" not in l.lower() for l in N["sol1-corners"][:4])
bad = [t for t in allp if t not in good]
assert all(sum(opp(f, g) for f, g in combinations(t, 2)) == 1 for t in bad) and len(bad) == 12
assert all(not any(opp(f, g) for f, g in combinations(t, 2)) for t in good)
said("sol1-check", 1, len(bad)); said("sol1-check", 2, 3, 4, "three times four", 12); said("sol1-check", 3, 8, 12, 20)
# solution 2 in order: top (2,1), then front (1,0)
top, front = (2, 1), (1, 0)
left5 = [f for f in FACES if f != top]; ok5 = [f for f in left5 if not opp(f, top)]
left4 = [f for f in left5 if f != front]; ok4 = [f for f in left4 if not opp(f, top) and not opp(f, front)]
assert (len(ok5), len(left5), len(ok4), len(left4)) == (4, 5, 2, 4) and all(f[0] == 0 for f in ok4)
assert set(left4) - set(ok4) == {(2, 0), (1, 1)}  # bottom and back
assert all(tuple(sorted((top, front, f))) in {tuple(sorted(g)) for g in good} for f in ok4)
said("sol2", 3, 5, 4, 5); said("sol2", 4, 4, 2, 4); said("sol2", 6, "two out of four is one half", "four fifths times one half is two fifths"); assert F(len(ok4), len(left4)) == F(1, 2) and F(4, 5) * F(1, 2) == ans
# traps
assert F(len(bad), 20) == CHOICES[4] == F(12, 20) and F(4, 20) == CHOICES[0] and F(5, 20) == CHOICES[1] and len(good) != len(bad)
said("traps", 1, "one half"); said("traps", 2, 8, 12); said("traps", 3, "three fifths", 12, 20); said("traps", 4, "one fifth", 4, 4, 20); said("traps", 5, "one fourth", 5, 20, 8)
# variant
EDGES = [(p, q) for p, q in combinations(CORNERS, 2) if sum(x != y for x, y in zip(p, q)) == 1]
assert len(EDGES) == 12 and all(sum(c in e for e in EDGES) == 3 for c in CORNERS)
tr = list(combinations(EDGES, 3)); g = [t for t in tr if any(all(c in e for e in t) for c in CORNERS)]
assert (len(g), len(tr)) == (8, 220) and F(len(g), len(tr)) == F(2, 55) and gcd(8, 220) == 4
said("variant", 1, 3, 12); said("variant-answer", 1, 12, 11, 10, 1320); said("variant-answer", 2, 6, 220); said("variant-answer", 3, 3, 8)
said("variant-answer", 4, 8, 220, 4); said("variant-answer", 5, 2, 55); assert all("fifty-five" not in l.lower() for l in N["variant"] + N["variant-answer"][:4])
print("OK", ans, "variant", F(len(g), len(tr)))
