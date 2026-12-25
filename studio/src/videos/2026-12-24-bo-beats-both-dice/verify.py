"""Verify 2026-12-24-bo-beats-both-dice (amc_practice_amc8_mock_test_template:c2-930). Brute force; every spoken number is computed, then looked up in its line."""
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

CH = [F(1, 6), F(55, 216), F(1, 3), F(5, 12), F(91, 216)]; IDX = 1
R = list(product(D, repeat=3)); N = len(R)  # (Bo, Ann 1, Ann 2)
g = [r for r in R if r[0] > r[1] and r[0] > r[2]]
ANS = F(len(g), N); assert ANS == CH[IDX]
say("question", 4, *[fr(c) for c in CH])
# solution 1
sq = [sum(1 for r in g if r[0] == b) for b in D]; assert sq == [(b - 1) ** 2 for b in D]
say("sol1-key", 2, w(len(list(product(D, D)))) + " pairs")
below = [d for d in D if d < 4]; say("sol1-grids", 1, lst(below, "or")); say("sol1-grids", 2, f"{w(len(below))} choices times {w(len(below))} choices", f"{w(sq[3])} of the {w(36)}")
say("sol1-grids", 3, w(sq[0]) + " squares", w(sq[1]) + " square"); say("sol1-grids", 4, "two times two, " + w(sq[2]), "four times four, " + w(sq[4])); say("sol1-grids", 5, "five times five, " + w(sq[5]))
say("sol1-total", 1, " plus ".join(map(w, sq)) + " is " + w(len(g))); say("sol1-total", 3, f"six times {w(36)} is {w(N)}"); assert 6 * 36 == N
say("sol1-total", 4, fr(ANS), "choice " + "ABCDE"[IDX])
# solution 2
df = [r for r in R if len(set(r)) == 3]; top = [r for r in df if r in g]
assert all(sum(1 for r in df if r[k] == max(r)) * 3 == len(df) for k in range(3))
say("sol2-three", 1, w(N)); say("sol2-distinct", 1, w(len(df))); say("sol2-distinct", 2, "one third", w(len(top)) + " ways"); assert 6 * 5 * 4 == len(df)
m = [sum(1 for b in D if b > a) for a in range(1, 6)]; assert sum(1 for b in D if b > 6) == 0
say("sol2-match", 1, "two through six", w(m[0]) + " ways"); say("sol2-match", 2, f"{w(m[1])} ways, then " + ", ".join(map(w, m[2:])), " plus ".join(map(w, m)) + " is " + w(sum(m)))
rest = [r for r in R if r not in df and not (r[1] == r[2] and r[0] > r[1])]; assert not set(rest) & set(g)
rest += [r for r in df if r not in top]; assert all(r[0] in r[1:] or r[0] < max(r[1:]) for r in rest)
say("sol2-match", 4, f"{w(len(top))} plus {w(sum(m))} is {w(len(g))}, out of {w(N)}"); assert len(top) + sum(m) == len(g)
# traps
assert F(sum(1 for r in R if r[0] == 6), N) == CH[0]; say("traps", 1, fr(CH[0]))
assert CH[2] == F(1, 3) > ANS; strict = [sum(1 for r in R if r[k] > max(r[:k] + r[k + 1:])) for k in range(3)]
assert strict == [len(g)] * 3 and sum(strict) < N; say("traps", 3, fr(CH[2]))
one = [sum(1 for a in D if b > a) for b in D]; assert F(sum(one), 36) == CH[3]
say("traps", 5, fr(CH[3])); say("traps", 6, lst(one, "or"), f"{w(sum(one))} of {w(36)}")
tie = [sum(1 for r in R if r[0] == b and b >= max(r[1:])) for b in D]; assert F(sum(tie), N) == CH[4]
say("traps", 7, fr(CH[4])); say("traps", 8, lst(tie), "add to " + w(sum(tie)))
# variant: four faces
X = range(1, 5); V = list(product(X, repeat=3)); q = [sum(1 for r in V if r[0] == b and b > max(r[1:])) for b in X]
VAR = F(sum(q), len(V)); assert VAR not in CH
lo = [sum(1 for a in X if a < b) for b in X]; assert [n * n for n in lo] == q
say("variant-answer", 1, lst(X, "or"), lst(lo, "or") + " numbers below"); say("variant-answer", 2, " plus ".join(map(w, q)) + " is " + w(sum(q)))
say("variant-answer", 3, f"four times four, {w(16)} pairs", w(len(V)) + " outcomes"); assert 4 * 16 == len(V)
say("variant-answer", 4, f"{w(sum(q))} out of {w(len(V))}", "by two"); assert (sum(q) / 2, len(V) / 2) == (VAR.numerator, VAR.denominator)
say("variant-answer", 5, fr(VAR))
print("answer", "ABCDE"[IDX], ANS, "| variant", VAR, "| all checks pass")
