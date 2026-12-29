"""Verify 2026-12-24-multiply-factors-of-36."""
from math import prod, isqrt, gcd
from fractions import Fraction as F
import json, os, sys
sys.path.insert(0, "/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts"); import tts
# every spoken list / number below is built from the data and must appear in the captions
N = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration.json")))
CAP = {s["id"]: " | ".join(N["captions"].get(l) or tts.caption(l, True) for l in s["lines"]).replace("\u00a0", " ") for s in N["scenes"]}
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
choices, ci = [6 ** 2, 6 ** 4, 6 ** 8, 6 ** 9, 6 ** 18], 3
D = divs(36); P = prod(D); assert P == 6 ** 9 == choices[ci] and len(D) == 9
said("question", "6 squared, 6 to the 4th, 6 to the 8th, 6 to the 9th, or 6 to the 18th")
pairs = [(d, 36 // d) for d in D if d * d < 36]; assert len(pairs) == 4 and 36 % 5 and 6 * 6 == 36
said("sol1-pairs", *(f"{a} × {b}" for a, b in pairs), "4 pairs", "9 factors")
assert P == 36 ** 4 * 6 and 2 * 4 + 1 == 9
assert 36 == 4 * 9 == 2 ** 2 * 3 ** 2
T = [[2 ** i * 3 ** j for i in range(3)] for j in range(3)]; assert sorted(sum(T, [])) == D
said("sol2", *(", ".join(map(str, r)) for r in T))
def vp(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
for i in range(3): assert all(vp(r[i], 2) == i for r in T) and all(vp(v, 3) == i for v in T[i])
assert sum(range(3)) * 3 == 9 == vp(P, 2) == vp(P, 3)
for a in range(3):                       # brief: half a turn of the table swaps partners, 6 stays
    for b in range(3): assert T[a][b] * T[2 - a][2 - b] == 36
# traps as spoken
assert P // 6 == choices[2] and 36 ** 9 == choices[4] == P * P and choices[0] == 36
single = 6 ** len(pairs) * 6             # each pair as one 6, lone 6 kept: 6^5, not a choice
assert single == 6 ** 5 not in choices and single // 6 == choices[1]
# variant
V = divs(64); vp_ = [(d, 64 // d) for d in V if d * d < 64]
assert prod(V) == 8 ** 7 and len(vp_) == 3 and 64 ** 3 * 8 == 8 ** 7 and len(V) == 7
said("variant-answer", *(f"{a} × {b}" for a, b in vp_), "8 to the 7th")
unsaid(["intro", "asked", "sol1-pairs"], "6⁹", "9th"); unsaid(["variant"], "8⁷", "seven", "7")
print("answer 6^9 variant 8^7 ok")
