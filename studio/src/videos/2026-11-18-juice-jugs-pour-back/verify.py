"""Verify 2026-11-18-juice-jugs-pour-back (amc_practice_amc8_mock_test_template:c2-046).
Exact arithmetic with Fractions; 1 scoop = 1/10 liter."""
from fractions import Fraction as F
import json

BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_mock_test_template.json"
CHOICES = [50, 55, 60, 65, 70]


def pour_back(a_vol, a_pct, b_vol, b_pct, target):
    """Return (pour x, A juice/vol after pour 1, B after pour 1, B final juice, B final percent)."""
    a_j, b_j = a_vol * F(a_pct, 100), b_vol * F(b_pct, 100)
    # brute force over scoop counts (tenths of a liter): the pour that makes A hit the target
    hits = [F(k, 10) for k in range(0, int(b_vol * 10) + 1)
            if (a_j + F(k, 10) * F(b_pct, 100)) / (a_vol + F(k, 10)) == F(target, 100)]
    assert len(hits) == 1, hits
    x = hits[0]
    # same answer from the equation (a_j + p_b x) = t (a_vol + x)
    t, pb = F(target, 100), F(b_pct, 100)
    assert x == (t * a_vol - a_j) / (pb - t)
    a_j1, a_v1 = a_j + x * pb, a_vol + x
    b_j1, b_v1 = b_j - x * pb, b_vol - x
    back = x * a_j1 / a_v1
    b_jf, b_vf = b_j1 + back, b_v1 + x
    return x, (a_j1, a_v1), (b_j1, b_v1), back, b_jf, b_vf, b_jf / b_vf * 100


# ---- main question
x, (aj, av), (bj, bv), back, bjf, bvf, pct = pour_back(1, 30, 4, 70, 30 + 20)
assert x == 1                                  # pour 1 liter = 10 scoops
assert (aj * 10, av * 10) == (10, 20)          # A: 10 juice scoops of 20 -> 50%
assert (bj * 10, bv * 10) == (21, 30)          # B: 28 - 7 = 21 juice of 40 - 10 = 30
assert back * 10 == 5                          # 5 juice scoops come back
assert (bjf * 10, bvf * 10) == (26, 40)        # 21 + 5 = 26 of 40
assert F(26, 40) == F(13, 20) == F(65, 100) and pct == 65
print("answer:", pct, "% -> choice", "ABCDE"[CHOICES.index(pct)])

# scoop counts used in solution 1
assert F(30, 100) * 10 == 3 and F(70, 100) * 40 == 28 and F(70, 100) * 10 == 7
# "pour less -> under 50, pour more -> over 50" (monotone in the pour)
for k in range(0, 41):
    p = (3 + F(7, 10) * k) / (10 + k)
    assert (p < F(1, 2)) == (k < 10) and (p > F(1, 2)) == (k > 10)

# ---- solution 2: balance (lever rule)
assert 50 - 30 == 70 - 50 == 20                # equal distances -> equal liters
assert 1 * (50 - 30) == x * (70 - 50)
# pour back: 3 L at 70, 1 L at 50: gap 20 split into 3 + 1 = 4 parts of 5; sits 1 part from 70
assert 4 - 1 == 3 and (70 - 50) / (3 + 1) == 5 and 70 - 5 == 65
assert F(3 * 70 + 1 * 50, 4) == 65
assert 3 * (70 - 65) == 1 * (65 - 50) and 65 - 50 == 3 * 5   # 3 L one part away, 1 L three parts away
# total-juice cross-check: 3 + 28 = 31 scoops of juice; A keeps 10 scoops at 50% = 5
assert 3 + 28 - 5 == 26

# ---- traps
trap = {}
trap[0] = aj / av * 100                        # A: jug A's share
trap[2] = (21 + 3) / F(40) * 100               # return at A's starting 30%: 3 juice scoops
trap_avg = F(70 + 50, 2)                       # plain average of 70 and 50 (ignores 3 L vs 1 L)
trap[4] = F(70)                                # forget the pour back / B's starting mix
trap[1] = 70 - 3 * 5                           # flipped seesaw: 3 parts from 70 instead of 1
assert F(1 * 70 + 3 * 50, 4) == 55             # 1 L at 70 + 3 L at 50 (weights swapped)
assert trap[0] == 50 and trap[2] == 60 and trap_avg == 60 and trap[4] == 70 and trap[1] == 55
assert 21 + 3 == 24
# 55 is not reachable from any step of the pours: list every percent that appears
steps = {F(30), F(70), aj / av * 100, bj / bv * 100, pct, F(5, 10) * 100}
assert F(55) not in steps, steps
for i, v in trap.items():
    assert v == CHOICES[i], (i, v)
print("traps:", {"ABCDE"[i]: int(v) for i, v in sorted(trap.items())}, "avg(70,50) =", trap_avg)

# ---- variant: A 1 L at 20%, B 5 L at 60%, pour until A is 40%, pour the same back
vx, (vaj, vav), (vbj, vbv), vback, vbjf, vbvf, vpct = pour_back(1, 20, 5, 60, 40)
assert vx == 1 and 40 - 20 == 60 - 40 == 20
assert F(60, 100) * 50 == 30 and F(60, 100) * 10 == 6       # 30 juice scoops of 50; 6 leave
assert (vbj * 10, vbv * 10) == (24, 40)                     # 30 - 6 = 24 of 50 - 10 = 40
assert vback * 10 == 4 and F(40, 100) * 10 == 4             # 10 scoops at 40%: 4 juice
assert (vbjf * 10, vbvf * 10) == (28, 50) and 24 + 4 == 28
assert F(28, 50) == F(56, 100) and vpct == 56
assert F(4 * 60 + 1 * 40, 5) == 56                          # balance check: 4 L at 60 + 1 L at 40
print("variant:", vpct, "%")

# ---- bank
qs = json.load(open(BANK))
qs = qs if isinstance(qs, list) else qs.get("questions", qs)
q = next(q for q in qs if q["id"] == "c2-046")
assert q["correct_index"] == CHOICES.index(65), q["correct_index"]
assert [c.replace("\\(", "").replace("\\%\\)", "") for c in q["choices"]] == [str(c) for c in CHOICES]
print("bank correct_index matches: choice", "ABCDE"[q["correct_index"]])
print("OK")
