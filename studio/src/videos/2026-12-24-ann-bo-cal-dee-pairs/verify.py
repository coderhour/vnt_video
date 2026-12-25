"""Checks 2026-12-24-ann-bo-cal-dee-pairs (amc_practice_amc8_counting_template:c1-351): brute force + every number the narration says."""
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

def splits(p):
    if not p: yield frozenset(); return
    a = p[0]
    for b in p[1:]:
        for r in splits([x for x in p[1:] if x != b]): yield r | {frozenset(a + b)}
def chance(n):
    S = list(splits(list("ABCDEFGHIJ"[:n]))); good = [s for s in S if frozenset("AB") in s and frozenset("CD") in s]
    return F(len(good), len(S)), len(good), len(S), S
ans, good, tot, S = chance(8)
choices = [F(1, 49), F(1, 42), F(1, 35), F(2, 35), F(1, 7)]
assert choices.index(ans) == 2 and len(set(choices)) == 5
says("question", *map(over, choices)); hidden(ans, "sol1-cal")
# solution 1: chances step by step, measured on the full list
ab = [s for s in S if frozenset("AB") in s]
p1, p2 = F(len(ab), tot), F(good, len(ab))
assert (p1, p2) == (F(1, 7), F(1, 5)) and p1 * p2 == ans
for x in "BCDEFGH": assert sum(frozenset("A" + x) in s for s in S) * 7 == tot  # each partner equally likely
says("sol1-ann", "seven other friends", over(p1)); says("sol1-cal", "six friends are left", "other five", over(p2), f"{over(p1)} times {over(p2)}")
# solution 2
assert tot == 7 * 5 * 3 == 105 and good == 3
says("sol2-all", f"seven times five times three is {w(tot)} ways to split the group, all equally likely"); says("sol2-good", "that's three ways", f"{over(good, tot)} is {over(ans)}")
# traps
assert p1 == choices[4] and p1 * p1 == choices[0] and p1 * F(1, 6) == choices[1] and 2 * ans == choices[3]
says("traps", "choice e, " + over(p1), "choice a, " + over(p1 * p1), "choice b, " + over(p1 / 6), "choice d, " + over(2 * ans))
# variant: ten friends
v, vg, vt, _ = chance(10)
assert v == F(1, 9) * F(1, 7) == F(1, 63) and vt == 945 and vg == 15
says("variant", "ten friends", "five pairs"); says("variant-answer", over(1, 9), "eight friends are left", over(1, 7)); hidden(v, "variant-answer")
print("OK", ans, v)
