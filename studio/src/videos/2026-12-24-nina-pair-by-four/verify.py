"""Verify 2026-12-24-nina-pair-by-four (amc_practice_amc8_counting_template:c1-007): brute force plus every spoken number."""
import json
from fractions import Fraction as F
from itertools import combinations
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

def twos(n):
    k = 0
    while n % 2 == 0: n //= 2; k += 1
    return k
def pairs(N): return list(combinations(range(1, N + 1), 2))
P = pairs(10); good = [p for p in P if p[0] * p[1] % 4 == 0]; bad = [p for p in P if p not in good]
ans = F(len(good), len(P)); assert ans == F(4, 9)
C = [F(2, 9), F(17, 45), F(4, 9), F(5, 9), F(7, 9)]
check_choices(C, ans, 2)
assert all((twos(a) + twos(b) >= 2) == (a * b % 4 == 0) for a, b in P)
# solution 1
assert 10 * 9 == 90 and 90 // 2 == len(P); said("sol1-total", W(90), W(len(P)) + " pairs")
strong = [n for n in range(1, 11) if twos(n) >= 2]; weak = [n for n in range(1, 11) if twos(n) == 1]; odd = [n for n in range(1, 11) if n % 2]
assert strong == [4, 8] and [twos(n) for n in strong] == [2, 3]
big = [p for p in P if set(p) & set(strong)]; assert set(big) <= set(good)
ends = sum(sum(n in p for p in P) for n in strong); assert ends == 18 and ends - 1 == len(big)
said("sol1-big", "nine other numbers", W(ends), W(len(big)) + " good pairs")
small = [p for p in good if p not in big]; assert small == list(combinations(weak, 2))
said("sol1-small", lst(weak) + " bring", ", ".join(f"{W(a)} and {W(b)}" for a, b in small), W(len(small)) + " more pairs")
assert 2 * 5 == 10 and 10 % 4
said("sol1-answer", f"{W(len(big))} plus {W(len(small))} is {W(len(good))} good pairs out of {W(len(P))}", fr(ans)); assert len(good) // 5 == 4 and 45 // 5 == 9
# solution 2: two bad piles that never overlap
oo = [p for p in bad if twos(p[0] * p[1]) == 0]; o1 = [p for p in bad if twos(p[0] * p[1]) == 1]
assert len(oo) + len(o1) == len(bad) and len(oo) == 5 * 4 // 2 and len(o1) == len(odd) * len(weak)
assert all(sorted(n % 2 for n in p) == [0, 1] and (set(p) & set(weak)) for p in o1)
said("sol2", ", ".join(map(W, odd)), W(len(oo)) + " pairs", W(len(o1)) + " pairs", W(len(bad)) + " bad pairs", f"is {W(len(P) - len(bad))}. same")
# traps
assert F(len(big), 45) == C[1] and (2, 6) in small and 2 * 6 == 12
assert F(len(oo), 45) == C[0] and F(len(bad), 45) == C[3] and F(45 - len(oo), 45) == C[4] == F(sum(a * b % 2 == 0 for a, b in P), 45)
assert 3 * 2 == 6 and 6 % 4
said("traps", *[f"choice {c}, {fr(v)}" for c, v in zip("ABDE", [C[0], C[1], C[3], C[4]])])
assert 8 % 4 == 20 % 4 == 0
# variant 1..8
V = pairs(8); vg = [p for p in V if p[0] * p[1] % 4 == 0]; vb = [p for p in V if p not in vg]
vo = [p for p in vb if p[0] * p[1] % 2]; assert (len(V), len(vo), len(vb) - len(vo), len(vb), len(vg)) == (28, 6, 8, 14, 14)
assert F(len(vg), len(V)) == F(1, 2) and F(1, 2) not in C
assert {n for p in vb if p not in vo for n in p if n % 2 == 0} == {2, 6}
said("variant-answer", W(28) + " pairs", "six pairs", "eight pairs", W(14) + " bad pairs", W(14) + " good ones", "one over two!")
rest4 = [p for p in P if not set(p) & set(strong)]
assert all(twos(n) == 0 for n in odd) and not any(p in good for p in rest4 if set(p) & set(odd))  # any odd falls short here
assert all(p in small for p in rest4 if not set(p) & set(odd))
print("OK: 4/9 (C), variant 1/2")
