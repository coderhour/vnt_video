"""Verify 2026-12-24-divisors-of-144-total."""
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
choices, ci = [56, 259, 402, 403, 784], 3
D = divs(144); A = sum(D); assert A == 403 == choices[ci] and len(D) == 15
D12 = divs(12); assert sum(D12) == 28; said("question", "28", "56, 259, 402, 403, or 784"); said("asked", lst(D12))
assert 144 == 16 * 9 == 2 ** 4 * 3 ** 2
T = [[2 ** i * 3 ** j for i in range(5)] for j in range(3)]; assert sorted(sum(T, [])) == D
said("sol1-grid", *(", ".join(map(str, r)) for r in T), "15 divisors")
assert [sum(r) for r in T] == [31, 93, 279] == [31 * k for k in (1, 3, 9)] and 13 * 31 == 310 + 93 == A
said("sol1-sum", "31", "310", "93", "403")
pairs = [(d, 144 // d) for d in D if d * d < 144]; assert len(pairs) == 7 and 12 * 12 == 144
said("sol2", *(f"{a} and {b}" for a, b in pairs))
S = [a + b for a, b in pairs]; assert sum(S[:4]) == 310 and sum(S[4:]) == 81 and 310 + 81 + 12 == A
said("sol2", lst(S[:4]), lst(S[4:]), 81)
# traps as spoken
assert 28 * 28 == choices[4] == sum(a * b for a in D12 for b in D12) and 1 * 12 == 2 * 6 == 3 * 4 == 12
assert set(a * b for a in D12 for b in D12) == set(D) and len(D12) ** 2 == 36 > len(D)
assert sum(a * b == 12 for a in D12 for b in D12) == 6   # brief: six cells showing 12
assert 2 * len(pairs) + 1 == len(D)
assert 2 * 28 == choices[0] < 144 and A - 144 == choices[1] and A - 1 == choices[2]
# variant
V = divs(100); assert sum(divs(10)) == 18 and sum(V) == 217 == 7 * 31 and 1 + 2 + 4 == 7 and 1 + 5 + 25 == 31 and 100 == 4 * 25
said("variant-answer", "1, 2, 4", "217")
assert [sum(a * b for a in (1, 2, 4)) for b in (1, 5, 25)] == [7, 35, 175] and sorted(a * b for a in (1, 2, 4) for b in (1, 5, 25)) == V
# recap rule: top row sum x first column sum
assert sum(T[0]) * sum(r[0] for r in T) == A
unsaid(["intro", "asked", "sol1-grid"], 403, 402); unsaid(["variant"], 217)
print("answer", A, "variant", sum(V), "ok")
