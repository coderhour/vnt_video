"""Verify 2026-11-18-tank-drain-twice (amc_practice_amc8_arithmetic_template:c1-395).

64 L of pure juice; drain x, refill with water, stir; drain x again, refill. 36 L juice left. Find x.
"""
import json
from fractions import Fraction as F

BANK = "/home/brad/code/vnt/priv/quiz_banks/amc_practice_amc8_arithmetic_template.json"
CHOICES = [7, 14, 16, 24, 28]


def simulate(tank, x):
    """Return (juice after drain 1, juice taken by drain 1, juice taken by drain 2, juice at end)."""
    juice = F(tank)
    out1 = F(x) * juice / tank          # drain 1: tank is pure juice
    juice -= out1                       # refill with water -> tank full again
    out2 = F(x) * juice / tank          # drain 2: same share of a full, stirred tank
    juice -= out2
    return tank - x, out1, out2, juice


# --- answer: brute force over every whole drain size ---
sols = [x for x in range(0, 65) if simulate(64, x)[3] == 36]
assert sols == [16], sols
q = None
try:
    bank = json.load(open(BANK))
    qs = bank["questions"] if isinstance(bank, dict) and "questions" in bank else bank
    q = next(q for q in qs if q.get("id") == "c1-395")
except Exception as e:  # bank layout may change; the choices are copied above
    print("bank not read:", e)
if q:
    assert q["correct_index"] == 2 and "16" in q["choices"][2], q["choices"]
assert CHOICES[2] == 16
print("answer: 16 (choice C), the only whole drain size 0..64")

# --- Solution 1: test the choices ---
after1, o1, o2, end = simulate(64, 24)
assert (after1, F(40, 64), F(24) * F(5, 8), end) == (40, F(5, 8), 15, 25)
assert o2 == 15 and end == 25 < 36          # D drains too much
after1, o1, o2, end = simulate(64, 16)
assert (after1, F(48, 64), o1, o2, end) == (48, F(3, 4), 16, 12, 36)
assert o1 > o2                              # hook: the FIRST drain takes more juice
print("sol1: D=24 -> 40, 5/8, 15 out, 25 left; C=16 -> 48, 3/4, 12 out, 36 left; drains took 16 then 12 juice")

# --- Solution 2: the keep fraction ---
keep2 = F(36, 64)
assert keep2 == F(9, 16) == F(3, 4) ** 2
assert (36 // 4, 64 // 4) == (9, 16)
assert 64 * (1 - F(3, 4)) == 16
# no other positive fraction squares to 9/16
assert [k for k in (F(a, b) for b in range(1, 50) for a in range(1, b + 1)) if k * k == keep2] == [F(3, 4)] * 12
print("sol2: keep*keep = 36/64 = 9/16 = (3/4)^2; drain 1/4 of 64 = 16")

# --- traps (every wrong choice, from the story told for it) ---
assert 64 - 36 == 28                         # E: total juice lost, both drains
assert 28 / 2 == 14 and 16 + 12 == 28        # B: split 28 evenly; real losses are 16 then 12
assert 16 - 9 == 7 and F(7, 16) * 64 == 28   # A: 16 - 9 = 7 sixteenths, which is 28 liters, not 7
assert simulate(64, 24)[3] == 25             # D: tested in sol1, leaves 25
assert 64 * F(3, 4) == 48                    # extra trap: 48 is what stays, not what's drained
for x in (7, 14, 24, 28):
    assert simulate(64, x)[3] != 36
print("traps: E 28 = 64-36; B 14 = 28/2 (real 16+12); A 7 = 16-9 sixteenths (=28 L); D 24 leaves 25")

# --- variant: 75 L, ends with 48 L juice ---
vs = [x for x in range(0, 76) if simulate(75, x)[3] == 48]
assert vs == [15], vs
assert F(48, 75) == F(16, 25) == F(4, 5) ** 2 and (48 // 3, 75 // 3) == (16, 25)
after1, o1, o2, end = simulate(75, 15)
assert (after1, F(60, 75), o2, end) == (60, F(4, 5), 12, 48)
assert 75 * F(1, 5) == 15
print("variant: 75 L -> 48 L: keep 16/25 = (4/5)^2, drain 1/5 of 75 = 15; check 60, 4/5 of 15 = 12, 48")
print("all checks pass")
