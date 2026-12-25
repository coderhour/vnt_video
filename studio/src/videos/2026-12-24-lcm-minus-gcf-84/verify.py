"""Verify 2026-12-24-lcm-minus-gcf-84 (amc_practice_amc8_number_theory_template:c1-431): 18 and 30, product 540, choice B."""
import json
from math import gcd, lcm
from pathlib import Path

b = json.loads(Path("/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_number_theory_template.json").read_text())
q = next(x for x in (b["questions"] if isinstance(b, dict) else b) if x["id"] == "c1-431")
CH = [420, 540, 560, 576, 588]
assert q["choices"] == [r"\(%d\)" % c for c in CH] and q["correct_index"] == 1
pairs = lambda S: [(a, S - a) for a in range(1, S // 2 + 1)]
ok = lambda S, D: [(a, c) for a, c in pairs(S) if lcm(a, c) - gcd(a, c) == D]
assert ok(48, 84) == [(18, 30)] and 18 * 30 == 540 == CH[1]
# asked
assert 16 + 32 == 48 and gcd(16, 32) == 16 and lcm(16, 32) == 32 and 32 - 16 == 16 != 84 and 16 * 32 not in CH
# block facts, for every pair
for S in (48, 35):
    for a, c in pairs(S):
        g = gcd(a, c); x, y = a // g, c // g
        assert gcd(x, y) == 1 and lcm(a, c) == g * x * y and a + c == g * (x + y) and a * c == g * lcm(a, c)
    P = [a * c for a, c in pairs(S)]
    assert P == sorted(set(P))                                  # fixed sum: closer numbers, bigger product
# solution 1: every g dividing both clues -> (sum, product) of x and y
def table(S, D):
    out = {}
    for g in range(1, S + 1):
        if S % g == 0 and D % g == 0:
            s, p = S // g, D // g + 1
            prods = {x * (s - x): x for x in range(1, s // 2 + 1)}
            lo = max([v for v in prods if v < p], default=None); hi = min([v for v in prods if v > p], default=None)
            hit = prods.get(p)
            out[g] = (s, p, (hit, s - hit) if hit else None, (prods[lo], s - prods[lo], lo) if lo else None, (prods[hi], s - prods[hi], hi) if hi else None)
    return out
t = table(48, 84)
assert list(t) == [1, 2, 3, 4, 6, 12]
assert t[12] == (4, 8, None, (2, 2, 4), None)                   # 2 x 2 = 4 is the most
assert t[6][:3] == (8, 15, (3, 5)) and 84 // 6 == 14 and 84 // 12 == 7 and gcd(3, 5) == 1
assert t[4] == (12, 22, None, (2, 10, 20), (3, 9, 27))
assert t[3] == (16, 29, None, (2, 14, 28), (3, 13, 39))
assert [x * (16 - x) for x in (1, 2, 3)] == [15, 28, 39]
assert t[2] == (24, 43, None, (1, 23, 23), (2, 22, 44))
assert t[1] == (48, 85, None, (1, 47, 47), (2, 46, 92))
assert [g for g in t if t[g][2]] == [6]
assert (6 * 3, 6 * 5) == (18, 30) and lcm(18, 30) == 90 and 90 - gcd(18, 30) == 84
# solution 2: product = g * (84 + g)
T = {g: g * (84 + g) for g in t}
assert T == {1: 85, 2: 172, 3: 261, 4: 352, 6: 540, 12: 1152} and [g for g in T if T[g] in CH] == [6]
assert [84 + g for g in T] == [85, 86, 87, 88, 90, 96]
assert T[4] == 4 * 88 == 352 < min(CH) and T[12] == 12 * 96 == 1152 > max(CH) and list(T.values()) == sorted(T.values())
# traps, as spoken
P = {a * c: (a, c) for a, c in pairs(48)}
assert 420 not in P and P[407] == (11, 37) and P[432] == (12, 36) and not [p for p in P if 407 < p < 432]
assert P[560] == (20, 28) and lcm(20, 28) == 140 and gcd(20, 28) == 4 and 140 - 4 == 136
assert P[576] == (24, 24) and lcm(24, 24) - gcd(24, 24) == 0
assert max(P) == 576 < 588 == CH[4]
# variant: sum 35, difference 45
assert ok(35, 45) == [(10, 25)] and 10 * 25 == 250 and 250 not in CH
v = table(35, 45)
assert list(v) == [1, 5]
assert v[5][:3] == (7, 10, (2, 5)) and 45 // 5 == 9 and gcd(2, 5) == 1 and (5 * 2, 5 * 5) == (10, 25)
assert v[1] == (35, 46, None, (1, 34, 34), (2, 33, 66))
print("answer 540 (B); variant 250: all checks pass")
