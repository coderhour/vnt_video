"""Verify 2026-12-24-largest-die-exactly-four (amc_practice_amc8_mock_test_template:c2-088). Brute force; every spoken number is computed, then looked up in its line."""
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

CH = [F(1, 8), F(1, 6), F(37, 216), F(8, 27), F(91, 216)]; IDX = 2
R = list(product(D, repeat=3)); N = len(R)
g = [r for r in R if max(r) == 4]; ANS = F(len(g), N); assert ANS == CH[IDX]
say("question", 4, *[fr(c) for c in CH])
assert (1, 4, 2) in g and max((4, 6, 1)) == 6 and all((max(r) == 4) == (4 in r and all(x <= 4 for x in r)) for r in R)
# solution 1
a4 = [r for r in R if max(r) <= 4]; a3 = [r for r in R if max(r) <= 3]; assert set(a4) - set(a3) == set(g) and (3, 1, 2) in a3
say("sol1-atmost", 1, "is " + w(N)); say("sol1-atmost", 3, "four times four times four is " + w(len(a4)))
say("sol1-subtract", 2, f"three times three times three, {w(len(a3))} rolls"); say("sol1-subtract", 3, f"{w(len(a4))} minus {w(len(a3))} leaves {w(len(g))}")
say("sol1-subtract", 4, fr(ANS), "choice " + "ABCDE"[IDX])
# solution 2
k = [sum(1 for r in g if r.count(4) == j) for j in (1, 2, 3)]; assert k == [3 * 3 * 3, 3 * 3, 1]
say("sol2", 3, f"{w(k[0])} rolls"); say("sol2", 4, w(k[1]) + " rolls"); say("sol2", 5, w(k[2]) + " roll"); say("sol2", 6, " plus ".join(map(w, k)) + " is " + w(len(g)))
# traps
assert F(len(a3), N) == CH[0]; say("traps", 1, fr(CH[0]), f"{w(len(a3))} out of {w(N)}")
assert F(sum(1 for r in R if r[0] == 4), N) == CH[1]; say("traps", 3, fr(CH[1]))
assert F(len(a4), N) == CH[3]; say("traps", 4, fr(CH[3]), f"{w(len(a4))} out of {w(N)}")
any4 = [r for r in R if 4 in r]; assert F(len(any4), N) == CH[4] and (4, 6, 1) in any4 and (4, 6, 1) not in g
assert sum(1 for r in R if 6 in r) == len(any4)  # the bank's story (at least one 6) gives the same 91
say("traps", 6, fr(CH[4]))
# variant: smallest exactly two
b2 = [r for r in R if min(r) >= 2]; b3 = [r for r in R if min(r) >= 3]; v = [r for r in R if min(r) == 2]
VAR = F(len(v), N); assert VAR not in CH
say("variant-answer", 1, "five choices"); say("variant-answer", 2, "five times five times five is " + w(len(b2))); say("variant-answer", 3, "four times four times four, " + w(len(b3)))
say("variant-answer", 4, f"{w(len(b2))} minus {w(len(b3))} leaves {w(len(v))}"); say("variant-answer", 5, fr(VAR))
# recap rule for every largest number
assert all(sum(1 for r in R if max(r) == n) == n ** 3 - (n - 1) ** 3 for n in D)
print("answer", "ABCDE"[IDX], ANS, "| variant", VAR, "| all checks pass")
