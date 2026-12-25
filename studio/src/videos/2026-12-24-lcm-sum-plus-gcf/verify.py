"""Verify 2026-12-24-lcm-sum-plus-gcf (amc_practice_amc8_number_theory_template:c1-426): 18 and 27, product 486, choice C."""
import json
from math import gcd, lcm
from pathlib import Path

b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-426")
CH = [360, 450, 486, 500, 506]
assert q["choices"] == [r"\(%d\)" % c for c in CH] and q["correct_index"] == 2
pairs = lambda S: [(a, S - a) for a in range(1, S // 2 + 1)]
ok = lambda S, k: [(a, c) for a, c in pairs(S) if lcm(a, c) == S + k * gcd(a, c)]
assert ok(45, 1) == [(18, 27)] and 18 * 27 == 486 == CH[2]
# asked
assert gcd(10, 35) == 5 and lcm(10, 35) == 70 != 45 + 5 == 50 and 10 * 35 not in CH
# solution 1: xy = x+y+1; grid minus a row and a column keeps (x-1)(y-1) = xy - (x+y-1) = 2 dots
for x in range(1, 60):
    for y in range(1, 60):
        cut = [(i, j) for i in range(x) for j in range(y) if i == 0 or j == 0]
        assert len(cut) == x + y - 1 and x * y - len(cut) == (x - 1) * (y - 1)
cof = lambda k: [(x, y) for x in range(1, 200) for y in range(x, 200) if x * y == x + y + k]
assert cof(1) == [(2, 3)] and gcd(2, 3) == 1 and 45 // 5 == 9 and 45 % 5 == 0
assert (9 * 2, 9 * 3) == (18, 27) and gcd(18, 27) == 9 and lcm(18, 27) == 54 == 45 + 9
# solution 2: product = gcf * lcm = g * (45 + g), g divides 45
assert all(a * c == gcd(a, c) * lcm(a, c) and 45 % gcd(a, c) == 0 for a, c in pairs(45))
gs = [g for g in range(1, 46) if 45 % g == 0]
assert gs == [1, 3, 5, 9, 15, 45] and 45 + 45 == 90 > 45
t = {g: g * (45 + g) for g in gs[:-1]}
assert t == {1: 46, 3: 144, 5: 250, 9: 486, 15: 900} and [g for g in t if t[g] in CH] == [9]
assert [45 + g for g in t] == [46, 48, 50, 54, 60]
# traps, as spoken
for (a, c), P, L, want in [((15, 30), 450, 30, 60), ((20, 25), 500, 100, 50), ((22, 23), 506, 506, 46)]:
    assert a + c == 45 and a * c == P in CH and lcm(a, c) == L and 45 + gcd(a, c) == want != L
assert gcd(22, 23) == 1
prods = [a * c for a, c in pairs(45)]
assert prods == sorted(set(prods)) and 360 not in prods          # closer numbers, bigger product
assert 10 * 35 == 350 < 360 < 374 == 11 * 34
# variant: sum 56, lcm = sum + 3 gcf
assert ok(56, 3) == [(16, 40)] and 16 * 40 == 640 and 640 not in CH
assert all(x + y + 3 - (x + y - 1) == 4 == (x - 1) * (y - 1) for x, y in cof(3))   # four dots left
assert cof(3) == [(2, 5), (3, 3)] and gcd(3, 3) == 3 and gcd(2, 5) == 1
assert 7 * 8 == 56 and (8 * 2, 8 * 5) == (16, 40) and lcm(16, 40) == 80 == 56 + 24 and 3 * 8 == 24
print("answer 486 (C); variant 640: all checks pass")
