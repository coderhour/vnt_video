"""Verify 2026-12-24-multiply-divisors-144 (amc_practice_amc8_number_theory_template:c1-228)."""
from math import prod, isqrt

# every spoken list / number below is built from the data and must appear in the captions
import json, os, sys
sys.path.insert(0, "/home/brad/code/vnt_video/.claude/skills/math-explainer/scripts"); import tts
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
def vp(n, p):
    k = 0
    while n % p == 0: n //= p; k += 1
    return k
J = lambda L: ", ".join(map(str, L))
choices, correct_index = [6, 15, 30, 45, 90], 3
n = 144; D = divs(n); Pr = prod(D); x, y = vp(Pr, 2), vp(Pr, 3)
assert Pr == 2 ** x * 3 ** y and (x, y) == (30, 15) and x + y == 45 == choices[correct_index]
said("question", "144", "6, 15, 30, 45, or 90")
# table
assert n == 16 * 9 == 2 ** 4 * 3 ** 2
table = [[2 ** i * 3 ** j for i in range(5)] for j in range(3)]
assert sorted(sum(table, [])) == D and len(D) == 15 == 5 * 3
said("sol1-build", *map(J, table), "15 factors")
for i in range(5): assert all(vp(r[i], 2) == i for r in table)
for j in range(3): assert all(vp(v, 3) == j for v in table[j])
assert sum(range(5)) == 10 and 10 * 3 == x and sum(range(3)) == 3 and 3 * 5 == y
said("sol1-twos", "= 10", "30 twos"); said("sol1-threes", "= 3.", "15 threes", "30 + 15")
# pairs
pairs = [(d, n // d) for d in D if d * d < n]; assert len(pairs) == 7 and isqrt(n) ** 2 == n and isqrt(n) == 12
said("sol2", *(f"{a} and {b}" for a, b in pairs), "7 pairs")
assert Pr == n ** 7 * 12 == 12 ** 15 and 2 * 7 + 1 == 15 and 12 == 2 ** 2 * 3 and 12 ** 15 == 2 ** 30 * 3 ** 15
for a in range(3):                       # brief: half a turn of the table swaps partners, 12 stays
    for b in range(5): assert table[a][b] * table[2 - a][4 - b] == n
assert table[1][2] == 12
# traps, as spoken
assert choices[2] == x and choices[1] == y
assert vp(n, 2) == 4 and vp(n, 3) == 2 and 4 + 2 == choices[0]
assert vp(n ** 15, 2) + vp(n ** 15, 3) == 90 == choices[4] == 2 * 45
# variant
V = divs(100); PV = prod(V); vx, vy = vp(PV, 2), vp(PV, 5)
assert 100 == 2 ** 2 * 5 ** 2 and len(V) == 9 == 3 * 3 and PV == 2 ** vx * 5 ** vy == 10 ** 9 == 100 ** 4 * 10
assert (vx, vy) == (9, 9) and vx + vy == 18 and 18 not in choices
assert len([d for d in V if d < 10]) == 4
unsaid(["intro", "question", "asked", "sol1-build", "sol1-twos"], "x + y = 45"); unsaid(["variant"], "18", "9")
assert 2 * len(pairs) + 1 == len(D); said("sol2", "all 15 factors")
said("traps", "Choice C, 30", "Choice B, 15", "Choice A, 6", "Choice E, 90")
said("variant-answer", "3 columns and 3 rows", "4 pairs", "nine 10s")
unsaid(["intro", "asked", "sol1-build", "sol1-twos"], "45")
assert not any(ch in c for c in CAP.values() for ch in "⁰¹⁴⁵⁶⁷⁸⁹ⁿ")  # the caption font lacks them
said("sol1-build", "2 to the 4th"); said("sol2", "12 to the 15th", "2 to the 30th, times 3 to the 15th"); said("traps", "144 to the 15th")
print("answer", x + y, "variant", vx + vy, "all checks pass")
