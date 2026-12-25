"""Verify 2026-12-24-flip-divisors-of-sixty."""
from math import prod, isqrt, gcd
from fractions import Fraction as F
import json, os, sys
sys.path.insert(0, "/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts"); import tts
# every spoken list / number below is built from the data and must appear in the captions
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: " | ".join(N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]) for s in N["scenes"]}
def said(scene, *parts):
    for p in parts:
        assert str(p) in CAP[scene], (scene, p, CAP[scene])
def unsaid(scenes, *parts):
    for s in scenes:
        for p in parts:
            assert str(p) not in CAP[s], (s, p)
divs = lambda n: [d for d in range(1, n + 1) if n % d == 0]
def lst(L, w="and"):   # "1, 2 and 3" / "1, 2, and 3" both accepted
    L = list(map(str, L)); return ", ".join(L[:-1]) + f" {w} " + L[-1]
choices, ci = [F(9, 5), F(12, 5), F(167, 60), F(14, 5), F(17, 5)], 3
rec = lambda n: sum(F(1, d) for d in divs(n))
D = divs(60); A = rec(60); assert A == F(14, 5) == choices[ci] and len(D) == 12
said("question", "9/5, 12/5, 167/60, 14/5, or 17/5", "divisors of 60")
pairs = [(d, 60 // d) for d in D if d * d < 60]
said("sol1-list", *(f"{a} and {b}" for a, b in pairs), "all 12")
assert pairs[0] == (1, 60) and pairs[-1] == (6, 10) and all(60 % k for k in (7, 8, 9))
assert F(1, 2) == F(30, 60) and F(1, 3) == F(20, 60) and F(1, 30) == F(2, 60)
assert [F(1, d) * 60 for d in D] == D[::-1]
sums = [a + b for a, b in pairs]; assert sum(sums) == 168 == sum(D) and gcd(168, 60) == 12
said("sol1-add", *sums, 168)
assert F(7, 4) == 1 + F(1, 2) + F(1, 4) and F(4, 3) == 1 + F(1, 3) and F(6, 5) == 1 + F(1, 5)
assert F(7, 4) * F(4, 3) == F(7, 3) and F(7, 3) * F(6, 5) == F(42, 15) == A and 7 * 6 == 42 and 3 * 5 == 15 and gcd(42, 15) == 3
assert sorted(a * b * c for a in (1, 2, 4) for b in (1, 3) for c in (1, 5)) == D
# traps as spoken
said("sol2", "1 + 1/2 + 1/4 = 7/4", "1 + 1/3 = 4/3", "1 + 1/5 = 6/5", "that's 7/3", "42/15", "14/5")
assert A - F(1, 60) == choices[2] and A - 1 == choices[0]
assert (1 + F(1, 2)) * F(4, 3) * F(6, 5) == choices[1] == rec(30)
miss = [d for d in D if d not in divs(30)]; assert miss == [4, 12, 20, 60] and A - sum(F(1, d) for d in miss) == choices[1]
said("traps", lst(miss)); assert choices[4] == F(204, 60) and 204 > 168
# variant
assert rec(40) == F(90, 40) == F(9, 4) and sum(divs(40)) == 90 and len(divs(40)) == 8
said("variant-answer", *(f"{d} and {40 // d}" for d in divs(40)[1:4]), 90, "9/4")
T40 = [a + b for a, b in ((d, 40 // d) for d in divs(40) if d * d < 40)]; assert sum(T40) == 90
unsaid(["intro", "question", "asked", "sol1-list", "sol1-flip"], 168); unsaid(["variant"], 90, "9/4")
print("answer", A, "variant", rec(40), "ok")
