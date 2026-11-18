"""Verify every number in the Probability + complement formula video and its short (run: python3 verify.py).

Sources: hook, spinner proof, four-coin grid, traps, tips = own.
Example 1 = bank amc_practice_amc8_mock_test_template:c2-342 (d1, answer 2/3; choices hidden in the video).
Example 2 = bank amc_practice_amc8_counting_template:c1-415 (d2, answer 9/25, bank choices kept).
Example 3 = bank amc_practice_amc8_counting_template:c1-910 (d4, answer 57/64; choices REPLACED with our own
            7/64, 1/2, 57/64, 29/32, 63/64 so every wrong choice has an honest "what you'd get if" story;
            the bank's 3/4 and 13/16 have none).
"""
from fractions import Fraction as F
from itertools import product, combinations


def P(event, outcomes):
    outcomes = list(outcomes)
    return F(sum(1 for o in outcomes if event(o)), len(outcomes))


# --- Hook: four coins. P(at least one head) = 15/16 is fifteen times P(no heads) = 1/16 ---
coins4 = list(product("HT", repeat=4))
assert len(coins4) == 16
p_none = P(lambda o: "H" not in o, coins4)
p_some = P(lambda o: "H" in o, coins4)
assert p_none == F(1, 16) and p_some == F(15, 16) and p_some / p_none == 15
assert [o for o in coins4 if "H" not in o] == [("T", "T", "T", "T")]

# --- What it says / formula: spinner with 8 equal slices, 3 green (slices 0, 1, 2) ---
slices = list(range(8))
green = {0, 1, 2}
assert P(lambda s: s in green, slices) == F(3, 8)
assert P(lambda s: s not in green, slices) == F(5, 8) == 1 - F(3, 8) == F(8, 8) - F(3, 8)
assert 8 - 3 == 5
# probability is always from 0 to 1
for k in range(0, 9):
    assert 0 <= F(k, 8) <= 1
assert P(lambda s: False, slices) == 0 and P(lambda s: True, slices) == 1

# --- Proof 1: 8 equal shares of one whole; 3 shares = 3/8 ---
assert 8 * F(1, 8) == 1 and 3 * F(1, 8) == F(3, 8)
# Lopsided inset spinner (proof L4): one half-circle sector + two quarter sectors -> 3 outcomes, NOT 1/3 each
lopsided = {"big": F(1, 2), "small1": F(1, 4), "small2": F(1, 4)}
assert sum(lopsided.values()) == 1 and lopsided["big"] != F(1, 3)

# --- Proof 2: complement, in general: fav + unfav = total -> P(A) + P(not A) = 1 ---
for total in range(1, 40):
    for fav in range(0, total + 1):
        unfav = total - fav
        assert F(fav, total) + F(unfav, total) == 1
        assert F(unfav, total) == 1 - F(fav, total)
assert 3 + 5 == 8 and F(3, 8) + F(5, 8) == 1

# --- Proof 3 (hook payoff): 4x4 grid, rows = first two flips, columns = last two flips ---
pairs = ["HH", "HT", "TH", "TT"]
grid = [r + c for r in pairs for c in pairs]
assert len(grid) == 4 * 4 == 16 and len(set(grid)) == 16
assert sorted(grid) == sorted("".join(o) for o in coins4)    # the grid is exactly the 16 outcomes
assert [g for g in grid if "H" not in g] == ["TTTT"]           # bottom-right cell (row TT, column TT)
assert F(16, 16) - F(1, 16) == F(15, 16) and 16 - 1 == 15

# --- Example 1 (c2-342, d1): nickel 5, dime 10, quarter 25; two coins at random; more than 20 cents ---
coins = {"nickel": 5, "dime": 10, "quarter": 25}
pair_vals = {a + "+" + b: coins[a] + coins[b] for a, b in combinations(coins, 2)}
assert pair_vals == {"nickel+dime": 15, "nickel+quarter": 30, "dime+quarter": 35}
fav = [k for k, v in pair_vals.items() if v > 20]
assert len(pair_vals) == 3 and len(fav) == 2 and F(len(fav), len(pair_vals)) == F(2, 3)
bank1 = [F(1, 4), F(1, 3), F(1, 2), F(2, 3), F(3, 4)]
assert bank1[3] == F(2, 3)                 # bank correct_index 3 (choices not shown in the video)

