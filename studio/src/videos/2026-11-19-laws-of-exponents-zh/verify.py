"""Verify every number in the Laws of exponents video (run: python3 verify.py)."""
from fractions import Fraction as F
from itertools import permutations


def pw(a, n):
    """a^n for a whole-number n by counting copies; negative n = 1 / a^-n (a != 0)."""
    a = F(a)
    if n < 0:
        return 1 / pw(a, -n)
    out = F(1)
    for _ in range(n):
        out *= a
    return out


# --- Hook (own): 2^3 * 2^2 is five twos = 2^5, not 2^6 ---
assert [2] * 3 + [2] * 2 == [2] * 5
assert 2 ** 3 * 2 ** 2 == 32 == 2 ** 5 != 2 ** 6

# --- What it says: the five rules, checked with exact fractions over many bases and exponents ---
# (rule 2 needs a != 0 because a/a = 1; rules 1, 3, 4 also hold at a = 0 for non-negative exponents, which is not tested here)
bases = [F(x) for x in (-3, -2, -1, 2, 3, 5, 10)] + [F(1, 2), F(2, 3), F(-3, 4)]
for a in bases:
    for b in bases:
        for m in range(-6, 7):
            for n in range(-6, 7):
                assert pw(a, m) * pw(a, n) == pw(a, m + n)              # rule 1
                assert pw(a, m) / pw(a, n) == pw(a, m - n)              # rule 2
                assert pw(pw(a, m), n) == pw(a, m * n)                  # rule 3
                assert pw(a * b, n) == pw(a, n) * pw(b, n)              # rule 4
        assert pw(a, 0) == 1                                            # a^0 = 1
        for n in range(1, 7):
            assert pw(a, -n) == 1 / pw(a, n)                            # a^-n = 1/a^n
# conditions: rules 1-2 need the same base (2^3 * 3^2 is not a power 6^5 or 6^... of anything simple)
assert 2 ** 3 * 3 ** 2 == 72 and 72 not in {6 ** k for k in range(10)}
# rule 4 needs the same exponent: 2^2 * 5^3 != 10^anything
assert 2 ** 2 * 5 ** 3 == 500 and 500 not in {10 ** k for k in range(10)}
# Quick check on screen: (2^2)^3 = 4^3 = 64 = 2^6
assert (2 ** 2) ** 3 == 4 ** 3 == 64 == 2 ** 6

# --- Why it's true ---
# proof1: 3 tiles + 4 tiles = 7 tiles
assert len(['a'] * 3 + ['a'] * 4) == 7 == 3 + 4
# proof2: a^5 / a^3: 3 pairs cancel, 2 left
top, bottom = ['a'] * 5, ['a'] * 3
pairs = min(len(top), len(bottom))
assert pairs == 3 and len(top) - pairs == 2 == 5 - 3 and len(bottom) - pairs == 0
# proof3: (a^2)^3 = 3 rows of 2 = 6 tiles
assert len([t for row in [['a'] * 2] * 3 for t in row]) == 6 == 3 * 2
# proof4: (ab)^3 regrouped = 3 a's and 3 b's
tiles = ['a', 'b'] * 3
assert sorted(tiles) == ['a'] * 3 + ['b'] * 3
# proof5: halving ladder 8, 4, 2, 1, 1/2, 1/4
ladder = [pw(2, k) for k in (3, 2, 1, 0, -1, -2)]
assert ladder == [8, 4, 2, 1, F(1, 2), F(1, 4)]
assert all(ladder[i] / 2 == ladder[i + 1] for i in range(len(ladder) - 1))
assert pw(2, -2) == 1 / pw(2, 2)
assert pw(2, 3) * pw(2, -3) == pw(2, 0) == 1 and 8 * F(1, 8) == 1

