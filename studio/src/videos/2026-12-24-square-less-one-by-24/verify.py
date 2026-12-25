"""Verify 2026-12-24-square-less-one-by-24 (amc_practice_amc8_mock_test_template:c2-972): brute force plus every spoken number."""
import json
from fractions import Fraction as F
from math import gcd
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

ok = lambda n: (n * n - 1) % 24 == 0
R = range(2, 102); good = [n for n in R if ok(n)]; assert len(R) == 100
ans = F(len(good), 100); assert ans == F(33, 100)
C = [F(8, 25), F(33, 100), F(1, 3), F(17, 50), F(1, 2)]
check_choices(C, ans, 1)
assert ok(7) and 7 * 7 == 49 and 49 - 1 == 48 == 2 * 24 == 6 * 8
# the rule, both directions, step by step
assert gcd(8, 3) == 1 and 8 * 3 == 24
for n in range(2, 2000):
    a, b = n - 1, n + 1
    assert n * n - 1 == a * b
    if n % 2 == 0: assert a % 2 and b % 2 and a * b % 2
    else: assert sorted((a % 4, b % 4)) == [0, 2] and a * b % 8 == 0
    assert sum(x % 3 == 0 for x in (a, n, b)) == 1 and (a * b % 3 == 0) == (n % 3 != 0)
    assert ok(n) == (n % 2 == 1 and n % 3 != 0)
# solution 1: blocks of six
blocks = [list(range(s, s + 6)) for s in range(2, 97, 6)]; assert len(blocks) == 16 and blocks[-1][-1] == 97
assert all(sum(map(ok, b)) == 2 for b in blocks) and [n for n in blocks[0] if ok(n)] == [5, 7]
rest = list(range(98, 102)); assert len(rest) == 4 and [n for n in rest if ok(n)] == [101] and 16 * 2 == 32
said("sol1-count", "from two to seven, only five and seven", "sixteen blocks", W(32) + " numbers", "four numbers are left")
said("sol1-answer", fr(ans) + "!"); assert 32 + 1 == len(good)
# solution 2
ev = [n for n in R if n % 2 == 0]; th = [n for n in R if n % 3 == 0]; six = [n for n in R if n % 6 == 0]
assert (ev[0], ev[-1], th[0], th[-1], six[0], six[-1]) == (2, 100, 3, 99, 6, 96)
fail = len(ev) + len(th) - len(six); assert fail == 100 - len(good)
said("sol2", f"two to one hundred: {W(len(ev))}", f"three to ninety-nine: {W(len(th))}", f"that's {W(len(six))} of them",
     f"{W(len(ev))} plus {W(len(th))} minus {W(len(six))} is {W(fail)}", f"leaves {W(len(good))}")
# traps
assert C[2] == F(2, 6) and 100 % 6
assert C[0] == F(32, 100) == F(len([n for n in good if n != 101]), 100)
assert C[3] == F(34, 100) == F(sum(map(ok, range(1, 102))), 100) and 1 ** 2 - 1 == 0
assert C[4] == F(sum(n % 2 for n in R), 100) and 3 ** 2 - 1 == 8 and not ok(3)
said("traps", *[f"choice {c}, {fr(C[i])}" for i, c in ((2, "C"), (0, "A"), (3, "D"), (4, "E"))], W(34) + " over one hundred")
# variant 10..40
V = range(10, 41); od = [n for n in V if n % 2]; cut = [n for n in od if n % 3 == 0]; vg = [n for n in V if ok(n)]
assert (len(V), len(od), len(cut), len(vg)) == (31, 15, 5, 10) and od[0] == 11 and od[-1] == 39
v = F(len(vg), len(V)); assert v == F(10, 31) and v not in C
said("variant-answer", W(31) + " numbers", W(15) + " numbers", lst(cut), "ten numbers that work", fr(v) + "!")
print("OK: 33/100 (B), variant 10/31")
