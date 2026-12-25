"""Verify 2026-12-24-third-die-beats-sum (amc_practice_amc8_mock_test_template:c2-366). Brute force; every spoken number is computed, then looked up in its line."""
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

CH = [F(5, 108), F(1, 18), F(5, 54), F(1, 9), F(5, 36)]; IDX = 2
def cases(n):
    X = range(1, n + 1); R = list(product(X, repeat=3)); g = [r for r in R if r[2] > r[0] + r[1]]
    sums = sorted({a + b for a, b, _ in g})
    pairs = {s: [(a, b) for a, b in product(X, X) if a + b == s] for s in sums}
    wins = {s: [c for c in X if c > s] for s in sums}
    assert sum(len(pairs[s]) * len(wins[s]) for s in sums) == len(g)
    return R, g, sums, pairs, wins
R, g, S, P, W = cases(6); N = len(R)
ANS = F(len(g), N); assert ANS == CH[IDX]
say("question", 4, *[fr(c) for c in CH])
assert (1, 2, 5) in g and (1, 2, 3) not in g; say("asked", 1, "one and two", "sum is three", "a five"); say("asked", 2, "a three")
# solution 1
say("sol1-sums", 1, "six times six times six, " + w(N)); assert min(a + b for a, b in product(D, D)) == 2
assert S == [2, 3, 4, 5]; say("sol1-sums", 3, lst(S))
n = {s: len(P[s]) * len(W[s]) for s in S}; pr = lambda s: [f"{w(a)} and {w(b)}" for a, b in P[s]]
say("sol1-cases", 1, "sum two comes one way", *pr(2), lst(W[2], "or"), w(n[2]) + " rolls"); assert len(P[2]) == 1
say("sol1-cases", 2, f"sum three comes {w(len(P[3]))} ways", *pr(3), lst(W[3], "or"))
say("sol1-cases", 3, f"{w(len(P[3]))} ways times {w(len(W[3]))} winners is {w(n[3])}")
say("sol1-cases", 4, ", ".join(pr(4)), *["a " + w(c) for c in W[4]], f"{w(len(P[4]))} times {w(len(W[4]))} is {w(n[4])}")
say("sol1-cases", 5, ", ".join(pr(5)), "only a six", w(n[5]) + " rolls"); assert W[5] == [6]
say("sol1-total", 1, " plus ".join(w(n[s]) for s in S) + " is " + w(len(g)))
say("sol1-total", 2, f"{w(len(g))} out of {w(N)}", "by four"); assert (len(g) / 4, N / 4) == (ANS.numerator, ANS.denominator)
say("sol1-total", 3, fr(ANS), "choice " + "ABCDE"[IDX])
# solution 2: by third die
t = {c: sum(1 for r in g if r[2] == c) for c in D}; assert t[1] == t[2] == 0
say("sol2", 3, "one pair", f"one plus two makes {w(t[4])} pairs"); assert t[3] == 1 and t[4] == 1 + len(P[3])
say("sol2", 4, f"{w(len(P[4]))} more, {w(t[5])} pairs", f"{w(len(P[5]))} more, {w(t[6])} pairs"); assert t[5] == t[4] + len(P[4]) and t[6] == t[5] + len(P[5])
say("sol2", 5, " plus ".join(w(t[c]) for c in (3, 4, 5, 6)) + " is " + w(sum(t.values())))
# traps
np = sum(len(P[s]) for s in S); assert F(np, N) == CH[0]; say("traps", 1, fr(CH[0]), w(np) + " rolls"); say("traps", 2, w(np) + " pairs")
B = CH[1] * N; assert B == n[3] + n[4] and n[2] + n[5] == 8 and len(g) - B == 8
say("traps", 3, fr(CH[1]), w(int(B)) + " rolls", f"{w(n[3])} plus {w(n[4])}, {w(int(B))}"); say("traps", 4, "add " + w(n[2] + n[5]))
assert F(len(S) * n[3], N) == CH[3] and n[3] == n[4] == 6; say("traps", 5, fr(CH[3]), w(len(S) * n[3]) + " rolls", "all four sums gave six")
assert n[2] == n[5] == 4; say("traps", 6, "four rolls each")
assert F(sum(1 for a, b in product(D, D) if a + b == 6), 36) == CH[4]; say("traps", 7, fr(CH[4]), "exactly six")
# variant: eight faces
R, g, S, P, W = cases(8); VAR = F(len(g), len(R)); assert VAR not in CH
say("variant-answer", 1, "eight times eight times eight, " + w(len(R))); assert S == list(range(2, 8)); say("variant-answer", 2, "eight at most", f"sums {w(S[0])} through {w(S[-1])}"); say("variant-answer", 3, lst([len(P[s]) for s in S]))
nw = [len(W[s]) for s in S]; assert W[2] == list(range(3, 9)); say("variant-answer", 4, f"{w(W[2][0])} through {w(W[2][-1])} beat sum two: {w(nw[0])} winners", ", ".join(map(w, nw[1:]))); say("variant-answer", 5, ", ".join(w(len(P[s]) * len(W[s])) for s in S), w(len(g)))
say("variant-answer", 6, f"{w(len(g))} out of {w(len(R))}", "by eight"); assert (len(g) / 8, len(R) / 8) == (VAR.numerator, VAR.denominator)
say("variant-answer", 7, fr(VAR))
print("answer", "ABCDE"[IDX], ANS, "| variant", VAR, "| all checks pass")
