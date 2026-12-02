"""Verify c2-579 (amc_practice_amc8_mock_test_template): repunits R1..R100, how many are multiples of 7?
Every number stated in narration.json is checked here."""
from fractions import Fraction

R = lambda n: int("1" * n) if n else 0

# --- main answer, brute force on the real numbers ---
hits = [n for n in range(1, 101) if R(n) % 7 == 0]
assert hits == list(range(6, 97, 6)), hits
ans = len(hits)
choices = [14, 15, 16, 17, 33]
correct_index = 2
assert choices[correct_index] == ans == 16

# --- solution 1: remainder chain, as spoken ---
rems = []
r = 0
for n in range(1, 13):
    r = (10 * r + 1) % 7
    rems.append(r)
    assert r == R(n) % 7
assert rems[:6] == [1, 4, 6, 5, 2, 0] and rems[6:12] == rems[:6]
assert 1 % 7 == 1 and 11 % 7 == 4
assert 4 * 10 + 1 == 41 and 7 * 5 == 35 and 41 - 35 == 6
assert 6 * 10 + 1 == 61 and 7 * 8 == 56 and 61 - 56 == 5
assert 5 * 10 + 1 == 51 and 7 * 7 == 49 and 51 - 49 == 2
assert 2 * 10 + 1 == 21 and 21 == 3 * 7
assert 0 * 10 + 1 == 1
assert max(m for m in range(0, 101, 6)) == 96 and 100 % 6 != 0
assert 96 // 6 == 16

# --- solution 2: blocks of six ones ---
assert R(6) == 111111 == 7 * 15873
assert R(12) == R(6) * 10**6 + R(6)
for k in range(1, 17):  # whole blocks: 6, 12, ..., 96
    assert R(6 * k) % 7 == 0
assert R(98) == R(96) * 100 + 11 and 96 == 16 * 6 and 98 - 96 == 2
assert R(98) % 7 == 11 % 7 == 4
# leftovers of 1..5 ones never vanish
assert [R(j) % 7 for j in range(1, 6)] == [1, 4, 6, 5, 2]

# --- traps, as spoken ---
# D 17: counting zero ones as a term (bank note)
assert len([n for n in range(0, 101) if R(n) % 7 == 0]) == 17
# D 17 again: rounding 100/6 up; a 17th block needs 102 ones
assert -(-100 // 6) == 17 and 17 * 6 == 102 > 100
# B 15: (96 - 6) / 6, counting gaps instead of blocks
assert 96 - 6 == 90 and 90 // 6 == 15 and 15 + 1 == 16
# A 14: assume period 7: 100 / 7 = 14 r 2
assert divmod(100, 7) == (14, 2)
# E 33: multiples of 3 (digit sum n multiple of 3): 3, 6, ..., 99 ones
threes = [n for n in range(1, 101) if R(n) % 3 == 0]
assert threes == list(range(3, 100, 3)) and len(threes) == 33
# hook: more multiples of three (33) than of seven (16)
assert len(threes) > ans

# --- variant: up to 50 ones, multiples of 13 ---
vh = [n for n in range(1, 51) if R(n) % 13 == 0]
assert vh == list(range(6, 49, 6)), vh
assert len(vh) == 8
assert 111 - 13 * 8 == 7 and 13 * 8 == 104
assert 71 % 13 == 6 and 61 % 13 == 9 and 91 == 7 * 13
assert [R(n) % 13 for n in range(1, 7)] == [1, 11, 7, 6, 9, 0]
assert 48 == max(m for m in range(0, 51, 6)) and 48 // 6 == 8

# --- answer must not leak via any visual ruler: no figure in this video (number theory) ---
print("all checks pass: answer", ans, "| variant", len(vh))
