"""Verify 2026-11-29-doubling-past-3-20 (amc_practice_amc8_arithmetic_template:c1-631).
Smallest whole n with 2^n > 3^20. Every number the narration states is checked here."""
from fractions import Fraction as F

choices = [30, 31, 32, 33, 40]
correct_index = 2
T = 3**20

# brute force
n = next(n for n in range(200) if 2**n > T)
assert n == choices[correct_index] == 32
assert 2**31 < T < 2**32

# question / asked: n twos multiplied; each extra two doubles
assert all(2**(k + 1) == 2 * 2**k for k in range(40))
assert 2**n > T and not any(2**k == T for k in range(100))  # "equal" never happens

# ---- Solution 1: build both numbers ----
assert [3**k for k in range(1, 6)] == [3, 9, 27, 81, 243]          # three ... 243 = 3^5
assert 243 * 243 == 3**10 == 59049                                  # 3^10 = 59,049
assert 59049 * 59049 == T == 3486784401                             # "about three and a half billion"
assert 3.45e9 < T < 3.55e9
assert 2**10 == 1024 and 1000 < 1024 < 1100                          # just over a thousand
assert 1024 * 1024 == 2**20 == 1048576 and 1e6 < 2**20 < 1.1e6       # just over a million
assert 2**30 == 1073741824 and 1e9 < 2**30 < 1.1e9                   # just over a billion
assert 2**31 == 2147483648 and 2e9 < 2**31 < 2.2e9 < 3.45e9          # just over two billion, below 3.5 billion
assert 2**32 == 4294967296 and 4e9 < 2**32 < 4.3e9 and 2**32 > T     # just over four billion: passes it

# ---- Solution 2: near twins 243 / 256 ----
assert 3**5 == 243 and 2**8 == 256 and 243 < 256
assert 243**4 == 3**20 and 5 * 4 == 20
assert 256**4 == 2**32 and 8 * 4 == 32
assert 243**4 < 256**4                                    # so 3^20 < 2^32, 32 works
assert 2**31 * 2 == 2**32                                 # 2^31 is half of 2^32
assert 256 - 243 == 13 and F(256, 16) == 16 and 13 < 16   # 13 short; 1/16 of 256 is 16
assert F(243, 256) > F(15, 16)                            # each copy keeps > 15/16
assert F(15, 16)**4 > 1 - F(4, 16) == F(1, 4) * 3         # four copies lose < 4/16 = 1/4
assert F(243, 256)**4 > F(3, 4)                           # 3^20 > 3/4 of 2^32
assert F(3, 4) * 2**32 > F(1, 2) * 2**32 == 2**31         # way more than half -> 2^31 falls short
assert T > 2**31

# ---- Traps ----
# 31: last power of two below 3^20 (between 2^31 and 2^32, took the lower one)
assert max(k for k in range(100) if 2**k < T) == 31
# 30: treat 9 as 8: 3^20 = 9^10, 8^10 = 2^30; but 9 > 8 so 3^20 > 2^30
assert 9**10 == T and 8**10 == 2**30 and T > 2**30
# 40: treat 3 as 4: 4^20 = 2^40; overshoots (2^39 already beats 3^20)
assert 4**20 == 2**40 and 2**39 > T
# 33: 2^33 beats it but isn't smallest
assert 2**33 > T and 2**32 > T

# ---- Variant: smallest n with 2^n > 5^9 ----
V = 5**9
nv = next(k for k in range(200) if 2**k > V)
assert nv == 21
assert 5**3 == 125 and 2**7 == 128 and 125 < 128          # near twins
assert 125**3 == V and 128**3 == 2**21 and 3 * 3 == 9 and 7 * 3 == 21
assert V < 2**21                                         # five side smaller, 2^21 bigger
assert 2**20 * 2 == 2**21                                # 2^20 is half of that
assert 128 - 125 == 3 and F(128, 16) == 8 and 3 < 8      # 3 short; 1/16 of 128 is 8
assert F(15, 16)**3 > 1 - F(3, 16)                       # three copies lose < 3/16
assert F(125, 128)**3 > F(13, 16) > F(1, 2)              # more than half
assert V > 2**20                                         # 2^20 falls short
# variant answer not spoken before its reveal: 21 isn't among the main video's numbers
assert 21 not in choices

# ---- Off-scale: no figure before the pause (no number line of powers until sol1). ----
print("ok: answer", n, "(choice C, index 2); variant", nv)
