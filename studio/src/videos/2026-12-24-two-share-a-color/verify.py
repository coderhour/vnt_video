"""Checks 2026-12-24-two-share-a-color (amc_practice_amc8_counting_template:c1-990): brute force + every number the narration says."""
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

match = lambda g: max(g.values()) >= 2
bag = {"R": 4, "B": 3, "G": 2}
ans, n, tot = chance(bag, 3, match); G = groups(bag, 3)
choices = [F(2, 7), F(1, 2), F(5, 7), F(65, 81), F(6, 7)]
assert choices.index(ans) == 2 and len(set(choices)) == 5
says("question", *map(over, choices)); hidden(ans, "sol1-flip")
miss = sum(len(g) == 3 for g in G)
assert miss == 4 * 3 * 2 == 24 == tot - n and perm(9, 3) == 504 and tot == 504 // 6 == 84 and F(24, 84) == F(2, 7) == 1 - ans
says("sol1-total", w(504), "six orders", w(tot) + " groups"); says("sol1-flip", w(miss) + " groups", over(24, 84), "one minus " + over(2, 7))
# solution 2: matches by case
two = {c: sum(g[c] == 2 for g in G) for c in bag}; three = {c: sum(g[c] == 3 for g in G) for c in bag}
assert two == {"R": 30, "B": 18, "G": 7} and three == {"R": 4, "B": 1, "G": 0} and n == 30 + 18 + 7 + 5 == 60
pairs = {c: comb(k, 2) for c, k in bag.items()}; rest = {c: sum(bag.values()) - k for c, k in bag.items()}
assert pairs == {"R": 6, "B": 3, "G": 1} and rest == {"R": 5, "B": 6, "G": 7} and all(pairs[c] * rest[c] == two[c] for c in bag)
says("sol2", "six times five is thirty", "five marbles that aren't red", "times six that aren't blue, is eighteen", "times seven that aren't green, is seven", "that's five", "thirty plus eighteen plus seven plus five is sixty", over(60, 84))
# traps
back = F(sum(len(set(t)) < 3 for t in product("RRRRBBBGG", repeat=3)), 9 ** 3)
assert choices[0] == 1 - ans and back == choices[3] and 1 - back == F(16, 81) and choices[4] == 1 - F(bag["R"] * bag["B"], tot) and bag["R"] * bag["B"] == 12
says("traps", "choice d, " + over(back), over(16, 81), "only twelve misses", "there are twenty-four", "sixty groups match", "only twenty-four don't")
# variant
v, vn, vt = chance({"R": 3, "B": 3, "G": 2}, 3, match)
assert v == F(19, 28) and vt == 8 * 7 * 6 // 6 == 56 and vt - vn == 3 * 3 * 2 == 18 and vn == 38
says("variant", "three red, three blue and two green", "at random without replacement"); says("variant-answer", w(vt) + " groups", "is eighteen groups", "leaves thirty-eight", over(vn, vt)); hidden(v, "variant-answer")
print("OK", ans, v)
