"""Verify 2026-12-24-exactly-two-dice-match (amc_practice_amc8_counting_template:c1-940). Brute force; every spoken number is computed, then looked up in its line."""
import json, re
from pathlib import Path
from fractions import Fraction as F
from itertools import product, permutations

U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "twenty thirty forty fifty sixty seventy eighty ninety".split()
def w(n):
    if n < 20: return U[n]
    if n < 100: return T[n // 10 - 2] + ("-" + U[n % 10] if n % 10 else "")
    if n < 1000: return U[n // 100] + " hundred" + (" " + w(n % 100) if n % 100 else "")
    return w(n // 1000) + " thousand" + (" " + w(n % 1000) if n % 1000 else "")
def fr(f): return f"{w(f.numerator)} over {w(f.denominator)}"
def lst(xs, last="and"):
    xs = [w(x) for x in xs]
    return ", ".join(xs[:-1]) + f" {last} " + xs[-1]
SC = {s["id"]: s["lines"] for s in json.loads(Path(__file__).with_name("narration.json").read_text())["scenes"]}
def say(scene, i, *parts):
    """Every part (built from COMPUTED numbers) must be spoken in line i (1-based) of the scene."""
    line = SC[scene][i - 1].lower()
    for p in parts:
        assert re.search(r"(?<![\w-])" + re.escape(p.lower()) + r"(?![\w-])", line), (scene, i, p, line)
D = range(1, 7)

CH = [F(5, 36), F(5, 18), F(5, 12), F(4, 9), F(5, 9)]; IDX = 2
R = list(product(D, repeat=3)); N = len(R)
kind = lambda k: [r for r in R if len(set(r)) == k]
pair, trip, diff = kind(2), kind(1), kind(3)
ANS = F(len(pair), N); assert ANS == CH[IDX]
say("question", 4, *[fr(c) for c in CH])
assert (4, 4, 1) in pair and (4, 4, 4) in trip
# solution 1: (which die is different, pair number, different number) hits every good roll exactly once
built = []
for i in range(3):
    for p in D:
        for q in D:
            if q != p: r = [p] * 3; r[i] = q; built.append(tuple(r))
assert sorted(built) == sorted(pair) and len(set(built)) == len(built)
say("sol1-all", 2, "six times six times six is " + w(N))
a, b, c = 3, len(D), len(D) - 1
say("sol1-build", 1, w(a) + " ways"); say("sol1-build", 2, w(b) + " ways"); say("sol1-build", 3, w(c) + " ways")
say("sol1-build", 4, f"{w(a)} times {w(b)} times {w(c)} is {w(len(pair))}"); assert a * b * c == len(pair)
say("sol1-answer", 1, f"{w(len(pair))} out of {w(N)}", "by eighteen"); assert (len(pair) / 18, N / 18) == (ANS.numerator, ANS.denominator)
say("sol1-answer", 2, fr(ANS), "choice " + "ABCDE"[IDX])
# solution 2
assert len(pair) + len(trip) + len(diff) == N
say("sol2", 2, "so " + w(len(trip))); say("sol2", 3, "six choices", "five left", "four left")
say("sol2", 4, f"six times five times four is {w(len(diff))}"); assert 6 * 5 * 4 == len(diff)
o = len(trip) + len(diff); say("sol2", 5, f"{w(len(trip))} plus {w(len(diff))} is {w(o)}")
say("sol2", 6, f"{w(N)} minus {w(o)} is {w(N - o)}"); assert N - o == len(pair)
# traps
assert F(b * c, N) == CH[0]; say("traps", 1, fr(CH[0]), w(b * c) + " rolls", f"{w(b)} times {w(c)}")
assert F(2 * b * c, N) == CH[1]; say("traps", 3, fr(CH[1]), w(2 * b * c) + " rolls", "two spots")
perms = sorted(set(permutations((1, 4, 4)))); assert len(perms) == 3
say("traps", 4, "there are three", *[", ".join(map(w, p)) for p in perms])
al = [r for r in R if len(set(r)) <= 2]; assert F(len(al), N) == CH[3] and len(al) - len(pair) == len(trip)
say("traps", 5, fr(CH[3]), w(len(al)) + " rolls"); say("traps", 6, w(len(trip)) + " rolls")
assert F(len(diff), N) == CH[4]; say("traps", 7, fr(CH[4]), w(len(diff)) + " rolls")
# variant: four dice, exactly three the same (3 + 1)
R4 = list(product(D, repeat=4)); g = [r for r in R4 if max(r.count(x) for x in r) == 3]
VAR = F(len(g), len(R4)); assert VAR not in CH and 4 * 6 * 5 == len(g)
say("variant-answer", 1, "four ways"); say("variant-answer", 2, "six numbers", "five left")
say("variant-answer", 3, f"four times six times five is {w(len(g))}"); say("variant-answer", 4, w(len(R4)) + " rolls")
say("variant-answer", 5, f"{w(len(g))} over {w(len(R4))}", "by twenty-four"); assert (len(g) / 24, len(R4) / 24) == (VAR.numerator, VAR.denominator)
say("variant-answer", 6, fr(VAR))
print("answer", "ABCDE"[IDX], ANS, "| variant", VAR, "| all checks pass")
