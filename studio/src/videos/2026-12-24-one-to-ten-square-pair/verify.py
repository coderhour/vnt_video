"""Verify 2026-12-24-one-to-ten-square-pair (amc_practice_amc8_mock_test_template:c2-936): brute force plus every spoken number."""
import json
from fractions import Fraction as F
from itertools import combinations
from math import isqrt
from pathlib import Path

U = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split()
T = "twenty thirty forty fifty sixty seventy eighty ninety".split()
def W(n):
    """number -> spoken words"""
    if n < 20: return U[n]
    if n < 100: return T[n // 10 - 2] + ("-" + U[n % 10] if n % 10 else "")
    return U[n // 100] + " hundred" + (" " + W(n % 100) if n % 100 else "")
def fr(f): return f"{W(f.numerator)} over {W(f.denominator)}"
def lst(xs): return ", ".join(map(W, xs[:-1])) + " and " + W(xs[-1])
D = json.load(open(Path(__file__).with_name("narration.json")))
TXT = {s["id"]: " ".join(s["lines"]).lower() for s in D["scenes"]}
def said(scene, *parts):
    """every derived phrase is really in that scene's spoken text"""
    for p in parts: assert p.lower() in TXT[scene], (scene, p)
def check_choices(vals, ans, i):
    assert vals[i] == ans and len(set(vals)) == 5
    said("question", *[f"choice {c}: {fr(v)}" for c, v in zip("ABCDE", vals)])
    for sc in ("intro", "asked", "try1", "sol1-total"): assert fr(ans) not in TXT.get(sc, "")

sq = lambda n: isqrt(n) ** 2 == n
left = lambda n: n // max(k * k for k in range(1, isqrt(n) + 1) if n % (k * k) == 0)
def solve(N):
    P = list(combinations(range(1, N + 1), 2)); G = {}
    for n in range(1, N + 1): G.setdefault(left(n), []).append(n)
    return P, [p for p in P if sq(p[0] * p[1])], G
P, good, G = solve(10); ans = F(len(good), len(P)); assert ans == F(4, 45)
C = [F(2, 45), F(1, 15), F(4, 45), F(1, 9), F(2, 15)]
check_choices(C, ans, 2)
assert ans.denominator == 45 == len(P) == 10 * 9 // 2; said("sol1-total", W(90), W(45) + " pairs")
assert 5 * 5 == 25 and not sq(3 * 5)
# leftovers
assert left(8) == 2 and 8 == 4 * 2 and left(9) == 1 and left(6) == 6
assert all(sq(a * b) == (left(a) == left(b)) for a in range(1, 151) for b in range(1, 151))
assert all(left(n) % (p * p) for n in range(1, 151) for p in range(2, 13))
said("sol1-groups", "leftover one: " + lst(G[1]), "leftover two: " + lst(G[2]))
alone = [v[0] for k, v in sorted(G.items()) if len(v) == 1]; assert {k for k, v in G.items() if len(v) > 1} == {1, 2}
said("sol1-groups", "the rest are " + lst(alone))
in1 = list(combinations(G[1], 2)); in2 = list(combinations(G[2], 2)); assert set(in1 + in2) == set(good)
said("sol1-count", lst(G[1]) + f" make {W(len(in1))} pairs", f"{W(in1[0][0])} and {W(in1[0][1])}, {W(in1[1][0])} and {W(in1[1][1])}, and {W(in1[2][0])} and {W(in1[2][1])}", f"three plus one is {W(len(good))} good pairs")
said("sol1-answer", fr(ans))
# solution 2: square by square
assert max(a * b for a, b in P) == 9 * 10 == 90
hit = {}
for a, b in good: hit.setdefault(a * b, []).append((a, b))
assert all(len(v) == 1 for v in hit.values()) and sorted(hit) == [4, 9, 16, 36]
said("sol2", *[f"{W(s)} is {W(a)} times {W(b)}" for s, [(a, b)] in hit.items()])
for s in (k * k for k in range(1, 10)):
    if s not in hit: assert all(a == s // a or max(a, s // a) > 10 for a in range(1, s + 1) if s % a == 0)
assert sq(8 * 8) and 64 not in hit
# traps
assert F(sum(1 in p for p in good), 45) == C[0] and 4 * 9 == 36 and (4, 9) in good
assert F(len([p for p in good if p != (2, 8)]), 45) == C[1] == F(3, 45) and not sq(2) and not sq(8) and 2 * 8 == 16
assert C[3] == F(5, 45) and 5 - len(good) == 1 and C[4] == F(6, 45) and 6 - len(good) == 2
said("traps", *[f"choice {c}, {fr(C[i])}" for i, c in ((0, "A"), (1, "B"), (3, "D"), (4, "E"))])
# variant 1..12
VP, vg, VG = solve(12); assert len(VP) == 66 == 12 * 11 // 2 and len(vg) == 5
assert {k: v for k, v in VG.items() if len(v) > 1} == {1: [1, 4, 9], 2: [2, 8], 3: [3, 12]} and 12 == 4 * 3
v = F(len(vg), len(VP)); assert v == F(5, 66) and v not in C
said("variant-answer", W(66) + " pairs", f"is {W(len(vg))} good pairs", fr(v) + "!")
# any other a x b making a square up to 90: same number twice, or a number over ten
for s in (k * k for k in range(1, 10)):
    for a in range(1, isqrt(s) + 1):
        if s % a == 0 and (a, s // a) not in good: assert a == s // a or s // a > 10
assert [v[0] for k, v in sorted(VG.items()) if len(v) == 1] == [5, 6, 7, 10, 11]
print("OK: 4/45 (C), variant 5/66")