# --- Example 1 (bank amc_practice_amc8_arithmetic_template:c1-627, d2, answer 10240; shown without choices) ---
assert 20 == 2 ** 2 * 5
assert 20 ** 10 == (2 ** 2) ** 10 * 5 ** 10 == 2 ** 20 * 5 ** 10
assert 8 ** 3 == (2 ** 3) ** 3 == 2 ** 9
assert 20 - 9 == 11 and 10 - 9 == 1
assert 2 ** 11 == 2048 and 2048 * 5 == 10240
assert 20 ** 10 % (5 ** 9 * 8 ** 3) == 0 and 20 ** 10 // (5 ** 9 * 8 ** 3) == 10240
bank1 = [2560, 5120, 10240, 20480, 40960]
assert bank1[2] == 10240                                                 # bank correct_index 2

# --- Example 2 (bank amc_practice_amc8_arithmetic_template:c1-007, d3, answer 22 = choice C) ---
N = 4 ** 12 * 5 ** 20
assert 4 ** 12 == (2 ** 2) ** 12 == 2 ** 24
assert 2 ** 24 == 2 ** 4 * 2 ** 20 and 4 + 20 == 24
assert 2 ** 20 * 5 ** 20 == 10 ** 20
assert N == 16 * 10 ** 20 and str(N) == "16" + "0" * 20
assert len(str(N)) == 22 == 2 + 20
choices2 = [20, 21, 22, 24, 32]
assert choices2.index(len(str(N))) == 2                                  # bank correct_index 2
# wrong choices as said: 20 = zeros only, 21 = 16 as one digit, 24 = the power of 2, 32 = 12 + 20
assert str(N).count("0") == 20 and 1 + 20 == 21 and 24 == 24 and 12 + 20 == 32

# --- Example 3 (bank amc_practice_amc8_arithmetic_template:c1-197, d4, answer D: c < a < b;
#     renamed a, b, c -> x, y, z so they don't clash with the formula's base a) ---
x, y, z = 2 ** 21, 3 ** 14, 5 ** 9
assert 21 % 7 == 0 and 14 % 7 == 0 and 21 // 7 == 3 and 14 // 7 == 2
assert x == (2 ** 3) ** 7 == 8 ** 7 and y == (3 ** 2) ** 7 == 9 ** 7 and 8 < 9 and x < y
assert 21 % 3 == 0 and 9 % 3 == 0
assert x == (2 ** 7) ** 3 == 128 ** 3 and z == (5 ** 3) ** 3 == 125 ** 3 and 125 < 128 and z < x
order = "".join(sorted("xyz", key=lambda v: {"x": x, "y": y, "z": z}[v]))
assert order == "zxy"
choices3 = ["xyz", "xzy", "yzx", "zxy", "zyx"]                          # A..E, each read smallest to largest
assert choices3.index(order) == 3                                        # D, bank correct_index 3
# wrong choices as said: A orders the bases 2 < 3 < 5; E orders the exponents 9 < 14 < 21;
# B puts z above x (false: 125^3 < 128^3); C puts y below x (false: 8^7 < 9^7)
assert choices3[0] == "xyz"                                              # bases 2, 3, 5 -> x, y, z
assert choices3[4] == "zyx"                                              # exponents 9, 14, 21 -> z, y, x
assert choices3[1].index("z") > choices3[1].index("x")
assert choices3[2].index("y") < choices3[2].index("x")
assert len(set(choices3)) == 5 and set(choices3) <= {"".join(p) for p in permutations("xyz")}

# --- Traps ---
assert 2 ** 3 * 2 ** 4 == 2 ** 7 != 2 ** 12 and 2 ** 7 != 4 ** 7
assert 2 ** 3 + 2 ** 4 == 8 + 16 == 24 and 2 ** 7 == 128 and 24 != 128
assert pw(2, -3) == F(1, 8) != -8
assert pw(5, 0) == 1

# --- Pro tips ---
assert 4 == 2 ** 2 and 8 == 2 ** 3 and 9 == 3 ** 2
assert 2 ** 10 == 1024 > 1000

print("all checks pass")
