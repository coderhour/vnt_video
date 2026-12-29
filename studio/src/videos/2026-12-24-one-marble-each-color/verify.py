"""Checks 2026-12-24-one-marble-each-color (amc_practice_amc8_counting_template:c1-977): brute force + every number the narration says."""
import json, os
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import comb, perm
from collections import Counter

U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
TENS = "x x twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):  # number -> spoken words
    if n < 20: return U[n]
    if n < 100: return TENS[n // 10] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def over(a, b=None):
    if b is None: a, b = a.numerator, a.denominator
    return f"{w(a)} over {w(b)}"
D = {s["id"]: " ".join(s["lines"]).lower() for s in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))["scenes"]}
ORDER = list(D)
def says(scene, *phrases):  # each computed phrase is really spoken in that scene
    for p in phrases: assert p.lower() in D[scene], (scene, p)
def hidden(value, reveal):  # the reduced answer is not spoken before its reveal, apart from the choice list
    start = ORDER.index("variant") if reveal == "variant-answer" else 0
    for sid in ORDER[start:ORDER.index(reveal)]:
        if sid != "question": assert over(value) not in D[sid], (sid, value)
    assert D[reveal].count(over(value)) == 1

def groups(bag, k):  # bag = {"R": 4, ...}; every group of k different marbles, as colour counts
    m = [c for c, n in bag.items() for _ in range(n)]
    return [Counter(m[i] for i in g) for g in combinations(range(len(m)), k)]
def chance(bag, k, good):
    g = groups(bag, k); n = sum(map(good, g)); return F(n, len(g)), n, len(g)

allc = lambda g: len(g) == 3
bag = {"R": 3, "B": 4, "G": 5}
ans, n, tot = chance(bag, 3, allc); G = groups(bag, 3)
choices = [F(1, 22), F(1, 11), F(5, 24), F(3, 11), F(1, 3)]
assert choices.index(ans) == 3 and len(set(choices)) == 5
says("question", *map(over, choices)); hidden(ans, "sol1-good")
assert n == 3 * 4 * 5 == 60 and perm(12, 3) == 1320 and tot == 1320 // 6 == 220 and F(60, 220) == ans
says("sol1-total", w(1320), "six orders", w(tot) + " groups"); says("sol1-good", "three times four times five is sixty", over(n, tot))
# solution 2: every colour order has the same chance
ps = []
for o in permutations("RBG"):
    left, p = dict(bag), F(1)
    for c in o: p *= F(left[c], sum(left.values())); left[c] -= 1
    ps.append(p)
assert len(ps) == 6 and set(ps) == {F(1, 22)} and F(60, 1320) == F(1, 22) and sum(ps) == F(6, 22) == ans
assert F(5, 12) * F(4, 11) * F(3, 10) == F(1, 22)
says("sol2", over(3, 12), over(4, 11), over(5, 10), over(60, 1320), over(1, 22), over(5, 12), over(3, 10), over(6, 22))
# traps
m = "RRRBBBBGGGGG"
back = F(sum(len(set(t)) == 3 for t in product(m, repeat=3)), 12 ** 3)
k = Counter(len(g) for g in G)
assert back == choices[2] and k == {1: 15, 2: 145, 3: 60} and choices[1] == F(20, tot) and 4 * 5 == 20 and F(1, 3) == choices[4]
one = {c: sum(g[c] == 3 for g in G) for c in bag}
assert one == {"R": 1, "B": 4, "G": 10}
assert all(sum(r in g and {m[i] for i in g} == set("RBG") for g in combinations(range(12), 3)) == 20 for r in range(3))  # groups with one chosen red
says("traps", over(1, 22), "choice c, " + over(back), f"just one group is all red, {w(one['B'])} are all blue and {w(one['G'])} are all green", w(k[1]) + " have one color", w(k[3]) + " have three colors", w(k[2]) + " have two", "only twenty groups")
# variant
v, vn, vt = chance({"R": 2, "B": 3, "G": 5}, 3, allc)
assert v == F(1, 4) and vn == 2 * 3 * 5 == 30 and vt == 10 * 9 * 8 // 6 == 120
says("variant", "two red, three blue and five green", "at random without replacement"); says("variant-answer", w(vt) + " groups", w(vn) + " groups", over(vn, vt)); hidden(v, "variant-answer")
# on-screen extras: the bags as drawn, the "where from" of 5/24, 4, 10 and 145
import re
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "Composition.tsx")).read()
for name, want in (("COL12", {"r": 3, "b": 4, "g": 5}), ("COL10", {"r": 2, "b": 3, "g": 5})):
    assert Counter(re.findall(r"'([rbg])'", re.search(rf"const {name}: MC\[\] = \[(.*?)\]", src).group(1))) == want, name
assert back == F(6 * 3 * 4 * 5, 12 * 12 * 12) and comb(4, 3) == 4 and 5 * 4 * 3 // 6 == 10 and 220 - 15 - 60 == 145 and 20 * 3 == 60
print("OK", ans, v)
