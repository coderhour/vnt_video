"""Verify every number in the percent / percent change formula video (run: python3 verify.py)."""
from fractions import Fraction as F


def pct(p, whole):
    """p percent of whole = p/100 * whole (exact)."""
    return F(p, 100) * whole


def up(p):
    return 1 + F(p, 100)


def down(p):
    return 1 - F(p, 100)


# --- What it says: 10x10 grid, 20 of 100 shaded = 20% = 20/100 = 1/5 ---
assert F(20, 100) == F(1, 5)
assert pct(20, 50) == 10
# grid check: whole 50 over 100 squares -> each row of 10 squares is worth 5, two rows = 10
assert F(50, 10) == 5 and 2 * 5 == pct(20, 50)

# --- Proof: price 100, one square per dollar. Up 20%: add 2 rows of 10 -> 12 rows x 10 cols ---
assert pct(20, 100) == 20 == 2 * 10 and 12 * 10 == 120
assert up(20) == F(120, 100) == F(6, 5)          # "one point two"
# Down 20% of the NEW price 120: one fifth = 2 of the 10 columns, each 12 squares tall
assert pct(20, 120) == 24 == 2 * 12 and F(2, 10) == F(20, 100)
assert 120 - 24 == 96 == 12 * 8
assert down(20) == F(80, 100)                      # "zero point eight"
assert up(20) * down(20) == F(96, 100)             # "zero point nine six", 4% loss
assert 100 - 96 == 4
# the removed 2 columns = 2x10 squares of the original block + the 2x2 corner of the added rows
assert 2 * 12 == 2 * 10 + 2 * 2 and 2 * 2 == pct(20, 20) == 4
# general identities over many values: up p = x(1 + p/100), down p = x(1 - p/100); changes multiply
for W in range(1, 201):
    for p in range(0, 101):
        assert W + pct(p, W) == W * up(p)
        assert W - pct(p, W) == W * down(p)
for p in range(1, 101):
    for q in range(1, 101):
        # successive changes multiply, and their order doesn't matter (pro tip 1)
        assert 100 * up(p) * down(q) == 100 * down(q) * up(p)
        assert up(p) * up(q) == up(q) * up(p)
# "going up and down by the same percent always loses" (p > 0), loss = p^2/100 percent (pro tip 2)
for p in range(1, 100):
    assert up(p) * down(p) < 1
    assert (1 - up(p) * down(p)) * 100 == F(p * p, 100)
    assert (1 - down(p) * up(p)) * 100 == F(p * p, 100)
assert [F(p * p, 100) for p in (10, 20, 50)] == [1, 4, 25]
# down 20 then up 20 also 96
assert 100 * down(20) * up(20) == 96

# --- Example 1 (bank amc_practice_amc8_mock_test_template:c2-340, choices dropped): jacket 80, +20% then -25% ---
assert pct(20, 80) == 16 and 80 + 16 == 96 == 80 * up(20)
assert down(25) == F(75, 100) and pct(25, 96) == F(96, 4) == 24
assert 96 - 24 == 72 == 80 * up(20) * down(25)
# trap 1 (bank choice note): adding the percents, +20 - 25 = -5% -> 76
assert 80 * down(5) == 76 and 80 + pct(20, 80) - pct(25, 80) == 76

# --- Example 2 (bank amc_practice_amc8_mixed_template:c1-132): soup 50 cups, 96% water; boil until 90% water ---
water = pct(96, 50)
assert water == 48 and 50 - 48 == 2
# after: non-water 2 cups is 100 - 90 = 10% of the new soup S -> S = 10 * 2 = 20
assert 100 - 90 == 10
S = [s for s in range(1, 51) if pct(10, s) == 2]
assert S == [20] and 10 * 2 == 20
# brute force: boil away b cups (b = 0..48), water fraction afterwards must be exactly 90%
boiled = [b for b in range(0, 49) if F(48 - b, 50 - b) == F(90, 100)]
assert boiled == [30] and 50 - 20 == 30
# wrong choices: 20 = soup left; 6 = 96 - 90; 3 = 6% of 50; 45 = 90% of 50
assert 96 - 90 == 6 and pct(6, 50) == 3 and pct(90, 50) == 45
choices2 = [3, 6, 20, 30, 45]
assert [c for c in choices2 if c in boiled] == [30]

