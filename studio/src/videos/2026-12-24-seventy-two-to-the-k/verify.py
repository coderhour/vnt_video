"""Verify 2026-12-24-seventy-two-to-the-k."""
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
choices, ci = [3, 5, 6, 11, 12], 2
D = divs(72); P = prod(D); ks = [k for k in range(1, 40) if 72 ** k == P]; assert ks == [6] and choices[ci] == 6
said("question", "3, 5, 6, 11, or 12")
pairs = [(d, 72 // d) for d in D if d * d < 72]; assert len(pairs) == 6 and len(D) == 12 and all(a != b for a, b in pairs) and 72 % 5 and 72 % 7
said("sol1-pairs", *(f"{a} × {b}" for a, b in pairs), "12 divisors"); assert sorted(sum(pairs, ())) == D and pairs[-1] == (8, 9)
def vp(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
assert 72 == 8 * 9 == 2 ** 3 * 3 ** 2
T = [[2 ** i * 3 ** j for i in range(4)] for j in range(3)]; assert sorted(sum(T, [])) == D
said("sol2", ", ".join(map(str, T[0])), "1, 3, 9")
for i in range(4): assert all(vp(r[i], 2) == i for r in T)
for j in range(3): assert all(vp(v, 3) == j for v in T[j])
assert sum(range(4)) * 3 == 18 == vp(P, 2) and 18 // 3 == 6 and sum(range(3)) * 4 == 12 == vp(P, 3) and 12 // 2 == 6
# traps as spoken
assert choices[4] == len(D) and choices[0] == len(D) // 2 // 2 and choices[3] == len(D) - 1 and choices[1] == vp(72, 2) + vp(72, 3)
# variant
V = divs(120); vq = [(d, 120 // d) for d in V if d * d < 120]
assert prod(V) == 120 ** 8 and len(vq) == 8 and all(120 % x for x in (7, 9, 11)) and vq[-1] == (10, 12) and 8 not in choices
said("variant-answer", *(f"{a} × {b}" for a, b in vq))
unsaid(["sol1-pairs"], "6 pairs", "6 copies"); unsaid(["variant"], "8", "eight")
print("answer 6 variant 8 ok")