# --- Example 2 (c1-415, d2): 5-part spinner spun twice; P(at least one 5) ---
spins = list(product(range(1, 6), repeat=2))  # (row = first spin, column = second spin)
assert len(spins) == 5 * 5 == 25
no5 = [s for s in spins if 5 not in s]
assert len(no5) == 4 * 4 == 16 and all(a <= 4 and b <= 4 for a, b in no5)
ans2 = P(lambda s: 5 in s, spins)
assert ans2 == F(9, 25) == 1 - F(16, 25) == F(25, 25) - F(16, 25) and 25 - 16 == 9
# direct count: row of 5s + column of 5s - the (5,5) corner counted twice
assert 5 + 5 - 1 == 9 == sum(1 for s in spins if 5 in s)
choices2 = [F(1, 25), F(1, 5), F(8, 25), F(9, 25), F(2, 5)]
assert choices2[3] == ans2                 # bank correct_index 3
# wrong-choice stories
assert P(lambda s: s == (5, 5), spins) == F(1, 25)            # only five-and-five
assert P(lambda s: s[0] == 5, spins) == F(1, 5)               # only the first spin
assert P(lambda s: (s[0] == 5) != (s[1] == 5), spins) == F(8, 25)   # EXACTLY one five
assert F(1, 5) + F(1, 5) == F(2, 5) == F(10, 25)              # adding: (5,5) counted twice
# Pro tip: separate spins multiply: (4/5)^2 = 16/25 = the 4x4 block
assert F(4, 5) * F(4, 5) == F(16, 25) == P(lambda s: 5 not in s, spins)
assert P(lambda s: s[0] != 5, spins) == F(4, 5)

# --- Example 3 (c1-910, d4): 6 flips; P(somewhere H is immediately followed by T) ---
flips = ["".join(o) for o in product("HT", repeat=6)]
assert len(flips) == 64 and [2 ** k for k in range(1, 7)] == [2, 4, 8, 16, 32, 64]
never = [f for f in flips if "HT" not in f]
assert len(never) == 7
# the 7 lists are exactly "k tails, then 6 - k heads", k = 0..6
assert sorted(never) == sorted("T" * k + "H" * (6 - k) for k in range(7))
assert "TTHHHH" in never                     # the narrated example list
ans3 = P(lambda f: "HT" in f, flips)
assert ans3 == F(57, 64) == F(64, 64) - F(7, 64) and 64 - 7 == 57
choices3 = [F(7, 64), F(1, 2), F(57, 64), F(29, 32), F(63, 64)]
assert choices3 == sorted(choices3) and choices3[2] == ans3 and len(set(choices3)) == 5
# wrong-choice stories
assert F(7, 64) == P(lambda f: "HT" not in f, flips)          # the opposite: forgot the "one minus"
assert 1 - F(6, 64) == F(58, 64) == F(29, 32)                  # forgot the all-heads list (counted 6)
assert "HHHHHH" in never
assert 1 - F(1, 64) == F(63, 64)                               # thought all-tails was the only list avoiding it
assert ans3 != F(1, 2)                                         # 'yes' and 'no' are not equally likely
# "once a head shows, every later flip is a head" <=> no HT
for f in flips:
    if "HT" not in f and "H" in f:
        assert set(f[f.index("H"):]) == {"H"}

# --- Traps ---
# Trap 1: two coins: 0/1/2 heads are NOT equally likely
two = list(product("HT", repeat=2))
assert len(two) == 4
assert P(lambda o: o == ("H", "H"), two) == F(1, 4) != F(1, 3)
assert P(lambda o: o.count("H") == 1, two) == F(2, 4) == F(1, 2)
# Trap 2: two dice, at least one six: 1/6 + 1/6 = 12/36 counts double six twice; truth 11/36
dice = list(product(range(1, 7), repeat=2))
assert len(dice) == 36 and F(1, 6) + F(1, 6) == F(12, 36)
assert sum(1 for d in dice if 6 not in d) == 5 * 5 == 25 and 36 - 25 == 11
assert P(lambda d: 6 in d, dice) == F(11, 36) == 1 - F(25, 36)
assert sum(1 for d in dice if d[0] == 6) + sum(1 for d in dice if d[1] == 6) == 12   # double six counted twice
# Trap 3: opposite of "at least one head" is "no heads", not "at least one tail"; with 4 coins both are 15/16
assert P(lambda o: "T" in o, coins4) == F(15, 16) == p_some
assert ("H", "T", "T", "T") in coins4   # narrated: heads, tails, tails, tails has both, so not opposites
assert any("H" in o and "T" in o for o in coins4)
assert p_some + P(lambda o: "T" in o, coins4) != 1

# --- Short: only long-video numbers: 3/8, 5/8, 8, 25, 16, 9/25 ---
assert F(3, 8) + F(5, 8) == 1 and 25 - 16 == 9 and ans2 == F(9, 25)

print("all checks pass")
