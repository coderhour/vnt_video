"""Checks 2026-12-24-two-marbles-switch-jars (amc_practice_amc8_counting_template:c1-995): brute force + every number the narration says."""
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

def run(j1, j2):  # every (pair moved, marble drawn) outcome, equally likely
    out = [(m.count("R"), i < len(j2), (j2 + "".join(m))[i]) for m in combinations(j1, 2) for i in range(len(j2) + 2)]
    return F(sum(o[2] == "R" for o in out), len(out)), out
ans, out = run("RRRBB", "RRBBB")
choices = [F(2, 5), F(3, 7), F(16, 35), F(1, 2), F(4, 7)]
assert choices.index(ans) == 2 and len(set(choices)) == 5
says("question", *map(over, choices)); hidden(ans, "sol1-draw")
moves = Counter(m.count("R") for m in combinations("RRRBB", 2))
assert moves == {2: 3, 1: 6, 0: 1} and 5 * 4 // 2 == 10
says("sol1-moves", "five choices times four choices is twenty", "ten pairs", "that's three pairs", "is six pairs", "three plus six plus one is ten")
reds = {k: 2 + k for k in moves}; parts = [moves[k] * reds[k] for k in (2, 1, 0)]
assert parts == [12, 18, 2] and sum(parts) == 32 == sum(o[2] == "R" for o in out) and len(out) == 70 and F(32, 70) == ans
says("sol1-draw", "four reds out of seven", "three reds out of seven", "is seventy", "three times four, plus six times three, plus one times two", "twelve plus eighteen plus two", "thirty-two out of seventy")
# solution 2: split by where the drawn marble started
own = [o for o in out if o[1]]; came = [o for o in out if not o[1]]
pr = lambda L: F(sum(o[2] == "R" for o in L), len(L))
assert F(len(own), len(out)) == F(5, 7) and pr(own) == F(2, 5) and pr(came) == F(3, 5)
assert F(5, 7) * F(2, 5) == F(10, 35) and F(2, 7) * F(3, 5) == F(6, 35) and F(10 + 6, 35) == ans
says("sol2", f"{over(5, 7)} times {over(2, 5)} is {over(10, 35)}", f"{over(2, 7)} times {over(3, 5)} is {over(6, 35)}", "ten plus six")
# traps
assert F(reds[2], 7) == choices[4] and F(reds[1], 7) == choices[1] and F(2, 5) == choices[0] and F(3 + 2, 10) == choices[3]
assert moves[1] == max(moves.values()) == 6
says("traps", "choice e, four over seven", "choice b, three over seven", "six of the ten pairs", "choice a, two over five", "five reds out of ten", "three marbles stay")
# variant
v, vo = run("RRRRB", "RBBB"); a, b = F(4, 6) * F(1, 4), F(2, 6) * F(4, 5)
assert pr([o for o in vo if o[1]]) == F(1, 4) and pr([o for o in vo if not o[1]]) == F(4, 5)
assert a == F(1, 6) == F(5, 30) and b == F(8, 30) and a + b == v == F(13, 30)
says("variant", "four red marbles and one blue", "one red marble and three blue")
says("variant-answer", f"{over(4, 6)} times {over(1, 4)} is {over(1, 6)}, or {over(5, 30)}", f"{over(2, 6)} times {over(4, 5)} is {over(8, 30)}"); hidden(v, "variant-answer")
print("OK", ans, v)
