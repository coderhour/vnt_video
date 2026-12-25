"""Verify 2026-12-24-three-spins-reach-ten (amc_practice_amc8_mock_test_template:c2-362): brute force plus every spoken number."""
import json
from collections import Counter
from fractions import Fraction as F
from itertools import product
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

R = list(product(range(1, 5), repeat=3)); good = [r for r in R if sum(r) >= 10]
ans = F(len(good), len(R)); assert ans == F(5, 32) and len(R) == 64 == 4 * 4 * 4
C = [F(3, 32), F(1, 8), F(5, 32), F(3, 16), F(1, 4)]
check_choices(C, ans, 2)
# solution 1: patterns from the top
pat = Counter(tuple(sorted(r, reverse=True)) for r in good)
assert pat == {(4, 4, 4): 1, (4, 4, 3): 3, (4, 4, 2): 3, (4, 3, 3): 3} and max(map(sum, R)) == 12
order = [(4, 4, 4), (4, 4, 3), (4, 4, 2), (4, 3, 3)]; assert [sum(p) for p in order] == [12, 11, 10, 10]
said("sol1-total", W(64) + " results")
said("sol1-answer", " plus ".join(W(pat[p]) for p in order) + f" is {W(len(good))} good results out of {W(64)}", fr(ans) + "!"); assert (10 // 2, 64 // 2) == (5, 32)
# solution 2: flip
fl = lambda r, m: tuple(m - x for x in r)
assert {fl((x,), 5)[0] for x in range(1, 5)} == {1, 2, 3, 4} and [5 - x for x in (1, 2, 3, 4)] == [4, 3, 2, 1]
assert all(sum(fl(r, 5)) == 15 - sum(r) for r in R)
small = [r for r in R if sum(r) <= 5]; assert sorted(fl(r, 5) for r in good) == sorted(small)
by = Counter(map(sum, small)); assert by == {3: 1, 4: 3, 5: 6}
assert Counter(tuple(sorted(r)) for r in small) == {(1, 1, 1): 1, (1, 1, 2): 3, (1, 1, 3): 3, (1, 2, 2): 3}
said("sol2", " plus ".join(W(by[s]) for s in (3, 4, 5)) + f" is {W(len(small))}", "three ways each, so six", "fifteen minus the old sum", "five or less")
# traps
assert C[0] == F(sum(sum(r) == 10 for r in R), 64) == F(6, 64)
assert C[1] == F(len(good) - pat[(4, 4, 3)] + 1, 64) == F(8, 64)
assert C[3] == F(len(pat) * 3, 64) == F(12, 64)
assert C[4] == F(16, 64) and 16 - len(good) == 6
said("traps", *[f"choice {c}, {fr(C[i])}, is {W(k)} over {W(64)}" for i, c, k in ((0, "A", 6), (1, "B", 8), (3, "D", 12), (4, "E", 16))])
# variant: 1 to 5, at least 13
V = list(product(range(1, 6), repeat=3)); vg = [r for r in V if sum(r) >= 13]
assert len(V) == 125 and all(sum(fl(r, 6)) == 18 - sum(r) for r in V)
assert sorted(fl(r, 6) for r in vg) == sorted(r for r in V if sum(r) <= 5) == sorted(small)
v = F(len(vg), 125); assert v == F(2, 25) and v not in C and (10 // 5, 125 // 5) == (2, 25)
said("variant-answer", W(125) + " results", "eighteen minus the old sum", "is ten results", fr(v) + "!")
assert 3 * 5 == 15 and max(max(r) for r in V if sum(r) <= 5) == 3  # no 4 or 5 fits in a small sum
print("OK: 5/32 (C), variant 2/25")
