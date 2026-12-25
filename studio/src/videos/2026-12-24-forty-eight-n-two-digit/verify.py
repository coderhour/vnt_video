"""Verify 2026-12-24-forty-eight-n-two-digit."""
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
choices, ci = [150, 159, 162, 165, 210], 2
sq = lambda x: isqrt(x) ** 2 == x
W = [n for n in range(10, 100) if sq(48 * n)]; A = sum(W); assert A == 162 == choices[ci] and W == [12, 27, 48, 75]
said("question", "150, 159, 162, 165, or 210"); said("sol1-list", lst(W), 60, 102, 162)
assert 48 == 16 * 3 == 2 ** 4 * 3
allw = [n for n in range(1, 2000) if sq(48 * n)]; assert allw == [3 * k * k for k in range(1, 26)] and allw[0] == 3 and allw[5] == 108
for k in range(1, 7): assert str(3 * k * k) in CAP["sol1-list"], k
assert W[0] + W[2] == 60 and W[1] + W[3] == 102
# solution 2: root = multiple of 12
assert all(r % 12 == 0 for r in range(1, 3000) if r * r % 48 == 0) and 12 ** 2 == 144 == 48 * 3
assert [(12 * t) ** 2 // 48 for t in range(1, 7)] == [3, 12, 27, 48, 75, 108]
# traps as spoken
assert A + 3 == choices[3] and A - 12 == choices[0] and A + 48 == choices[4]
assert choices[1] == 3 * 53 and 4 + 9 + 16 + 25 == 54 and 3 * 54 == A and A - choices[1] == 3
said("traps", lst([w // 3 for w in W]), "3 × 54")
# variant
V = [n for n in range(10, 100) if sq(20 * n)]; assert V == [20, 45, 80] and sum(V) == 145 and sq(20 * 5) and sq(20 * 125)
assert [n for n in range(1, 126) if sq(20 * n)] == [5, 20, 45, 80, 125]
said("variant-answer", lst(V), 125, 145)
unsaid(["intro", "asked", "sol1-primes"], 162, 27, 75); unsaid(["variant"], 145)
# recap rule for any m: n = (product of the unpaired primes) x a perfect square
for m in range(1, 200):
    u = prod(p for p in range(2, m + 1) if len(divs(p)) == 2 and sum(m % p ** e == 0 for e in range(1, 9)) % 2)
    assert [n for n in range(1, 400) if sq(m * n)] == [u * k * k for k in range(1, 20) if u * k * k < 400], m
print("answer", A, "variant", sum(V), "ok")
