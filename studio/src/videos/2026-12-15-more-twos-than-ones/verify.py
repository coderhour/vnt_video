"""Checks for 2026-12-15-more-twos-than-ones.

Question (amc_practice_amc10_mock_test_template:c2-040): how many n, 1 <= n <= 2186,
have more digits 2 than digits 1 in base 3?  Choices 887, 897, 967, 1093, 1094; correct_index 1 (897).
"""
from itertools import product
from math import comb, factorial as f


def base3(n):
    s = ""
    while n:
        s = str(n % 3) + s
        n //= 3
    return s or "0"


def more_twos(s):
    return s.count("2") > s.count("1")


# --- the question, brute force ---------------------------------------------
assert 3**7 - 1 == 2186 and base3(2186) == "2222222"
ans = sum(more_twos(base3(n)) for n in range(1, 2187))
assert ans == 897, ans
choices = [887, 897, 967, 1093, 1094]
assert choices[1] == ans

# leading zeros change nothing (zeros are neither ones nor twos)
assert all(more_twos(base3(n)) == more_twos(base3(n).zfill(7)) for n in range(2187))
# n = 0 (0000000) is a tie, so 0..2186 = every 7-dial code
assert not more_twos("0000000")

# --- Solution 1: place the ones first ----------------------------------------
# a ones; the other 7 - a spots are 0 or 2 and need more than a twos
rows = {}
for a in range(8):
    rest = 7 - a
    good = sum(comb(rest, b) for b in range(a + 1, rest + 1))
    rows[a] = (comb(7, a), good, comb(7, a) * good)
assert rows[0] == (1, 127, 127)            # 2^7 - 1
assert 2**7 - 1 == 127
assert rows[1] == (7, 57, 399)             # 64 - 1 - 6
assert 2**6 - 1 - 6 == 57
assert rows[2] == (21, 16, 336)            # 10 + 5 + 1
assert comb(5, 3) + comb(5, 4) + comb(5, 5) == 16
assert rows[3] == (35, 1, 35)              # all four left spots are 2
assert all(rows[a][2] == 0 for a in range(4, 8))
assert 127 + 399 + 336 + 35 == 897
# each row checked by brute force
for a in range(4):
    bf = sum(1 for t in product("012", repeat=7) if t.count("1") == a and more_twos("".join(t)))
    assert bf == rows[a][2], (a, bf)

# --- Solution 2: swap every 1 with a 2 (mirror) ------------------------------
swap = str.maketrans("12", "21")
codes = ["".join(t) for t in product("012", repeat=7)]
assert len(codes) == 2187
more2 = [c for c in codes if c.count("2") > c.count("1")]
more1 = [c for c in codes if c.count("1") > c.count("2")]
tie = [c for c in codes if c.count("1") == c.count("2")]
assert sorted(c.translate(swap) for c in more2) == sorted(more1)   # perfect pairing
assert len(more2) == len(more1) == 897
# ties: k ones, k twos, 7 - 2k zeros
ties = {k: f(7) // (f(k) * f(k) * f(7 - 2 * k)) for k in range(4)}
assert ties == {0: 1, 1: 42, 2: 210, 3: 140}
assert ties[1] == 7 * 6
assert ties[2] == comb(7, 2) * comb(5, 2) == 21 * 10
assert ties[3] == comb(7, 3) * comb(4, 3) == 35 * 4
assert sum(ties.values()) == 393 == len(tie)
assert 2187 - 393 == 1794 and 1794 // 2 == 897

# warm-up on 2 dials (00..22): more twos 02, 20, 22; ties 00, 12, 21
two = ["".join(t) for t in product("012", repeat=2)]
assert [c for c in two if more_twos(c)] == ["02", "20", "22"]
assert [c for c in two if c.count("1") == c.count("2")] == ["00", "12", "21"]
assert (9 - 3) // 2 == 3

# --- wrong choices -----------------------------------------------------------
assert (2187 - (1 + 42 + 210)) // 2 == 967          # C: forgot the k = 3 ties (140)
assert 1 + 42 + 210 == 253 and 2187 - 253 == 1934
assert 2186 // 2 == 1093                            # D: half of 2186, ties ignored
assert -(-2187 // 2) == 1094                        # E: half of 2187 rounded up
assert 897 - 887 == 10                              # A: ten short, no single slip

# --- variant: 1 <= n <= 242 (five dials) -------------------------------------
assert 3**5 - 1 == 242 and base3(242) == "22222"
v = sum(more_twos(base3(n)) for n in range(1, 243))
assert v == 96, v
vt = {k: f(5) // (f(k) * f(k) * f(5 - 2 * k)) for k in range(3)}
assert vt == {0: 1, 1: 20, 2: 30} and sum(vt.values()) == 51
assert (243 - 51) // 2 == 96
# direct way for the variant: 31 + 55 + 10
assert 2**5 - 1 == 31 and 5 * (16 - 1 - 4) == 55 and comb(5, 2) * 1 == 10
assert 31 + 55 + 10 == 96

print("all checks pass: answer 897 (choice B), variant 96")