# --- Example 3 (bank amc_practice_amc8_arithmetic_template:c1-247): up x%, then down 2x%, final 88% ---
sols = [x for x in range(1, 51) if up(x) * down(2 * x) == F(88, 100)]
assert sols == [10]
# worked at a start price of 100 dollars: 100 -> 110 -> 110 - 22 = 88
assert 100 + pct(10, 100) == 110 and pct(20, 110) == 22 and 110 - 22 == 88
assert up(10) * down(20) == F(88, 100)             # 1.1 x 0.8 = 0.88
# x = 20 spoken check: 120, 40% of 120 = 48, 120 - 48 = 72 ("too low")
assert 100 + pct(20, 100) == 120 and pct(40, 120) == 48 and 120 - 48 == 72
# every other choice misses 88 (shown only as crosses)
finals = {x: 100 * up(x) * down(2 * x) for x in (4, 6, 10, 12, 20)}
assert finals == {4: F(9568, 100), 6: F(9328, 100), 10: 88, 12: F(8512, 100), 20: 72}
assert [x for x, v in finals.items() if v == 88] == [10]
# wrong-choice stories: 12 = net drop 100 - 88 ("adding the percents: x - 2x = -x");
# 4 = "x + 2x = 12"; 6 = "2x = 12"; 20 = 2x itself (the drop when x = 10)
assert 100 - 88 == 12
assert [x for x in range(1, 50) if x - 2 * x == -12] == [12]
assert [x for x in range(1, 50) if x + 2 * x == 12] == [4]
assert [x for x in range(1, 50) if 2 * x == 12] == [6]
assert 2 * 10 == 20

# --- Traps ---
# trap 2: the wrong whole. Club 40 -> 50 is up 10 out of 40 = 25%; 50 -> 40 is down 10 out of 50 = 20%
assert 50 - 40 == 10 and F(10, 40) == F(25, 100) and F(10, 50) == F(20, 100)
assert 40 * up(25) == 50 and 50 * down(20) == 40
# trap 3: 25% off -> pay 75% (x 0.75), not x 0.25
assert down(25) == F(75, 100) and pct(25, 96) == 24 != 72

# --- Pro tip 3: x% of y = y% of x; 8% of 50 = 50% of 8 = 4 ---
for a in range(0, 101):
    for b in range(0, 101):
        assert pct(a, b) == pct(b, a)
assert pct(8, 50) == pct(50, 8) == 4

# --- Short: every number is one of the above (100 -> 120, 1/5 of 120 = 2 of 10 columns = 24, 96, 4%,
# 1.2 x 0.8 = 0.96; jacket 80 -> 96 -> 96 - 96/4 = 72). Re-asserted here; the figure's pixel heights too ---
assert F(1, 5) * 120 == 2 * 12 == 24 and 120 - 24 == 96 and 80 * up(20) - F(80 * up(20), 4) == 72
assert 400 * up(20) == 480 and 480 * down(20) == 384      # hook bar, px
assert 5 * 96 // 4 == 120 and 4 * 88 == 352 and 4 * 72 == 288  # example bars, px

print("all checks pass")

# review addition: end prices of the wrong choices in Example 3 (start 100, up x%, then down 2x% of the new price)
for x, want in [(4, 95.68), (6, 93.28), (12, 85.12), (20, 72.0)]:
    assert abs(100 * (1 + x / 100) * (1 - 2 * x / 100) - want) < 1e-9, x
print("ex3 wrong-choice end prices ok")
