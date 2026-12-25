"""Checks 2026-12-24-more-red-than-blue (amc_practice_amc8_counting_template:c1-999): brute force + every number the narration says."""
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

red = lambda g: g["R"] > g["B"]
bag = {"R": 4, "B": 5}
ans, n, tot = chance(bag, 4, red); G = groups(bag, 4)
choices = [F(1, 126), F(5, 42), F(1, 6), F(10, 21), F(1, 2)]
assert choices.index(ans) == 2 and len(set(choices)) == 5
says("question", *map(over, choices)); hidden(ans, "sol1-cases")
by = Counter(g["R"] for g in G)  # groups by number of reds
assert by[4] == 1 and by[3] == comb(4, 3) * 5 == 20 and by[2] == 60 and n == 21 and tot == 126 and perm(9, 4) == 3024 == 126 * 24
says("sol1-total", w(perm(9, 4)), w(perm(4, 4)) + " orders", w(tot) + " groups")
assert sorted(r for r in by if r > 4 - r) == [3, 4]  # the two cases
says("sol1-cases", "four reds, or three reds and one blue", "that's one group", "four times five is " + w(by[3]), "makes " + w(n), over(n, tot))
# solution 2: draw by draw
rrrr = F(4, 9) * F(3, 8) * F(2, 7) * F(1, 6); brrr = F(5, 9) * F(4, 8) * F(3, 7) * F(2, 6)
for spot in range(4):  # the blue has the same chance in each spot
    r, b, p = 4, 5, F(1)
    for i in range(4):
        if i == spot: p *= F(b, r + b); b -= 1
        else: p *= F(r, r + b); r -= 1
    assert p == brrr
assert 5 * 4 * 3 * 2 == 120 and F(120, 3024) == brrr
assert rrrr == F(24, 3024) == F(1, 126) and brrr == F(5, 126) and rrrr + 4 * brrr == ans
says("sol2", over(4, 9), over(3, 8), over(2, 7), over(1, 6), over(24, 3024), over(1, 126), over(5, 9), over(4, 8), over(3, 7), over(2, 6), over(120, 3024) + ", or " + over(5, 126), "four times five is twenty", over(21, 126))
# traps
assert F(by[4], tot) == choices[0] and F(by[2], tot) == choices[3] == F(60, 126) and choices[1] == F(15, 126) and 15 < by[3]
assert 4 * 3 // 2 == comb(4, 2) == 6 and 5 * 4 // 2 == comb(5, 2) == 10
says("traps", over(1, 126), over(60, 126), "four times three is twelve", "six red pairs", "ten blue pairs", "six times ten is sixty", "only twenty-one of", "only fifteen groups", "already gives twenty")
# variant
v, vn, vt = chance({"R": 3, "B": 5}, 3, red); vb = Counter(g["R"] for g in groups({"R": 3, "B": 5}, 3))
assert v == F(2, 7) and vb[3] == 1 and vb[2] == 3 * 5 == 15 and vn == 16 and vt == 8 * 7 * 6 // 6 == 56
says("variant", "three red and five blue"); says("variant-answer", w(vt) + " groups", "is fifteen", "is sixteen", over(vn, vt)); hidden(v, "variant-answer")
print("OK", ans, v)
